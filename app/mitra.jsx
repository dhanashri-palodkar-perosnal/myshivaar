'use client';
import {useState,useEffect,useRef} from 'react';

import {questions,indexOfLocale} from '../lib/questions.mjs';
const copy={
 en:['Shivaar Mitra','Farming Q&A','Ask one question at a time. Answers come from a small library of published guides. Leave out personal details and numbers.','Ask a farming question','Ask','Clear','No matching answer. Try a question from the list or ask a local agricultural expert.','Search unavailable. Please try again.','No matching answer. These catalogue guides may help.','Browse all questions','Source (English)','For diagnosis, treatment or dosage, consult a local agricultural expert.'],
 mr:['शिवार मित्र','शेतीचे प्रश्न','एका वेळी एक प्रश्न विचारा. उत्तरे निवडक प्रकाशित मार्गदर्शकांवर आधारित आहेत. वैयक्तिक माहिती व अंक टाळा.','शेतीचा प्रश्न विचारा','विचारा','साफ करा','उत्तर सापडले नाही. यादीतील प्रश्न निवडा किंवा स्थानिक कृषी तज्ज्ञांना विचारा.','शोध उपलब्ध नाही. पुन्हा प्रयत्न करा.','उत्तर सापडले नाही. हे मार्गदर्शक उपयोगी पडू शकतात.','सर्व प्रश्न पाहा','स्रोत (इंग्रजी)','रोगनिदान, उपचार किंवा औषधाच्या प्रमाणासाठी स्थानिक कृषी तज्ज्ञांचा सल्ला घ्या.'],
 hi:['शिवार मित्र','खेती के सवाल','एक बार में एक सवाल पूछें। जवाब चुनिंदा प्रकाशित गाइड पर आधारित हैं। निजी जानकारी और अंक न लिखें।','खेती का सवाल पूछें','पूछें','हटाएँ','जवाब नहीं मिला। सूची से सवाल चुनें या स्थानीय कृषि विशेषज्ञ से पूछें।','खोज उपलब्ध नहीं है। फिर कोशिश करें।','जवाब नहीं मिला। ये गाइड मदद कर सकती हैं।','सभी सवाल देखें','स्रोत (अंग्रेज़ी)','रोग की पहचान, उपचार या दवा की मात्रा के लिए स्थानीय कृषि विशेषज्ञ से सलाह लें।']
};

const aiCopy={
 en:['Use AI to find answers. This sends your question to Cloudflare.','AI matched these published guides','AI unavailable · Local search','No source found by AI. Try a listed question.','Local guide search'],
 mr:['उत्तर शोधण्यासाठी AI वापरा. तुमचा प्रश्न Cloudflare कडे पाठवला जाईल.','AI ने निवडलेली माहिती','AI उपलब्ध नाही · स्थानिक शोध','AI ला योग्य स्रोत सापडला नाही. यादीतील प्रश्न निवडा.','स्थानिक मार्गदर्शक शोध'],
 hi:['जवाब खोजने के लिए AI का उपयोग करें। आपका सवाल Cloudflare को भेजा जाएगा।','AI द्वारा चुनी गई जानकारी','AI उपलब्ध नहीं है · स्थानीय खोज','AI को सही स्रोत नहीं मिला। सूची से सवाल चुनें।','स्थानीय गाइड खोज']
};

export default function Mitra({locale,choose}){
 const [name,mode,hint,label,send,clear,empty,error,related,browse,sourceLabel,expert]=copy[locale];
 const [query,setQuery]=useState(''), [history,setHistory]=useState([]), [busy,setBusy]=useState(false);
 const [consent,matched,fallback,abstained,local]=aiCopy[locale];
 const [available,setAvailable]=useState(false),[ai,setAI]=useState(false);
 useEffect(()=>{
   const c=new AbortController();
   fetch('/api/mitra',{credentials:'omit',signal:c.signal,cache:'no-store'}).then(r=>r.json())
     .then(data=>setAvailable(data.available===true)).catch(()=>{});
   return ()=>c.abort();
 },[]);
 const log=useRef(null);
 useEffect(()=>{log.current.scrollTop=log.current.scrollHeight;},[history,busy]);
 function add(turn){setHistory(prev=>[...prev.slice(-4),turn]);}
 async function ask(value){
   const message=value.trim();
   if(!message||busy)return;
   setQuery('');
   if(/[\p{N}@]/u.test(message))return add({text:hint});
   setBusy(true);
   try{
     const res=await fetch('/api/mitra',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},
       body:JSON.stringify({message,locale,ai}),signal:AbortSignal.timeout(16000)});
     if(!res.ok)throw Error();
     const result=await res.json();
     const {mode,matches}=result;
     if(mode==="answer")return add({message,...result});
     if(mode==="expert")return add({message,text:expert});
     if(mode==="privacy")return add({text:hint});
     add({message,via:result.via,text:result.via==='ai-abstained'?abstained:matches.length?related:empty,matches});
   }catch{add({text:error});}
   finally{setBusy(false);}
 }
 return <details className="mitra">
   <summary>{name} <span>{mode}</span></summary>
   <p>{hint}</p>
   {available?<label className="mitra-ai"><input type="checkbox" checked={ai} disabled={busy} onChange={e=>setAI(e.target.checked)}/>{consent}</label>:<small>{local}</small>}
   <details><summary>{browse}</summary><div className="mitra-options">{Object.values(questions).map(row=>row[indexOfLocale(locale)]).map(topic=><button key={topic} disabled={busy} onClick={()=>ask(topic)}>{topic}</button>)}</div></details>
   <div ref={log} role="log" aria-label={name} aria-live="polite">
    {history.map(({message,text,matches,question,url,source,via,related:more},i)=><div key={i}>
      {message&&<p className="mitra-question">{message}</p>}
      {via==='workers-ai'&&<p><strong>{matched}</strong></p>}
      {via==='local-fallback'&&<p><strong>{fallback}</strong></p>}
      {question && question!==message && <strong>{question}</strong>}
      <p>{text}</p>
      {url && <a href={url} target="_blank" rel="noopener noreferrer">{sourceLabel} · {source} ↗</a>}
      {more?.map(item=><div key={item.id}><strong>{item.question}</strong><p>{item.text}</p>
        <a href={item.url} target="_blank" rel="noopener noreferrer">{sourceLabel} · {item.source} ↗</a></div>)}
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
