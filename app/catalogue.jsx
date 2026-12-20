'use client';
import {useEffect,useState} from 'react';
import {approvedLocale,matchesQuery} from '../lib/catalogue.mjs';

const copy={
 en:{heading:'Verified scheme catalogue',loading:'Loading verified schemes…',not_configured:'The verified catalogue is not connected yet.',unavailable:'The catalogue is temporarily unavailable. Please try again later.',empty:'No reviewed schemes are published yet.',noMatch:'No verified schemes match your search.',verified:'Last reviewed',fallback:'Reviewed English content shown where your language is unavailable.',benefit:'Benefit',eligibility:'Eligibility',deadline:'Application deadline',start:'Application start',unknown:'Not confirmed',prior:'Confirm prior approval requirements before spending.',required:'Required',optional:'Optional',docs:'Document checklist',missing:'A reviewed document translation is not available. Confirm the requirements with the official source.',source:'Official references',checked:'Source checked',apply:'Visit official application portal',demo:'Practice example (not verified)',progress:'Checklist progress is for this session only. Do not upload documents.',retry:'Retry',notApproval:'The government determines eligibility and approval.'},
 mr:{heading:'पडताळलेल्या योजना',loading:'योजना शोधत आहोत…',not_configured:'पडताळलेल्या योजनांची यादी अजून जोडलेली नाही.',unavailable:'यादी सध्या उपलब्ध नाही. नंतर पुन्हा प्रयत्न करा.',empty:'अद्याप पडताळलेली योजना प्रकाशित झालेली नाही.',noMatch:'शोधाशी जुळणारी योजना सापडली नाही.',verified:'शेवटची पडताळणी',fallback:'निवडलेल्या भाषेत माहिती नसल्यास पडताळलेली इंग्रजी माहिती दाखवली आहे.',benefit:'लाभ',eligibility:'पात्रता',deadline:'अर्जाची अंतिम तारीख',start:'अर्ज सुरू होण्याची तारीख',unknown:'पुष्टी नाही',prior:'खर्च करण्यापूर्वी पूर्वसंमतीची आवश्यकता तपासा.',required:'आवश्यक',optional:'ऐच्छिक',docs:'कागदपत्रांची यादी',missing:'कागदपत्रांचे पडताळलेले भाषांतर उपलब्ध नाही. अधिकृत स्रोतावर आवश्यकता तपासा.',source:'अधिकृत संदर्भ',checked:'स्रोत तपासला',apply:'अधिकृत अर्ज पोर्टल उघडा',demo:'सरावासाठी उदाहरण (पडताळलेले नाही)',progress:'तयारी फक्त या सत्रापुरती आहे. कागदपत्रे अपलोड करू नका.',retry:'पुन्हा प्रयत्न करा',notApproval:'पात्रता आणि मंजुरी सरकार ठरवते.'},
 hi:{heading:'सत्यापित योजनाएँ',loading:'योजनाएँ लोड हो रही हैं…',not_configured:'सत्यापित योजनाओं की सूची अभी जुड़ी नहीं है।',unavailable:'सूची अभी उपलब्ध नहीं है। बाद में फिर प्रयास करें।',empty:'अभी कोई सत्यापित योजना प्रकाशित नहीं है।',noMatch:'खोज से मेल खाने वाली योजना नहीं मिली।',verified:'अंतिम सत्यापन',fallback:'चुनी गई भाषा उपलब्ध न होने पर सत्यापित अंग्रेज़ी जानकारी दिखाई गई है।',benefit:'लाभ',eligibility:'पात्रता',deadline:'आवेदन की अंतिम तिथि',start:'आवेदन शुरू होने की तिथि',unknown:'पुष्टि नहीं हुई',prior:'खर्च से पहले पूर्व मंज़ूरी की आवश्यकता जाँचें।',required:'आवश्यक',optional:'वैकल्पिक',docs:'दस्तावेज़ों की सूची',missing:'दस्तावेज़ का सत्यापित अनुवाद उपलब्ध नहीं है। आधिकारिक स्रोत से पुष्टि करें।',source:'आधिकारिक संदर्भ',checked:'स्रोत की जाँच',apply:'आधिकारिक आवेदन पोर्टल खोलें',demo:'अभ्यास का उदाहरण (सत्यापित नहीं)',progress:'तैयारी केवल इस सत्र के लिए है। दस्तावेज़ अपलोड न करें।',retry:'फिर प्रयास करें',notApproval:'पात्रता और मंज़ूरी सरकार तय करती है।'}
};
export function PracticeHeading({locale}){return <h2 className="mt-6 text-xl font-bold">{(copy[locale]||copy.en).demo}</h2>}
export default function Catalogue({locale,query}) {
 const t=copy[locale]||copy.en;
 const [state,setState]=useState({status:'loading',schemes:[]});
 const [retry,setRetry]=useState(0);
 const [checked,setChecked]=useState({});
 useEffect(()=>{
   const controller=new AbortController();
   fetch('/api/catalogue',{signal:controller.signal,cache:'no-store'}).then(async r=>{
     if(!r.ok)throw Error('Unavailable');
     const data=await r.json();
     if(!Array.isArray(data.schemes)||!['ready','not_configured'].includes(data.status))throw Error('Unavailable');
     setState(data);
   }).catch(()=>{if(!controller.signal.aborted)setState({status:'unavailable',schemes:[]})});
   return ()=>controller.abort();
 },[retry]);
 const rows=state.schemes.filter(s=>matchesQuery(s,query));
 const date=v=>{if(!v)return t.unknown;const d=new Date(v);return Number.isNaN(d.valueOf())?t.unknown:new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:'UTC'}).format(d)};
 return <section className="mt-5" aria-label={t.heading}>
  <h2 className="text-xl font-bold">{t.heading}</h2>
  {state.status!=='ready'?<div className="panel mt-3" role="status"><p>{t[state.status]||t.unavailable}</p>{state.status==='unavailable'&&<button className="mt-3" onClick={()=>{setState({status:'loading',schemes:[]});setRetry(v=>v+1)}}>{t.retry}</button>}</div>:
   !rows.length?<p className="panel mt-3" role="status">{state.schemes.length?t.noMatch:t.empty}</p>:
   rows.map(s=>{
    const tr=approvedLocale(s.translations,locale);
    if(!tr)return null;
    const docs=s.documents.map(d=>({...d,tr:approvedLocale(d.translations,locale)}));
    const fallback=tr.language_code!==locale||docs.some(d=>d.tr&&d.tr.language_code!==locale);
    return <article className="scheme" key={s.id}>
      <p className="muted text-sm">{t.verified}: {date(s.verified_at)}</p>
      {fallback&&<p className="notice">{t.fallback}</p>}
      <h3 className="text-xl font-bold" lang={tr.language_code}>{tr.name}</h3>
      <p lang={tr.language_code}>{tr.description}</p>
      <dl className="facts">{[[t.benefit,tr.benefit],[t.eligibility,tr.eligibility],[t.start,date(s.application_start)],[t.deadline,date(s.application_deadline)]].map(([k,v],i)=><div className="fact" key={k}><dt>{k}</dt><dd lang={i<2&&v?tr.language_code:locale}>{v||t.unknown}</dd></div>)}</dl>
      <p className="muted">{t.notApproval} {t.prior}</p>
      <h4 className="font-bold mt-4">{t.docs}</h4>
      <p className="muted text-sm">{t.progress}</p>
      {!docs.length&&<p>{t.missing}</p>}
      {docs.map(d=>d.tr?<label className="checkline" key={d.id}><input type="checkbox" checked={!!checked[d.id]} onChange={e=>setChecked(v=>({...v,[d.id]:e.target.checked}))}/><span><span lang={d.tr.language_code}>{d.tr.name}</span> ({d.is_required?t.required:t.optional}){d.tr.description&&<span className="block text-sm muted" lang={d.tr.language_code}>{d.tr.description}</span>}</span></label>:<p key={d.id}>{t.missing}</p>)}
      <h4 className="font-bold mt-4">{t.source}</h4>
      {s.sources.map((src,i)=><p key={i}><a className="underline" href={src.source_url} target="_blank" rel="noopener noreferrer">{src.source_name} ↗</a> <span className="muted text-sm">({t.checked}: {date(src.last_checked_at)})</span></p>)}
      {s.application_url&&<div className="actions"><a className="primary rounded-xl px-4 py-3 no-underline font-semibold" href={s.application_url} target="_blank" rel="noopener noreferrer">{t.apply} ↗</a></div>}
    </article>
   })}
 </section>
}
