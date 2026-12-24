-- Owner-only: paste into the existing production D1 database's Console.
-- No public reporting endpoint, migration, analytics vendor, or new database.
-- Dates UTC, attempts not unique visitors; a flow can span different dates.
-- "starts" means continued after the project type selection; unverified and
-- consequently approximate (bots, blockers, page refreshes). Start capped
-- at 500/day; generated and inquiry counts are authenticated server events.
-- "completed" is a server-generated result, not a confirmed browser view.
-- "inquiries" is a newly persisted lead, not email successfully delivered.
SELECT day,
  SUM(CASE WHEN kind='funnel:start' THEN calls ELSE 0 END) AS starts,
  SUM(CASE WHEN kind='funnel:result_live' THEN calls ELSE 0 END) AS generated_ai,
  SUM(CASE WHEN kind='funnel:result_fallback' THEN calls ELSE 0 END) AS generated_fallback,
  SUM(CASE WHEN kind IN ('funnel:result_live','funnel:result_fallback') THEN calls ELSE 0 END) AS completed,
  SUM(CASE WHEN kind='funnel:inquiry' THEN calls ELSE 0 END) AS inquiries
FROM daily_quota
WHERE kind IN ('funnel:start','funnel:result_live','funnel:result_fallback','funnel:inquiry')
  AND day >= date('now','-29 days')
GROUP BY day
ORDER BY day DESC;
