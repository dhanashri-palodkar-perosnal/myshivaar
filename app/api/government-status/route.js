export const dynamic='force-dynamic';
const url='https://raw.githubusercontent.com/dhanashri-palodkar-perosnal/myshivaar/main/data/government-source-status.json';
const reply=(data)=>Response.json(data,{headers:{'Cache-Control':'no-store'}});
const date=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))?x:null;
export async function GET(){
 try{
  const res=await fetch(url,{next:{revalidate:900},signal:AbortSignal.timeout(5000)});
  if(!res.ok)throw Error('source status');
  const raw=await res.json(),sources={};
  for(const id of ['pdmc','state-mechanisation','smam','orchard','birsa']){
   const r=raw.sources?.[id];
   if(r)sources[id]={status:['ok','blocked','unavailable'].includes(r.status)?r.status:'unavailable',attemptedAt:date(r.attemptedAt),lastSuccessAt:date(r.lastSuccessAt),reviewRequired:r.reviewRequired===true};
  }
  return reply({attemptedAt:date(raw.attemptedAt),sources,discoveredCount:Array.isArray(raw.discoveredSchemeIds)?raw.discoveredSchemeIds.length:0});
 }catch{return reply({attemptedAt:null,sources:{},unavailable:true})}
}
