'use client';
import Mitra from "./mitra";
import {useState,useEffect} from 'react';
import {PracticeHeading} from './catalogue';
import Directory,{CategoryGrid,directoryCopy} from './directory';
import Account,{authCopy,usePilotAuth} from './account';

const languages = [{id:'en',label:'English'},{id:'mr',label:'मराठी'},{id:'hi',label:'हिन्दी'}];
const messages = {
  "en": {
    "home": "Home",
    "schemes": "Schemes",
    "documents": "Documents",
    "my_farm": "My farm",
    "feedback": "Feedback",
    "identity_document": "Identity document",
    "land_record_7_12": "Land record (7/12)",
    "bank_account_proof": "Bank account proof",
    "quotation": "Quotation",
    "farm_mechanisation_subsidy": "Farm mechanisation subsidy",
    "find_schemes": "Find schemes",
    "find_support_based_on_your_farming_needs": "Find support based on your farming needs.",
    "prepare_documents": "Prepare documents",
    "see_what_is_ready_and_what_is_missing": "See what is ready and what is missing.",
    "review_saved_schemes_and_checklist_progress": "Review saved schemes and checklist progress.",
    "skip_to_main_content": "Skip to main content",
    "main_navigation": "Main navigation",
    "research_prototype_not_a_government_website_do_not_enter_personal_information": "Research prototype • Not a government website. Never enter Aadhaar, bank details or farm documents.",
    "a_simpler_start_for_farmers": "A simpler start for farmers",
    "from_farming_to_prosperity": "From farming to prosperity",
    "find_agricultural_support_prepare_documents_and_understand_your_next_step_in_one_place": "Find agricultural support, prepare documents and understand your next step — in one place.",
    "explore_schemes": "Explore schemes",
    "what_can_we_help_you_with_today": "What can we help you with today?",
    "trust_and_transparency": "Trust and transparency",
    "the_relevant_government_department_determines_eligibility_and_approval_shivaar_does_not_approve_subsidies_or_submit_applications": "The relevant government department determines eligibility and approval. Shivaar does not approve subsidies or submit applications.",
    "explore_agricultural_schemes": "Explore agricultural schemes",
    "search_by_name_or_need_one_illustrative_listing_is_available_for_testing": "Search by name or need. One illustrative listing is available for testing.",
    "search_schemes": "Search schemes",
    "e_g_tractor_equipment": "e.g. tractor, equipment",
    "example_verification_pending": "Example • Verification pending",
    "an_example_of_how_to_explore_financial_support_for_farm_equipment": "An example of how to explore financial support for farm equipment.",
    "benefit": "Benefit",
    "not_verified": "Not verified",
    "eligibility": "Eligibility",
    "deadline": "Deadline",
    "not_confirmed": "Not confirmed",
    "official_reference": "Official reference",
    "next_step": "Next step",
    "check_eligibility_application_availability_and_any_prior_approval_requirement_on_the_official_portal_before_spending": "Check eligibility, application availability and any prior approval requirement on the official portal before spending.",
    "open_mahadbt": "Open MahaDBT",
    "saved": "Saved ✓",
    "save_scheme": "Save scheme",
    "view_checklist": "View checklist",
    "no_matching_scheme_try_another_search_term": "No matching scheme. Try another search term.",
    "clear_search": "Clear search",
    "document_preparation": "Document preparation",
    "this_is_an_illustrative_checklist_confirm_official_requirements_do_not_upload_documents_here": "This is an illustrative checklist. Confirm official requirements. Do not upload documents here.",
    "ready": "ready",
    "preparation": "Preparation",
    "print_checklist": "Print checklist",
    "your_progress_is_session_only_no_account_or_database_is_connected": "Practice progress is session-only and is not synced to your account.",
    "saved_schemes": "Saved schemes",
    "no_saved_schemes_yet": "No saved schemes yet.",
    "browse_schemes": "Browse schemes",
    "document_readiness": "Document readiness",
    "open_checklist": "Open checklist",
    "feedback_preview": "Feedback preview",
    "this_question_is_for_testing_only_your_answer_will_not_be_submitted_or_stored": "This question is for testing only. Your answer will not be submitted or stored.",
    "after_exploring_a_scheme_did_you_understand_the_next_step": "After exploring a scheme, did you understand the next step?",
    "yes": "Yes",
    "partly": "Partly",
    "no": "No",
    "review_answer": "Review answer",
    "answer_selected_nothing_has_been_sent": "Answer selected. Nothing has been sent.",
    "shivaar_independent_research_project": "Shivaar • Independent research project",
    "translate": "Translate",
    "choose_language": "Choose language",
    "brand_subtitle": "Farm Operating System",
    "brand_home": "Shivaar home"
  },
  "mr": {
    "home": "मुखपृष्ठ",
    "schemes": "योजना",
    "documents": "कागदपत्रे",
    "my_farm": "माझे शिवार",
    "feedback": "अभिप्राय",
    "identity_document": "ओळखपत्र",
    "land_record_7_12": "७/१२ उतारा",
    "bank_account_proof": "बँक खात्याचा पुरावा",
    "quotation": "दरपत्रक",
    "farm_mechanisation_subsidy": "कृषी यांत्रिकीकरण अनुदान",
    "find_schemes": "योजना शोधा",
    "find_support_based_on_your_farming_needs": "शेतीच्या गरजेनुसार योजना शोधा.",
    "prepare_documents": "कागदपत्रे तयार करा",
    "see_what_is_ready_and_what_is_missing": "काय तयार आहे आणि काय बाकी आहे ते पहा.",
    "review_saved_schemes_and_checklist_progress": "जतन केलेल्या योजना आणि तयारी पहा.",
    "skip_to_main_content": "मुख्य मजकुराकडे जा",
    "main_navigation": "मुख्य मेनू",
    "research_prototype_not_a_government_website_do_not_enter_personal_information": "संशोधन नमुना • हे सरकारी संकेतस्थळ नाही. आधार, बँक माहिती किंवा शेतीची कागदपत्रे देऊ नका.",
    "a_simpler_start_for_farmers": "शेतकऱ्यांसाठी एक नवी सुरुवात",
    "from_farming_to_prosperity": "शेतीपासून समृद्धीपर्यंत",
    "find_agricultural_support_prepare_documents_and_understand_your_next_step_in_one_place": "कृषी योजना शोधा, कागदपत्रांची तयारी करा आणि पुढील पाऊल समजून घ्या.",
    "explore_schemes": "योजना शोधा",
    "what_can_we_help_you_with_today": "आज तुम्हाला कशाची मदत हवी आहे?",
    "trust_and_transparency": "विश्वास आणि पारदर्शकता",
    "the_relevant_government_department_determines_eligibility_and_approval_shivaar_does_not_approve_subsidies_or_submit_applications": "योजनेची अंतिम पात्रता आणि मंजुरी संबंधित सरकारी विभाग ठरवतो. शिवार कोणतेही अनुदान मंजूर करत नाही.",
    "explore_agricultural_schemes": "कृषी योजना शोधा",
    "search_by_name_or_need_one_illustrative_listing_is_available_for_testing": "नाव किंवा गरजेनुसार शोधा. सध्या एक उदाहरण उपलब्ध आहे.",
    "search_schemes": "योजना शोधा",
    "e_g_tractor_equipment": "उदा. ट्रॅक्टर, अवजारे",
    "example_verification_pending": "उदाहरण • पडताळणी बाकी",
    "an_example_of_how_to_explore_financial_support_for_farm_equipment": "कृषी अवजारांसाठी अनुदानाची माहिती शोधण्याचे उदाहरण.",
    "benefit": "लाभ",
    "not_verified": "पडताळणी बाकी",
    "eligibility": "पात्रता",
    "deadline": "अर्जाची अंतिम तारीख",
    "not_confirmed": "माहिती उपलब्ध नाही",
    "official_reference": "अधिकृत संदर्भ",
    "next_step": "पुढील पाऊल",
    "check_eligibility_application_availability_and_any_prior_approval_requirement_on_the_official_portal_before_spending": "खर्च करण्यापूर्वी अधिकृत पोर्टलवर पात्रता, अर्जाची स्थिती आणि पूर्वसंमतीची आवश्यकता तपासा.",
    "open_mahadbt": "MahaDBT उघडा",
    "saved": "जतन केले ✓",
    "save_scheme": "जतन करा",
    "view_checklist": "कागदपत्रे पहा",
    "no_matching_scheme_try_another_search_term": "योजना सापडली नाही. दुसरा शब्द वापरा.",
    "clear_search": "शोध साफ करा",
    "document_preparation": "कागदपत्रांची तयारी",
    "this_is_an_illustrative_checklist_confirm_official_requirements_do_not_upload_documents_here": "ही उदाहरण यादी आहे. अधिकृत आवश्यकता तपासा. येथे कागदपत्रे अपलोड करू नका.",
    "ready": "तयार",
    "preparation": "तयारी",
    "print_checklist": "यादी छापा",
    "your_progress_is_session_only_no_account_or_database_is_connected": "सरावाची माहिती फक्त या सत्रापुरती आहे. ती खात्याशी जोडलेली नाही.",
    "saved_schemes": "जतन केलेल्या योजना",
    "no_saved_schemes_yet": "अद्याप कोणतीही योजना जतन केलेली नाही.",
    "browse_schemes": "योजना पहा",
    "document_readiness": "कागदपत्रांची तयारी",
    "open_checklist": "यादी उघडा",
    "feedback_preview": "अभिप्राय नमुना",
    "this_question_is_for_testing_only_your_answer_will_not_be_submitted_or_stored": "हा प्रश्न फक्त चाचणीसाठी आहे. उत्तर पाठवले किंवा साठवले जाणार नाही.",
    "after_exploring_a_scheme_did_you_understand_the_next_step": "योजना शोधल्यानंतर पुढील पाऊल समजले का?",
    "yes": "हो",
    "partly": "थोडेसे",
    "no": "नाही",
    "review_answer": "उत्तर तपासा",
    "answer_selected_nothing_has_been_sent": "उत्तर निवडले आहे. कोणतीही माहिती पाठवलेली नाही.",
    "shivaar_independent_research_project": "शिवार • स्वतंत्र संशोधन प्रकल्प",
    "translate": "भाषांतर",
    "choose_language": "भाषा निवडा",
    "brand_subtitle": "शेती व्यवस्थापन प्रणाली",
    "brand_home": "शिवार मुखपृष्ठ"
  },
  "hi": {
    "home": "मुखपृष्ठ",
    "schemes": "योजनाएँ",
    "documents": "दस्तावेज़",
    "my_farm": "मेरा खेत",
    "feedback": "प्रतिक्रिया",
    "identity_document": "पहचान पत्र",
    "land_record_7_12": "भूमि अभिलेख (7/12)",
    "bank_account_proof": "बैंक खाते का प्रमाण",
    "quotation": "मूल्य का कोटेशन",
    "farm_mechanisation_subsidy": "कृषि यंत्रीकरण अनुदान",
    "find_schemes": "योजनाएँ खोजें",
    "find_support_based_on_your_farming_needs": "खेती की ज़रूरतों के अनुसार सहायता खोजें।",
    "prepare_documents": "दस्तावेज़ तैयार करें",
    "see_what_is_ready_and_what_is_missing": "देखें क्या तैयार है और क्या बाकी है।",
    "review_saved_schemes_and_checklist_progress": "सहेजी गई योजनाएँ और दस्तावेज़ों की तैयारी देखें।",
    "skip_to_main_content": "मुख्य सामग्री पर जाएँ",
    "main_navigation": "मुख्य मेनू",
    "research_prototype_not_a_government_website_do_not_enter_personal_information": "शोध का नमूना • यह सरकारी वेबसाइट नहीं है। आधार, बैंक विवरण या खेत के दस्तावेज़ न दें।",
    "a_simpler_start_for_farmers": "किसानों के लिए एक आसान शुरुआत",
    "from_farming_to_prosperity": "खेती से समृद्धि तक",
    "find_agricultural_support_prepare_documents_and_understand_your_next_step_in_one_place": "कृषि सहायता खोजें, दस्तावेज़ तैयार करें और अगला कदम समझें — एक ही जगह।",
    "explore_schemes": "योजनाएँ देखें",
    "what_can_we_help_you_with_today": "आज आपको किस काम में मदद चाहिए?",
    "trust_and_transparency": "विश्वास और पारदर्शिता",
    "the_relevant_government_department_determines_eligibility_and_approval_shivaar_does_not_approve_subsidies_or_submit_applications": "पात्रता और मंज़ूरी संबंधित सरकारी विभाग तय करता है। शिवार अनुदान मंज़ूर नहीं करता और आवेदन जमा नहीं करता।",
    "explore_agricultural_schemes": "कृषि योजनाएँ देखें",
    "search_by_name_or_need_one_illustrative_listing_is_available_for_testing": "नाम या ज़रूरत के अनुसार खोजें। परीक्षण के लिए एक उदाहरण उपलब्ध है।",
    "search_schemes": "योजनाएँ खोजें",
    "e_g_tractor_equipment": "जैसे ट्रैक्टर, कृषि उपकरण",
    "example_verification_pending": "उदाहरण • सत्यापन बाकी",
    "an_example_of_how_to_explore_financial_support_for_farm_equipment": "कृषि उपकरणों के लिए आर्थिक सहायता खोजने का एक उदाहरण।",
    "benefit": "लाभ",
    "not_verified": "सत्यापित नहीं",
    "eligibility": "पात्रता",
    "deadline": "अंतिम तिथि",
    "not_confirmed": "पुष्टि नहीं हुई",
    "official_reference": "आधिकारिक संदर्भ",
    "next_step": "अगला कदम",
    "check_eligibility_application_availability_and_any_prior_approval_requirement_on_the_official_portal_before_spending": "खर्च करने से पहले आधिकारिक पोर्टल पर पात्रता, आवेदन की उपलब्धता और पूर्व मंज़ूरी की आवश्यकता जाँचें।",
    "open_mahadbt": "MahaDBT खोलें",
    "saved": "सहेजा गया ✓",
    "save_scheme": "योजना सहेजें",
    "view_checklist": "दस्तावेज़ सूची देखें",
    "no_matching_scheme_try_another_search_term": "कोई योजना नहीं मिली। दूसरा शब्द आज़माएँ।",
    "clear_search": "खोज साफ़ करें",
    "document_preparation": "दस्तावेज़ों की तैयारी",
    "this_is_an_illustrative_checklist_confirm_official_requirements_do_not_upload_documents_here": "यह एक उदाहरण सूची है। आधिकारिक आवश्यकताओं की पुष्टि करें। यहाँ दस्तावेज़ अपलोड न करें।",
    "ready": "तैयार",
    "preparation": "तैयारी",
    "print_checklist": "सूची प्रिंट करें",
    "your_progress_is_session_only_no_account_or_database_is_connected": "अभ्यास की प्रगति केवल इस सत्र तक है। यह खाते से नहीं जुड़ी है।",
    "saved_schemes": "सहेजी गई योजनाएँ",
    "no_saved_schemes_yet": "अभी कोई योजना सहेजी नहीं गई है।",
    "browse_schemes": "योजनाएँ देखें",
    "document_readiness": "दस्तावेज़ों की तैयारी",
    "open_checklist": "सूची खोलें",
    "feedback_preview": "प्रतिक्रिया का नमूना",
    "this_question_is_for_testing_only_your_answer_will_not_be_submitted_or_stored": "यह प्रश्न केवल परीक्षण के लिए है। आपका उत्तर भेजा या सहेजा नहीं जाएगा।",
    "after_exploring_a_scheme_did_you_understand_the_next_step": "योजना देखने के बाद क्या आपको अगला कदम समझ आया?",
    "yes": "हाँ",
    "partly": "कुछ हद तक",
    "no": "नहीं",
    "review_answer": "उत्तर देखें",
    "answer_selected_nothing_has_been_sent": "उत्तर चुना गया है। कोई जानकारी नहीं भेजी गई है।",
    "shivaar_independent_research_project": "शिवार • स्वतंत्र शोध परियोजना",
    "translate": "अनुवाद",
    "choose_language": "भाषा चुनें",
    "brand_subtitle": "कृषि प्रबंधन प्रणाली",
    "brand_home": "शिवार मुखपृष्ठ"
  }
};
const paths={
 home:'M3 11 12 3l9 8v10h-6v-7H9v7H3Z',
 schemes:'M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5',
 checklist:'M8 3h8v4H8z M6 5H4v16h16V5h-2 M8 13l2 2 5-5',
 farm:'M3 20h18 M12 20V9 M12 13C4 13 3 7 3 5c6 0 9 3 9 8 M12 9c0-5 4-7 9-7 0 5-3 8-9 8',
 feedback:'M3 4h18v13H9l-6 4z M7 9h10 M7 13h7'
};
function Icon({name}){return <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>}
function Landscape(){return <svg aria-hidden="true" viewBox="0 0 440 340" preserveAspectRatio="xMidYMax slice"><rect width="440" height="340" fill="#21583d"/><circle cx="320" cy="88" r="52" fill="#e8c477"/><path d="M0 180Q90 100 190 175T440 142V340H0Z" fill="#72916b"/><path d="M0 218Q130 140 270 215T440 190V340H0Z" fill="#466f48"/><path d="M0 255Q170 150 440 240V340H0Z" fill="#a4ad6c"/><path d="M0 340Q170 240 440 248M60 340Q210 266 440 265M155 340Q265 287 440 285M255 340Q330 310 440 307" fill="none" stroke="#355e40" strokeWidth="14"/><path d="M78 210v-60m0 35q-30-4-33-28 28 0 33 28m0-14q25-3 30-27-26 1-30 27" fill="none" stroke="#e6d29a" strokeWidth="5" strokeLinecap="round"/></svg>}

