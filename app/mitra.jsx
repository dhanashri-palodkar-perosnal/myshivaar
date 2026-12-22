'use client';
import {useState} from 'react';

const copy={
 en:['Shivaar Mitra','Catalogue search · No AI','Use keywords only. Leave out personal details and numbers. I can’t diagnose crops, recommend doses or confirm eligibility.','Drip irrigation','Seeds','Soil testing','Find a topic','Send','Clear','No matching guide. Try a topic above. For crop advice, ask a local agricultural expert.','Search unavailable. Please try again.','Related catalogue guides'],
 mr:['शिवार मित्र','सूची शोध · AI वापरलेले नाही','फक्त विषय लिहा. वैयक्तिक माहिती व अंक टाळा. येथे रोगनिदान, औषधाचे प्रमाण किंवा पात्रता निश्चित करता येत नाही.','ठिबक सिंचन','बियाणे','माती तपासणी','विषय शोधा','पाठवा','साफ करा','मार्गदर्शक सापडला नाही. वरील विषय वापरून पाहा. पिकाच्या सल्ल्यासाठी स्थानिक कृषी तज्ज्ञांना विचारा.','शोध उपलब्ध नाही. पुन्हा प्रयत्न करा.','सूचीतील संबंधित मार्गदर्शक'],
 hi:['शिवार मित्र','कैटलॉग खोज · AI का उपयोग नहीं होता','सिर्फ विषय लिखें। निजी जानकारी और अंक न लिखें। यहाँ रोग की पहचान, दवा की मात्रा या पात्रता तय नहीं की जाती।','ड्रिप सिंचाई','बीज','मिट्टी परीक्षण','विषय खोजें','भेजें','हटाएँ','कोई गाइड नहीं मिली। ऊपर दिए विषय आज़माएँ। फसल की सलाह के लिए स्थानीय कृषि विशेषज्ञ से पूछें।','खोज उपलब्ध नहीं है। फिर कोशिश करें।','कैटलॉग में संबंधित गाइड']
};

export default function Mitra({locale,choose}){
 const [name,mode,hint,a,b,c,label,send,clear,empty,error,related]=copy[locale];
 const [query,setQuery]=useState(''), [history,setHistory]=useState([]), [busy,setBusy]=useState(false);
 function add(turn){setHistory(prev=>[...prev.slice(-4),turn]);}
 async function ask(value){
   const message=value.trim();
   if(!message||busy)return;
   setQuery('');
   if(/[\p{N}@]/u.test(message))return add({text:hint});
   setBusy(true);
   try{
     const res=await fetch('/api/mitra',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},
       body:JSON.stringify({message,locale}),signal:AbortSignal.timeout(8000)});
     if(!res.ok)throw Error();
     const {matches}=await res.json();
     add({message,text:matches.length?related:empty,matches});
   }catch{add({text:error});}
   finally{setBusy(false);}
 }
 return <details className="mitra">
   <summary>{name} <span>{mode}</span></summary>
   <p>{hint}</p>
   <div className="mitra-options">{[a,b,c].map(topic=><button key={topic} disabled={busy} onClick={()=>ask(topic)}>{topic}</button>)}</div>
   <div role="log" aria-label={name} aria-live="polite">
    {history.map(({message,text,matches},i)=><div key={i}>
      {message&&<p className="mitra-question">{message}</p>}<p>{text}</p>
      {matches?.map(m=><button className="mitra-guide" key={m.id} onClick={()=>choose(m.id)}><strong>{m.title} →</strong><br/>{m.description}</button>)}
    </div>)}
    {busy&&<p>…</p>}
   </div>
   <form onSubmit={e=>{e.preventDefault();ask(query);}}>
    <input aria-label={label} placeholder={label} autoComplete="off" maxLength={300} value={query} onChange={e=>setQuery(e.target.value)}/>
    <button disabled={busy||!query.trim()}>{send}</button>
    <button type="button" disabled={busy} onClick={()=>{setHistory([]);setQuery('')}}>{clear}</button>
   </form>
 </details>;
}
