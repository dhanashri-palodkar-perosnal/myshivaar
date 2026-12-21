'use client';
import {useState} from 'react';
import {governmentReferences} from '../lib/government-references.mjs';
import SchemeChecklist,{MonitoringSummary,useGovernmentStatus} from './scheme-checklist';

const copy={
 en:{title:'Government scheme directory',intro:'Real programmes listed by government sources. Check the official portal for current eligibility, documents and application dates. Shivaar summaries are not government approvals.',all:'All',india:'Central / national',maharashtra:'Maharashtra portal',category:'Category',scope:'Coverage / source',count:'programmes',detail:'Official scheme reference',index:'Official directory listing',checked:'Source checked',unknown:'Application window not confirmed',link:'View official reference',no:'No programmes match your filters.',income:'Income support',insurance:'Crop insurance',soil:'Soil health',equipment:'Machinery',water:'Irrigation',horticulture:'Horticulture',crops:'Crop support',targeted:'Targeted schemes',note:'Translations are Shivaar summaries and have not undergone local-language review. For authoritative rules, consult the government source.'},
 mr:{title:'सरकारी योजना सूची',intro:'सरकारी स्रोतांवर सूचीबद्ध वास्तविक योजना. सध्याची पात्रता, कागदपत्रे व अर्जाच्या तारखांसाठी अधिकृत पोर्टल तपासा. शिवारची माहिती म्हणजे सरकारी मंजुरी नाही.',all:'सर्व',india:'केंद्र / राष्ट्रीय',maharashtra:'महाराष्ट्र पोर्टल',category:'प्रकार',scope:'क्षेत्र / स्रोत',count:'योजना',detail:'अधिकृत योजना संदर्भ',index:'अधिकृत सूचीतील नोंद',checked:'स्रोत तपासला',unknown:'अर्जाचा कालावधी निश्चित नाही',link:'अधिकृत संदर्भ पाहा',no:'निवडीशी जुळणारी योजना नाही.',income:'उत्पन्न सहाय्य',insurance:'पीक विमा',soil:'मृदा आरोग्य',equipment:'यंत्रे',water:'सिंचन',horticulture:'फलोत्पादन',crops:'पीक सहाय्य',targeted:'विशिष्ट गटांसाठी योजना',note:'हे शिवारचे भाषांतरित सारांश आहेत; स्थानिक भाषेतील पडताळणी बाकी आहे. अधिकृत नियमांसाठी सरकारी स्रोत पहा.'},
 hi:{title:'सरकारी योजना निर्देशिका',intro:'सरकारी स्रोतों में सूचीबद्ध वास्तविक योजनाएँ। वर्तमान पात्रता, दस्तावेज़ और आवेदन की तारीखें आधिकारिक पोर्टल पर जाँचें। शिवार की जानकारी सरकारी मंज़ूरी नहीं है।',all:'सभी',india:'केंद्र / राष्ट्रीय',maharashtra:'महाराष्ट्र पोर्टल',category:'श्रेणी',scope:'क्षेत्र / स्रोत',count:'योजनाएँ',detail:'आधिकारिक योजना संदर्भ',index:'आधिकारिक सूची में दर्ज',checked:'स्रोत जाँचा गया',unknown:'आवेदन अवधि की पुष्टि नहीं',link:'आधिकारिक संदर्भ देखें',no:'फ़िल्टर से मेल खाने वाली योजना नहीं मिली।',income:'आय सहायता',insurance:'फसल बीमा',soil:'मृदा स्वास्थ्य',equipment:'मशीनरी',water:'सिंचाई',horticulture:'बागवानी',crops:'फसल सहायता',targeted:'विशिष्ट समूहों के लिए योजनाएँ',note:'ये शिवार के अनूदित सारांश हैं; स्थानीय भाषा की समीक्षा बाकी है। आधिकारिक नियमों के लिए सरकारी स्रोत देखें।'}
};
const categories=['income','insurance','soil','equipment','water','horticulture','crops','targeted'];
export default function GovernmentDirectory({locale,query=''}){
 const t=copy[locale]||copy.en;
 const status=useGovernmentStatus();
 const [scope,setScope]=useState('all'),[category,setCategory]=useState('all');
 const words=query.trim().toLocaleLowerCase().split(/\s+/);
 const rows=governmentReferences.filter(r=>{
  const hay=[r.id,r.category,...['en','mr','hi'].flatMap(l=>[...r[l],copy[l][r.category],copy[l][r.scope]])].join(' ').toLocaleLowerCase();
  return (scope==='all'||r.scope===scope)&&(category==='all'||r.category===category)&&words.every(w=>hay.includes(w));
 });
 return <section className="mt-6" aria-label={t.title}>
  <h2 className="directory-subtitle">{t.title}</h2><p className="muted mb-4">{t.intro}</p>
  <MonitoringSummary locale={locale} status={status}/>
  <div className="gov-filters"><label>{t.scope}<select value={scope} onChange={e=>setScope(e.target.value)}>{['all','india','maharashtra'].map(x=><option key={x} value={x}>{t[x]}</option>)}</select></label><label>{t.category}<select value={category} onChange={e=>setCategory(e.target.value)}>{['all',...categories].map(x=><option key={x} value={x}>{t[x]}</option>)}</select></label></div>
  <p className="muted text-sm my-4" role="status">{rows.length} / {governmentReferences.length} {t.count}</p>
  <div className="gov-grid">{rows.map(r=>{const [name,description]=r[locale]||r.en;return <article className="gov-card" key={r.id}>
   <div className="gov-tags"><span>{t[r.scope]}</span><span>{t[r.category]}</span></div>
   <h3>{name}</h3><p>{description}</p>
   <div className="gov-meta"><strong>{t[r.sourceType]}</strong><span>{t.checked}: {r.checkedOn}</span><span>{t.unknown}</span></div>
   <SchemeChecklist scheme={r} locale={locale} status={status}/>
   <a href={r.url} target="_blank" rel="noopener noreferrer" className="gov-link">{t.link} ↗</a>
  </article>})}</div>
  {!rows.length&&<p className="panel">{t.no}</p>}
  <p className="muted text-sm mt-4">{t.note}</p>
 </section>
}
