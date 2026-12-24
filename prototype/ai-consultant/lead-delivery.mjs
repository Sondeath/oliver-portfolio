// Existing D1 lead table is the durable outbox. Only explicit pre-send rejection
// or a never-claimed new lead can be retried. Never replay a possibly sent email.
export const MAX_ATTEMPTS = 3;
const LEASE_MS = 15 * 60_000;
const MINUTE = 60_000;
const SAFE_REJECTION_CODES = new Set([
  "E_RATE_LIMIT_EXCEEDED",
  "E_DAILY_LIMIT_EXCEEDED",
  "E_EMAIL_SENDING_NOT_READY",
]);
const due = "(email_delivery_state='queued' OR email_delivery_state='retry_due') AND email_next_attempt_at<=? AND email_attempts<? AND consent=1";
const stamp = now => new Date(now).toISOString();
const validReceipt = value => typeof value === "string" && value.trim().length > 0 && value.length <= 200;

// Documented definitive API-boundary rejection codes. Internal errors,
// timeout, no receipt, SMTP failure and unknown codes are ambiguous.
export function classifyNativeError(error) {
  const code = error?.code;
  return SAFE_REJECTION_CODES.has(code)
    ? { outcome:"rejected", code }
    : { outcome:"review", code:"provider_outcome_unknown" };
}
const nextAttemptAt = (code, attempts, now) => {
  if(code === "E_DAILY_LIMIT_EXCEEDED") {
    const next = new Date(now);
    next.setUTCHours(24,15,0,0);
    return next.toISOString();
  }
  return stamp(now + (attempts === 1 ? 15 : 60) * MINUTE);
};

export function publicDeliveryStatus(value) {
  return value === "provider_accepted" ? value : "pending";
}

// A single UPDATE is the durable claim. Even if the process is killed between
// sending and saving the receipt, the attempt remains 'sending', not due.
export async function attemptLeadDelivery(db, id, deliver, now = Date.now()) {
  const token=crypto.randomUUID();
  const claim=await db.prepare(
    "UPDATE leads SET email_delivery_state='sending', email_attempts=email_attempts+1, email_attempt_token=?, email_lease_until=?, email_next_attempt_at=NULL WHERE id=? AND "+due
  ).bind(token, stamp(now+LEASE_MS), id, stamp(now), MAX_ATTEMPTS).run();
  if(claim.meta?.changes !== 1) return "pending";

  let row, result;
  try {
    row=await db.prepare("SELECT id,name,email,lang,input_json,proposal_json,email_attempts FROM leads WHERE id=? AND email_delivery_state='sending' AND email_attempt_token=?").bind(id,token).first();
    if(!row) return "pending";
    result=await deliver(row); // sole external operation; provider chosen by caller
  } catch {
    result={outcome:"review",code:"provider_outcome_unknown"};
  }
  let state="review", status="pending", retry=null, receipt=null, failure="provider_outcome_unknown";
  if(result?.outcome==="accepted" && validReceipt(result.receipt)) {
    state="accepted";status="provider_accepted";receipt=result.receipt;failure=null;
  } else if(result?.outcome==="rejected" && SAFE_REJECTION_CODES.has(result.code)) {
    failure=result.code;
    if(row?.email_attempts < MAX_ATTEMPTS) {
      state="retry_due";retry=nextAttemptAt(failure,row.email_attempts,now);
    }
  }
  try {
    await db.prepare("UPDATE leads SET email_delivery_state=?,email_status=?,email_next_attempt_at=?,email_provider_message_id=?,email_failure_code=?,email_lease_until=NULL,email_attempt_token=NULL WHERE id=? AND email_delivery_state='sending' AND email_attempt_token=?")
      .bind(state,status,retry,receipt,failure,id,token).run();
  } catch {
    // Don't release the lease on a status write failure. Stale claims become
    // review-only, since the provider might already have accepted the message.
  }
  return status;
}

// At most one stale lease is marked for manual review and one eligible lead
// is attempted per run. Both lookups use indexed state/time columns.
export async function retryOneLead(db, deliver, now=Date.now()) {
  const expired=await db.prepare("SELECT id FROM leads WHERE email_delivery_state='sending' AND email_lease_until<=? ORDER BY email_lease_until LIMIT 1").bind(stamp(now)).first();
  if(expired) await db.prepare("UPDATE leads SET email_delivery_state='review',email_failure_code='expired_claim_outcome_unknown',email_lease_until=NULL,email_attempt_token=NULL WHERE id=? AND email_delivery_state='sending' AND email_lease_until<=?")
    .bind(expired.id,stamp(now)).run();
  // Separate equal-state index seeks avoid a temp sort/full due-row scan
  // across the two states. Read at most their first eligible row, then choose.
  const oldest = state => db.prepare("SELECT id,email_next_attempt_at FROM leads WHERE email_delivery_state=? AND email_next_attempt_at<=? AND email_attempts<? AND consent=1 ORDER BY email_next_attempt_at LIMIT 1")
    .bind(state,stamp(now),MAX_ATTEMPTS).first();
  const [queued,retrying]=await Promise.all([oldest("queued"),oldest("retry_due")]);
  const row=!queued ? retrying : !retrying ? queued :
    queued.email_next_attempt_at <= retrying.email_next_attempt_at ? queued : retrying;
  return row ? await attemptLeadDelivery(db,row.id,deliver,now) : "idle";
}
