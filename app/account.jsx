'use client';
import {useEffect,useState} from 'react';

const copy={
 en:{login:'Log in',account:'My account',signup:'Create account',guest:'Continue as guest',welcome:'Welcome to Shivaar',intro:'Sign in with a secure email link. You can browse schemes without an account.',email:'Email address',send:'Send sign-in link',create:'Send registration link',consent:'I agree to use my email address to create a Shivaar pilot account and receive sign-in links.',privacy:'Your email is used for authentication through Supabase. Do not enter Aadhaar, bank details or farm documents. Saved schemes and checklists are not synced to your account yet.',disabled:'Account access is being configured. You can still explore schemes as a guest.',loading:'Checking account availability…',sent:'If the address is eligible, a link will arrive by email. Open it in the same browser and device. Check your spam folder.',failed:'We could not complete the request. Wait a moment and try again.',signed:'You are signed in.',logout:'Sign out',busy:'Please wait…',modeLogin:'Already registered? Log in',modeSignup:'New to Shivaar? Create account',shared:'Sign out when using a shared device.',pilot:'Pilot account',unavailable:'Sign-in is temporarily unavailable. Please try again later.'},
 mr:{login:'लॉग इन',account:'माझे खाते',signup:'खाते तयार करा',guest:'खात्याशिवाय पुढे जा',welcome:'शिवारमध्ये स्वागत',intro:'ईमेलवरील सुरक्षित लिंक वापरून लॉग इन करा. खात्याशिवायही योजना पाहता येतात.',email:'ईमेल पत्ता',send:'लॉग इन लिंक पाठवा',create:'नोंदणी लिंक पाठवा',consent:'शिवारचे प्रायोगिक खाते तयार करण्यासाठी आणि लॉग इन लिंक मिळवण्यासाठी माझा ईमेल वापरण्यास मी सहमत आहे.',privacy:'ईमेलचा वापर Supabase द्वारे ओळख पडताळण्यासाठी होतो. आधार, बँक माहिती किंवा शेतीची कागदपत्रे देऊ नका. जतन केलेल्या योजना व याद्या अजून खात्याशी जोडलेल्या नाहीत.',disabled:'खाते सुविधा तयार होत आहे. खात्याशिवाय योजना पाहू शकता.',loading:'खाते सुविधा तपासत आहोत…',sent:'पात्र ईमेल पत्त्यावर लिंक येईल. त्याच ब्राउझर आणि उपकरणावर लिंक उघडा. स्पॅम फोल्डर तपासा.',failed:'विनंती पूर्ण झाली नाही. थोड्या वेळाने पुन्हा प्रयत्न करा.',signed:'तुम्ही लॉग इन केले आहे.',logout:'लॉग आउट',busy:'कृपया थांबा…',modeLogin:'आधीच खाते आहे? लॉग इन करा',modeSignup:'नवीन आहात? खाते तयार करा',shared:'सामायिक उपकरणावर वापर झाल्यावर लॉग आउट करा.',pilot:'प्रायोगिक खाते',unavailable:'लॉग इन सध्या उपलब्ध नाही. नंतर पुन्हा प्रयत्न करा.'},
 hi:{login:'लॉग इन',account:'मेरा खाता',signup:'खाता बनाएँ',guest:'बिना खाते के आगे बढ़ें',welcome:'शिवार में आपका स्वागत है',intro:'सुरक्षित ईमेल लिंक से लॉग इन करें। बिना खाते के भी योजनाएँ देख सकते हैं।',email:'ईमेल पता',send:'लॉग इन लिंक भेजें',create:'पंजीकरण लिंक भेजें',consent:'मैं शिवार का पायलट खाता बनाने और लॉग इन लिंक पाने के लिए अपने ईमेल के उपयोग से सहमत हूँ।',privacy:'ईमेल का उपयोग Supabase के माध्यम से प्रमाणीकरण के लिए होता है। आधार, बैंक विवरण या खेत के दस्तावेज़ न दें। सहेजी गई योजनाएँ और सूचियाँ अभी खाते से नहीं जुड़ी हैं।',disabled:'खाता सुविधा तैयार की जा रही है। आप अतिथि के रूप में योजनाएँ देख सकते हैं।',loading:'खाता सुविधा की जाँच हो रही है…',sent:'योग्य ईमेल पते पर लिंक आएगा। उसे उसी ब्राउज़र और उपकरण पर खोलें। स्पैम फ़ोल्डर देखें।',failed:'अनुरोध पूरा नहीं हुआ। कुछ देर बाद फिर प्रयास करें।',signed:'आप लॉग इन हैं।',logout:'लॉग आउट',busy:'कृपया प्रतीक्षा करें…',modeLogin:'पहले से खाता है? लॉग इन करें',modeSignup:'नए हैं? खाता बनाएँ',shared:'साझा उपकरण का उपयोग करने के बाद लॉग आउट करें।',pilot:'पायलट खाता',unavailable:'लॉग इन अभी उपलब्ध नहीं है। बाद में फिर प्रयास करें।'}
};
export const authCopy=locale=>copy[locale]||copy.en;
let init;
function getAuth(){
 if(!init) init=(async()=>{
  const res=await fetch('/api/auth-config',{cache:'no-store'});
  if(!res.ok)throw Error('config');
  const cfg=await res.json();
  if(!cfg.enabled||window.location.origin!==new URL(cfg.redirectTo).origin)return null;
  const {createClient}=await import('@supabase/supabase-js');
  return {client:createClient(cfg.url,cfg.key,{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:true,autoRefreshToken:true}}),redirectTo:cfg.redirectTo};
 })().catch(e=>{init=undefined;throw e});
 return init;
}
export function usePilotAuth(){
 const [auth,setAuth]=useState({status:'loading',client:null,session:null,redirectTo:null});
 useEffect(()=>{
  let active=true,subscription;
  getAuth().then(async cfg=>{
   if(!active)return;
   if(!cfg){setAuth({status:'disabled',client:null,session:null,redirectTo:null});return}
   const {data}=cfg.client.auth.onAuthStateChange((_event,session)=>{
    if(active)setAuth({status:'ready',...cfg,session});
   });
   subscription=data.subscription;
   const {data:sessionData,error}=await cfg.client.auth.getSession();
   if(active)setAuth({status:'ready',...cfg,session:error?null:sessionData.session});
  }).catch(()=>{if(active)setAuth({status:'unavailable',client:null,session:null,redirectTo:null})});
  return ()=>{active=false;subscription?.unsubscribe()};
 },[]);
 return auth;
}
export default function Account({locale,auth,onGuest,onSignedOut}){
 const t=authCopy(locale);
 const [mode,setMode]=useState('login'),[email,setEmail]=useState(''),[consent,setConsent]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const changeMode=()=>{setMode(v=>v==='login'?'signup':'login');setConsent(false);setNotice('')};
 async function submit(e){
  e.preventDefault();
  if(busy||!auth.client||!email.trim()||(mode==='signup'&&!consent))return;
  setBusy(true);setNotice('');
  try{
   const {error}=await auth.client.auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:auth.redirectTo,shouldCreateUser:mode==='signup'}});
   // Use the same message for account-specific errors to avoid disclosing account existence.
   if(error&&(!error.status||error.status===429||error.status>=500))setNotice('failed');
   else setNotice('sent');
  }catch{setNotice('failed')}finally{setBusy(false)}
 }
 async function logout(){
  if(busy||!auth.client)return;
  setBusy(true);setNotice('');
  try{
   const {error}=await auth.client.auth.signOut({scope:'local'});
   if(error)throw error;
   setEmail('');setConsent(false);onSignedOut?.();
  }catch{setNotice('failed')}finally{setBusy(false)}
 }
 return <section className="view panel account-panel">
  <p className="eyebrow muted">{t.pilot}</p>
  <h1 className="view-title mt-2">{auth.session?t.account:t.welcome}</h1>
  {auth.status!=='ready'?<p className="notice mt-4" role="status">{t[auth.status]||t.unavailable}</p>:
   auth.session?<><p className="mt-4" role="status">{t.signed}</p><p className="muted mt-2">{t.shared}</p><div className="actions"><button className="primary" disabled={busy} onClick={logout}>{busy?t.busy:t.logout}</button></div></>:
   <><p className="muted mt-2">{t.intro}</p><form onSubmit={submit} className="account-form mt-5">
    <label htmlFor="account-email" className="font-semibold">{t.email}</label>
    <input id="account-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} disabled={busy}/>
    {mode==='signup'&&<label className="checkline"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required disabled={busy}/><span>{t.consent}</span></label>}
    <button type="submit" className="primary" disabled={busy||!email.trim()||(mode==='signup'&&!consent)}>{busy?t.busy:mode==='signup'?t.create:t.send}</button>
    <button type="button" disabled={busy} onClick={changeMode}>{mode==='login'?t.modeSignup:t.modeLogin}</button>
   </form></>}
  {notice&&<p className="notice mt-4" role="status">{t[notice]}</p>}
  <p className="muted text-sm mt-5">{t.privacy}</p>
  <button className="mt-4" onClick={onGuest}>{t.guest}</button>
 </section>
}
