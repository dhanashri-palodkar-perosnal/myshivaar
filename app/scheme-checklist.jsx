'use client';
import {useState,useEffect} from 'react';
import {schemeChecklists} from '../lib/scheme-checklists.mjs';
const words={
 en:{title:'Documents you need',before:'Prepare before applying',conditional:'Only if applicable',approval:'After government approval',after:'After purchase / installation',ready:'ready',copy:'Copy checklist',copied:'Copied',copyFail:'Could not copy. Select the checklist text instead.',none:'Document list not yet reviewed. Check the official scheme page.',privacy:'Tick what you have. No documents or ID numbers are collected. Progress resets when you leave this page.',checked:'Checklist source reviewed',pending:'Daily source check pending',success:'Last successful automated check',failed:'Latest source check failed or was blocked',stale:'Source check overdue',review:'Source baseline or change requires review. Confirm the official rules before acting.',apply:'Official scheme / application guidance',summary:'Daily government monitoring',attempt:'Last attempted check',discovered:'Scheme links found on checked pages',notStarted:'No successful automated check reported yet.',local:'Source-based summary; translations and stage labels require local review.'},
 mr:{title:'आवश्यक कागदपत्रे',before:'अर्जापूर्वी तयार ठेवा',conditional:'लागू असल्यास',approval:'शासकीय पूर्वसंमतीनंतर',after:'खरेदी / बसवल्यानंतर',ready:'तयार',copy:'यादी कॉपी करा',copied:'कॉपी झाली',copyFail:'कॉपी झाली नाही. यादीतील मजकूर निवडा.',none:'कागदपत्रांची यादी अजून पडताळलेली नाही. अधिकृत योजना पान पहा.',privacy:'तयार कागदपत्रांवर खूण करा. कागदपत्रे किंवा ओळख क्रमांक घेतले जात नाहीत. पान सोडल्यावर खुणा मिटतील.',checked:'यादीचा स्रोत तपासला',pending:'दैनिक स्रोत तपासणी बाकी',success:'शेवटची यशस्वी स्वयंचलित तपासणी',failed:'शेवटची तपासणी अयशस्वी किंवा अवरोधित',stale:'स्रोत तपासणी उशिरा आहे',review:'स्रोताची प्रारंभिक किंवा बदलाची पडताळणी बाकी आहे. कृतीपूर्वी अधिकृत नियम तपासा.',apply:'अधिकृत योजना / अर्ज मार्गदर्शन',summary:'दैनिक सरकारी स्रोत तपासणी',attempt:'शेवटचा तपासणी प्रयत्न',discovered:'तपासलेल्या पानांवरील योजना दुवे',notStarted:'अजून यशस्वी स्वयंचलित तपासणी नोंदलेली नाही.',local:'स्रोतावर आधारित सारांश; भाषांतर व टप्प्यांची स्थानिक पडताळणी बाकी.'},
 hi:{title:'ज़रूरी दस्तावेज़',before:'आवेदन से पहले तैयार रखें',conditional:'केवल लागू होने पर',approval:'सरकारी पूर्व मंज़ूरी के बाद',after:'खरीद / स्थापना के बाद',ready:'तैयार',copy:'सूची कॉपी करें',copied:'कॉपी हो गई',copyFail:'कॉपी नहीं हुई। सूची का टेक्स्ट चुनें।',none:'दस्तावेज़ सूची की समीक्षा बाकी है। आधिकारिक योजना पृष्ठ देखें।',privacy:'तैयार दस्तावेज़ों पर निशान लगाएँ। कोई दस्तावेज़ या पहचान संख्या नहीं ली जाती। पृष्ठ छोड़ने पर निशान मिट जाएँगे।',checked:'सूची का स्रोत देखा गया',pending:'दैनिक स्रोत जाँच बाकी',success:'अंतिम सफल स्वचालित जाँच',failed:'अंतिम जाँच असफल या अवरुद्ध',stale:'स्रोत जाँच में देरी',review:'स्रोत की प्रारंभिक या बदलाव की समीक्षा बाकी है। कार्रवाई से पहले आधिकारिक नियम जाँचें।',apply:'आधिकारिक योजना / आवेदन मार्गदर्शन',summary:'दैनिक सरकारी स्रोत निगरानी',attempt:'अंतिम जाँच प्रयास',discovered:'जाँचे गए पृष्ठों पर योजना लिंक',notStarted:'अभी कोई सफल स्वचालित जाँच दर्ज नहीं है।',local:'स्रोत-आधारित सारांश; अनुवाद और चरणों की स्थानीय समीक्षा बाकी है।'}
};
const stages=['before','conditional','approval','after'];
const extra={
 en:{where:'Where to get it',share:'Share checklist',land:'Digital Satbara — certified land records (fees may apply)',cert:'Aaple Sarkar — certificate services',office:'Ask your Taluka agriculture office for the correct form or component requirements.',dealer:'Ask an authorized supplier for the required quotation or report.',bill:'Use your own recent utility bill.',notReady:'Not all documents apply to every farmer.'},
 mr:{where:'कुठे मिळेल',share:'यादी शेअर करा',land:'डिजिटल सातबारा — प्रमाणित जमीन अभिलेख (शुल्क लागू शकते)',cert:'आपले सरकार — प्रमाणपत्र सेवा',office:'योग्य नमुना किंवा घटकाच्या नियमांसाठी तालुका कृषी कार्यालयात विचारा.',dealer:'अधिकृत विक्रेत्याकडून आवश्यक दरपत्रक किंवा अहवाल घ्या.',bill:'आपले अलीकडील वीज बिल वापरा.',notReady:'सर्व कागदपत्रे प्रत्येक शेतकऱ्याला लागू होत नाहीत.'},
 hi:{where:'कहाँ मिलेगा',share:'सूची साझा करें',land:'डिजिटल सातबारा — प्रमाणित भूमि रिकॉर्ड (शुल्क लग सकता है)',cert:'आपले सरकार — प्रमाणपत्र सेवाएँ',office:'सही फॉर्म या घटक की आवश्यकताओं के लिए तालुका कृषि कार्यालय से पूछें।',dealer:'अधिकृत विक्रेता से आवश्यक कोटेशन या रिपोर्ट लें।',bill:'अपना हाल का बिजली बिल उपयोग करें।',notReady:'सभी दस्तावेज़ हर किसान पर लागू नहीं होते।'}
};
function documentHelp(item,t){
 const name=item[1].toLowerCase();
 if(name.includes('7/12')||name.includes('8a'))return <a href="https://digitalsatbara.mahabhumi.gov.in/" target="_blank" rel="noopener noreferrer">{t.land} ↗</a>;
 if(name.includes('caste certificate')||name.includes('disability certificate'))return <a href="https://aaplesarkar.mahaonline.gov.in/" target="_blank" rel="noopener noreferrer">{t.cert} ↗</a>;
 if(name.includes('electricity bill'))return t.bill;
 if(name.includes('equipment quotation')||name.includes('testing institution'))return t.dealer;
 return t.office;
}
const localeIndex={en:1,mr:2,hi:3};
export function useGovernmentStatus(){
 const [status,setStatus]=useState(null);
 useEffect(()=>{const controller=new AbortController();fetch('/api/government-status',{signal:controller.signal,cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(setStatus).catch(()=>{});return()=>controller.abort()},[]);
 return status;
}
function date(value,locale){return new Intl.DateTimeFormat(locale==='mr'?'mr-IN':locale==='hi'?'hi-IN':'en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(new Date(value))+' IST'}
export function MonitoringSummary({locale,status}){
 const t=words[locale]||words.en;
 return <div className="monitor-summary"><strong>{t.summary}</strong><p>{status?.attemptedAt?t.attempt+': '+date(status.attemptedAt,locale):t.notStarted}</p>{status?.attemptedAt&&<p>{t.discovered}: {status.discoveredCount}</p>}</div>
}
export default function SchemeChecklist({scheme,locale,status}){
 const t={...(words[locale]||words.en),...(extra[locale]||extra.en)},index=localeIndex[locale]||1,data=schemeChecklists[scheme.id],source=status?.sources?.[scheme.id];
 const [checked,setChecked]=useState({}),[copyStatus,setCopyStatus]=useState('');
 const name=(scheme[locale]||scheme.en)[0];
 if(!data)return <p className="muted text-sm">{t.none}</p>;
 const total=data.items.length,count=data.items.filter((_,i)=>checked[i]).length;
 const stale=source?.lastSuccessAt&&Date.now()-Date.parse(source.lastSuccessAt)>36*3600000;
 function checklistText(){
  const lines=[name,t.title,...stages.flatMap(stage=>{const items=data.items.filter(x=>x[0]===stage);return items.length?[t[stage],...items.map(x=>'☐ '+x[index])]:[]}),data.note[index-1],scheme.url];
  return lines.join('\n');
 }
 async function copy(){try{await navigator.clipboard.writeText(checklistText());setCopyStatus('copied')}catch{setCopyStatus('copyFail')}}
 async function share(){if(navigator.share){try{await navigator.share({title:name,text:checklistText()})}catch(e){if(e.name!=='AbortError')await copy()}}else await copy()}
 return <details className="scheme-checklist">
  <summary>{t.title} <span>{count}/{total} {t.ready}</span></summary>
  <div className="checklist-content">
   <progress max={total} value={count} aria-label={t.ready}/><p className="muted text-sm">{t.notReady}</p>
   {stages.map(stage=>{const items=data.items.map((item,i)=>({item,i})).filter(x=>x.item[0]===stage);return items.length?<fieldset key={stage}><legend>{t[stage]}</legend>{items.map(({item,i})=><div key={i}><label className="checkline"><input type="checkbox" checked={!!checked[i]} onChange={e=>setChecked(v=>({...v,[i]:e.target.checked}))}/><span>{item[index]}</span></label><div className="document-help">{documentHelp(item,t)}</div></div>)}</fieldset>:null})}
   <p className="notice">{data.note[index-1]}</p>
   <p className="muted text-sm">{t.checked}: {data.reviewed}. {t.local}</p>
   <p className="muted text-sm">{source?.lastSuccessAt?t.success+': '+date(source.lastSuccessAt,locale):t.pending}</p>
   {source&&source.status!=='ok'&&<p className="notice">{t.failed}</p>}
   {stale&&<p className="notice">{t.stale}</p>}
   {source?.reviewRequired&&<p className="notice">{t.review}</p>}
   <div className="actions"><button type="button" onClick={copy}>{t.copy}</button><button type="button" onClick={share}>{t.share}</button></div>{copyStatus&&<p role="status" className="text-sm">{t[copyStatus]}</p>}
   <p className="muted text-sm">{t.privacy}</p>
  </div>
 </details>
}