export default function Home(){
 const [locale,setLocale]=useState('en'),[tab,T]=useState('home'),[q,Q]=useState(''),[saved,S]=useState(false),[checks,C]=useState([false,false,false,false]),[answer,A]=useState(''),[review,R]=useState(false);
 const [category,setCategory]=useState('all');
 const d=directoryCopy(locale);
 const auth=usePilotAuth();
 const accountText=authCopy(locale);
 useEffect(()=>{if(new URLSearchParams(window.location.search).get('account')==='1')T('account')},[]);
 useEffect(()=>{try{const stored=localStorage.getItem('shivaar-language');if(languages.some(l=>l.id===stored))setLocale(stored)}catch{}},[]);
 useEffect(()=>{document.documentElement.lang=locale},[locale]);
 const changeLanguage=(id)=>{if(!languages.some(l=>l.id===id))return;setLocale(id);try{localStorage.setItem('shivaar-language',id)}catch{}};
 const t=(key)=>messages[locale]?.[key]??messages.en[key]??key;
 const tabs=[['home',t('home')],['catalogue',d.catalogue],['checklist',t('documents')],['farm',t('my_farm')],['feedback',t('feedback')]];
 const docs=[t('identity_document'),t('land_record_7_12'),t('bank_account_proof'),t('quotation')];
 const title=t('farm_mechanisation_subsidy');
 const count=checks.filter(Boolean).length;
 const searchText='कृषी यांत्रिकीकरण अनुदान ट्रॅक्टर अवजारे ट्रैक्टर उपकरण योजना कृषि यंत्रीकरण खेती tractor farm mechanisation mechanization subsidy equipment machinery';
 const matches=q.trim().toLowerCase().split(/\s+/).every(word=>searchText.includes(word));
 const go=(id)=>{if(id==='schemes'){setCategory('schemes');Q('');T('catalogue')}else{if(id==='catalogue'){setCategory('all');Q('')}T(id)}window.scrollTo({top:0,behavior:'auto'})};
 const chooseCategory=(id)=>{setCategory(id);Q('');T('catalogue');window.scrollTo({top:0,behavior:'auto'})};
 const tiles=[['checklist',t('prepare_documents'),t('see_what_is_ready_and_what_is_missing')],['farm',t('my_farm'),t('review_saved_schemes_and_checklist_progress')],['feedback',t('feedback'),d.toolsDesc]];
 return <div className="shell">
 <a className="skip" href="#main">{t('skip_to_main_content')}</a>
 <header className="top"><button className="brand" onClick={()=>go('home')} aria-label={t('brand_home')}><span className="brandmark"><Icon name="farm"/></span><span><span className="brandname">Shivaar <span className="text-base font-semibold" lang="mr">शिवार</span></span><span className="block text-xs muted">{t('brand_subtitle')}</span></span></button><div className="header-controls"><label className="flex flex-col gap-1 text-xs font-semibold muted"><span>{t('translate')}</span><select aria-label={t('choose_language')} value={locale} onChange={e=>changeLanguage(e.target.value)} className="rounded-xl border border-[#b8c9b5] bg-white text-[#173b2c] p-2 text-sm min-w-24 focus-visible:outline-2 focus-visible:outline-[#ba7b17]">{languages.map(l=><option key={l.id} value={l.id} lang={l.id}>{l.label}</option>)}</select></label><button className="primary account-nav" aria-current={tab==='account'?'page':undefined} onClick={()=>go('account')}>{auth.session?accountText.account:accountText.login}</button></div></header>
 <nav className="navstrip" aria-label={t('main_navigation')}>{tabs.map(([id,label])=><button key={id} aria-current={tab===id||(id==='catalogue'&&tab==='practice')?'page':undefined} onClick={()=>go(id)}>{label}</button>)}</nav>
 <main id="main">
 {tab!=='home'&&<div className="notice">{t('research_prototype_not_a_government_website_do_not_enter_personal_information')}</div>}
 {tab==='account'&&<Account locale={locale} auth={auth} onGuest={()=>go('home')} onSignedOut={()=>{S(false);C([false,false,false,false]);A('');R(false)}}/>}
 {tab==='home'&&<>
 <section className="hero"><div className="hero-copy"><span className="eyebrow hero-kicker">{d.heroTag}</span><h1>{d.heroTitle}</h1><p>{d.heroDesc}</p><div className="actions"><button className="cta" onClick={()=>go('catalogue')}>{d.browse} →</button><button className="hero-secondary" onClick={()=>go('farm')}>{d.farm}</button></div></div><div className="hero-art"><Landscape/></div></section>
 <form className="home-search" onSubmit={e=>{e.preventDefault();setCategory('all');T('catalogue');window.scrollTo({top:0,behavior:'auto'})}}><svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input type="search" aria-label={d.search} placeholder={d.search} value={q} onChange={e=>Q(e.target.value)}/><button className="primary" type="submit">{d.explore} →</button></form>
 <Mitra key={locale} locale={locale} choose={chooseCategory}/>
 <div className="section-head"><div><h2>{d.featured}</h2><p className="muted mt-1">{d.featuredDesc}</p></div><button className="text-link" onClick={()=>go('catalogue')}>{d.browse} →</button></div><CategoryGrid locale={locale} onChoose={chooseCategory}/>
 <div className="section-head"><div><h2>{d.tools}</h2><p className="muted mt-1">{d.toolsDesc}</p></div></div><div className="cards">{tiles.map(([id,label,desc])=><button key={id} className="tile" onClick={()=>go(id)}><span className="tile-icon"><Icon name={id}/></span><strong>{label}</strong><p>{desc}</p><span className="arrow" aria-hidden="true">→</span></button>)}</div>
 <section className="trust-strip"><span className="tile-icon"><Icon name="farm"/></span><div><h2>{d.trust}</h2><p>{d.trustDesc}</p></div><span className="pilot-label">{d.pilot}</span></section>
 </>}
 {tab==='catalogue'&&<Directory locale={locale} category={category} onChoose={chooseCategory} query={q} onQuery={Q} onPractice={()=>{Q('');go('practice')}}/>}
 {tab==='practice'&&<section className="view"><button className="text-link mb-4" onClick={()=>go('schemes')}>← {d.catalogue}</button><h1 className="view-title">{t('explore_agricultural_schemes')}</h1><p className="muted mb-4">{t('search_by_name_or_need_one_illustrative_listing_is_available_for_testing')}</p><input type="search" aria-label={t('search_schemes')} placeholder={t('e_g_tractor_equipment')} value={q} onChange={e=>Q(e.target.value)}/>
 <PracticeHeading locale={locale}/>
 {matches?<article className="scheme"><span className="status">{t('example_verification_pending')}</span><h2>{title}</h2><p className="muted">{t('an_example_of_how_to_explore_financial_support_for_farm_equipment')}</p><dl className="facts">{[[t('benefit'),t('not_verified')],[t('eligibility'),t('not_verified')],[t('deadline'),t('not_confirmed')],[t('official_reference'),'MahaDBT']].map(([k,v])=><div className="fact" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><div className="step"><strong>{t('next_step')}</strong><p>{t('check_eligibility_application_availability_and_any_prior_approval_requirement_on_the_official_portal_before_spending')}</p></div><div className="actions"><a className="primary rounded-xl px-4 py-3 no-underline font-semibold" href="https://mahadbt.maharashtra.gov.in/" target="_blank" rel="noopener noreferrer">{t('open_mahadbt')} ↗</a><button aria-pressed={saved} onClick={()=>S(!saved)}>{saved?t('saved'):t('save_scheme')}</button><button onClick={()=>go('checklist')}>{t('view_checklist')}</button></div></article>:<div className="panel mt-4"><p>{t('no_matching_scheme_try_another_search_term')}</p><button className="mt-3" onClick={()=>Q('')}>{t('clear_search')}</button></div>}</section>}
 {tab==='checklist'&&<section className="view panel"><h1 className="view-title">{t('document_preparation')}</h1><p className="muted">{t('this_is_an_illustrative_checklist_confirm_official_requirements_do_not_upload_documents_here')}</p><p className="font-semibold mt-5" aria-live="polite">{count}/4 {t('ready')}</p><div className="progress" role="progressbar" aria-label={t('preparation')} aria-valuenow={count} aria-valuemin={0} aria-valuemax={4}><span style={{width:count*25+'%'}}/></div>{docs.map((d,i)=><label className="checkline" key={i}><input type="checkbox" checked={checks[i]} onChange={e=>C(checks.map((v,j)=>i===j?e.target.checked:v))}/>{d}</label>)}<div className="actions no-print"><button className="primary" onClick={()=>window.print()}>{t('print_checklist')}</button><button onClick={()=>go('farm')}>{t('my_farm')}</button></div></section>}
 {tab==='farm'&&<section className="view"><h1 className="view-title">{t('my_farm')}</h1><p className="muted mb-4">{t('your_progress_is_session_only_no_account_or_database_is_connected')}</p><div className="panel"><h2 className="text-xl font-bold">{t('saved_schemes')}</h2><p className="mt-3">{saved?title:t('no_saved_schemes_yet')}</p><button className="mt-4" onClick={()=>go('schemes')}>{t('browse_schemes')}</button></div><div className="panel mt-4"><h2 className="text-xl font-bold">{t('document_readiness')}</h2><p className="mt-3">{count}/4 {t('ready')}</p><div className="progress"><span style={{width:count*25+'%'}}/></div><button onClick={()=>go('checklist')}>{t('open_checklist')}</button></div></section>}
 {tab==='feedback'&&<section className="view panel"><h1 className="view-title">{t('feedback_preview')}</h1><p className="muted">{t('this_question_is_for_testing_only_your_answer_will_not_be_submitted_or_stored')}</p><fieldset className="mt-5"><legend className="font-bold">{t('after_exploring_a_scheme_did_you_understand_the_next_step')}</legend>{[['yes',t('yes')],['some',t('partly')],['no',t('no')]].map(([v,l])=><label className="choice" key={v}><input type="radio" name="feedback" value={v} checked={answer===v} onChange={()=>{A(v);R(false)}}/>{l}</label>)}</fieldset><button disabled={!answer} onClick={()=>R(true)}>{t('review_answer')}</button>{review&&<p className="mt-4 muted" role="status">{t('answer_selected_nothing_has_been_sent')}</p>}</section>}
 </main><footer className="footer"><span>{t('shivaar_independent_research_project')}</span><span>v0.9 · myshivaar.com</span></footer></div>
}
