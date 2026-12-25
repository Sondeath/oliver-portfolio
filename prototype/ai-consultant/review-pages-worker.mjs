// Service binding only. This worker must have no external routes or previews.
// It isolates root and subpage processing into bounded individual invocations.
import { publicSiteHome, readReviewPage, reviewPageTarget } from "./worker.mjs";
const json=(value,status=200)=>Response.json(value,{status,headers:{"cache-control":"no-store","x-content-type-options":"nosniff"}});
export async function reviewPageRequest(req,network=fetch) {
  try{
    const path=new URL(req.url);
    if(path.origin!=="https://review-pages.invalid"||!["/home","/page"].includes(path.pathname)||req.method!=="POST"||path.search||path.hash)return json(null,404);
    if(!/^application\/json(?:;|$)/i.test(req.headers.get("content-type")||""))return json(null,415);
    // Read bounded input; callers are trusted service bindings, not the public.
    const reader=req.body?.getReader();if(!reader)return json(null,400);
    const b=new Uint8Array(2048);let length=0;
    try{while(true){const {done,value}=await reader.read();if(done)break;if(length+value.length>b.length)return json(null,413);b.set(value,length);length+=value.length;}}finally{await reader.cancel().catch(()=>{});}
    const data=JSON.parse(new TextDecoder().decode(b.subarray(0,length)));
    if(typeof data.url!=="string"||!["sk","en"].includes(data.lang))return json(null,400);
    const signal=AbortSignal.timeout(6000);
    const result=path.pathname==="/home"?await publicSiteHome(data.url,data.lang,network,signal):await readReviewPage(reviewPageTarget(data.url),data.lang,network,signal);
    return json(result);
  }catch{return json(null,400);}
}
export default {fetch(req){return reviewPageRequest(req);}};
