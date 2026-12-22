import {infer} from "./workers-ai.mjs";
import {lookup} from "./farming.mjs";
import {groups} from './groups.mjs';

const topics = {
  seeds: 'seed seeds saplings बी बियाणे बियाण्यांची बियाण्यांसाठी बीज बीजों रोपे पौधे',
  inputs: 'compost fertilizer fertilizers fertiliser fertilisers manure खत खते खाद उर्वरक',
  equipment: 'tractor tractors machinery tools equipment यंत्र यंत्रे अवजारे ट्रॅक्टर ट्रैक्टर मशीन उपकरण',
  water: 'irrigation water drip sprinklers pump pumps सिंचन पाणी ठिबक सिंचाई पानी ड्रिप पंप',
  services: 'services labour testing सेवा मजूर मज़दूर परीक्षण तपासणी',
  schemes: 'scheme schemes subsidy subsidies grants योजना योजनाएं योजनाएँ अनुदान सब्सिडी'
};
const words = str => str.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}]+/gu) || [];

function search(message) {
  const query = new Set(words(message));
  return groups.filter(g => words(topics[g.id]+' '+g.mr[0]+' '+g.hi[0])
    .some(w => !['आणि','व','और','एवं'].includes(w) && query.has(w))).map(g=>g.id);
}

// Optional server adapter ranks known IDs only. No generated text crosses this boundary.
export async function answer({message,locale}, provider) {
  const result = lookup(message,locale);
  if (result) return {...result,matches:[]};
  const ids = search(message);
  let ranked = ids;
  if (provider && ids.length > 1) {
    const signal = AbortSignal.timeout(2000);
    try {
      const first = await Promise.race([
        provider.rank({locale,ids:[...ids],signal}),
        new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(),{once:true}))
      ]);
      if (ids.includes(first)) ranked = [first,...ids.filter(id=>id!==first)];
    } catch { /* Keep the local order. */ }
  }
  return {mode:'catalogue',matches:ranked.map(id=>{
    const [title,description] = groups.find(g=>g.id===id)[locale];
    return {id,title,description};
  })};
}

export async function handle(request,run=infer) {
  const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
  if (request.headers.get('content-type')?.split(';')[0].trim()!=='application/json') return reply({},415);
  if (request.headers.get('sec-fetch-site')==='cross-site') return reply({},403);
  let data;
  try {
    const decoder=new TextDecoder('utf-8',{fatal:true});
    let size=0,raw='';
    for await (const chunk of request.body) {
      size+=chunk.length;
      if(size>4096) return reply({},413);
      raw+=decoder.decode(chunk,{stream:true});
    }
    data=JSON.parse(raw+decoder.decode());
  } catch { return reply({},400); }
  const {message,locale}=data??{};
  if(!['mr','hi','en'].includes(locale)||typeof message!=='string'||!message.trim()||
     message.length>300||Object.keys(data).some(k=>!["message","locale","ai"].includes(k))||("ai" in data&&typeof data.ai!=="boolean")) return reply({},400);
  if (/[\p{N}@]/u.test(message)) return reply({mode:'privacy',matches:[]});
  const local=await answer(data);
  if(!data.ai||local.mode==="expert")return reply(local);
  if(/https?:|www\.|aadhaar|aadhar|password|आधार|पासवर्ड|मोबाइल|मोबाईल/iu.test(message))return reply({mode:"privacy",matches:[]});
  const result=await run({message,locale});
  if(result?.via==="ai-abstained")return reply({...result,matches:local.matches});
  return reply(result??{...local,via:"local-fallback"});
}
