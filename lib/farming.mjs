import {questions,indexOfLocale} from './questions.mjs';

// Source review 2026-12-22. Only these fixed passages can become farming answers.
const sources = {
  "soil": "https://agritech.tnau.ac.in/agriculture/agri_soil_sampling.html",
  "seed": "https://agritech.tnau.ac.in/seed_certification/Seed_seedtesting.html",
  "drip": "https://www.fao.org/4/s8684e/s8684e07.htm",
  "mulch": "https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/mulching-for-soil-and-garden-health",
  "compost": "https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/composting-in-home-gardens",
  "onion": "https://apps.extension.umn.edu/garden/diagnose/plant/vegetable/onion/leaveswilt.html"
};
const entries={
 sample:['soil',
 'Take small samples in a zigzag across one similar part of the field. Avoid wet patches, bunds, manure heaps and irrigation channels. Remove roots and stones, mix the samples and label the bag. Keep different soil types separate.',
 'एकसारख्या जमिनीत नागमोडी मार्गाने अनेक ठिकाणची थोडी माती घ्या. ओलसर जागा, बांध, खताचे ढीग आणि पाट टाळा. मुळे व दगड काढून माती मिसळा आणि पिशवीवर ओळख लिहा. वेगवेगळ्या प्रकारची माती वेगळी ठेवा.',
 'एक जैसी जमीन में टेढ़े-मेढ़े रास्ते पर कई जगह से थोड़ी मिट्टी लें। गीली जगह, मेड़, खाद के ढेर और सिंचाई की नाली से दूर रहें। जड़ें और पत्थर हटाकर मिट्टी मिलाएँ और थैली पर पहचान लिखें। अलग प्रकार की मिट्टी अलग रखें।'],
 retain:['mulch',
 'Cover exposed soil with straw or dry leaves to slow evaporation. Leave a gap around plant stems and tree trunks. This cover also helps suppress weeds.',
 'बाष्पीभवन कमी करण्यासाठी उघड्या जमिनीवर पेंढा किंवा सुक्या पानांचे आच्छादन द्या. खोडाभोवती थोडी जागा मोकळी ठेवा. आच्छादनामुळे तणही कमी होते.',
 'पानी का वाष्पीकरण कम करने के लिए खुली मिट्टी को पुआल या सूखी पत्तियों से ढकें। तने के चारों ओर थोड़ी जगह खाली रखें। इससे खरपतवार भी कम होते हैं।'],
 onion:['onion',
 'Yellow leaves alone cannot identify the cause. If yellowing starts at the tips and leaves wilt, look for rotting roots or white growth at the bulb base. These can occur with Fusarium basal rot. Ask a local crop specialist to confirm before treating.',
 'फक्त पिवळ्या पानांवरून कारण ठरत नाही. शेंड्यापासून पाने पिवळी होऊन कोमेजत असतील तर मुळे कुजली आहेत का आणि कांद्याच्या तळाशी पांढरी वाढ आहे का ते पाहा. ही लक्षणे फ्युजेरियममुळे होणाऱ्या तळकुजीत दिसू शकतात. उपचारापूर्वी स्थानिक कृषी तज्ज्ञांकडून खात्री करा.',
 'सिर्फ पत्तियाँ पीली होने से कारण तय नहीं होता। अगर पत्तियाँ सिरे से पीली होकर मुरझाती हैं, तो जड़ों में सड़न और प्याज के आधार पर सफेद परत देखें। ये लक्षण फ्यूजेरियम से होने वाली सड़न में दिख सकते हैं। उपचार से पहले स्थानीय कृषि विशेषज्ञ से पुष्टि कराएँ।'],
 germ:['seed',
 'In a paper test, seeds are placed between moist sheets and rolled upright. Count normal seedlings separately from damaged or abnormal ones. The right temperature and counting day depend on the crop. See the crop table in the source.',
 'कागद चाचणीत बिया ओलसर कागदांच्या मध्ये ठेवून गुंडाळी उभी ठेवतात. निरोगी रोपे आणि विकृत किंवा खराब रोपे वेगळी मोजतात. तापमान व मोजणीचा दिवस पिकानुसार बदलतो. स्रोतामधील तक्ता पाहा.',
 'कागज की जाँच में बीज नम कागजों के बीच रखकर रोल को सीधा खड़ा करते हैं। सामान्य पौधों की गिनती खराब या असामान्य पौधों से अलग करें। तापमान और गिनती का दिन फसल पर निर्भर हैं। स्रोत की तालिका देखें।'],
 clog:['drip',
 'Fine particles, algae or mineral deposits can block the narrow passages in drippers. Check the water and filter for debris. Filters catch some particles but cannot remove every dissolved mineral.',
 'गाळ, शेवाळ किंवा खनिजांचे थर यामुळे ड्रीपरची बारीक छिद्रे बंद होऊ शकतात. पाणी आणि फिल्टरमध्ये गाळ तपासा. फिल्टर काही कण अडवतो, पण सर्व विरघळलेली खनिजे काढत नाही.',
 'गाद, काई या खनिज जमने से ड्रिप के बारीक रास्ते बंद हो सकते हैं। पानी और फिल्टर में गाद देखें। फिल्टर कुछ कण रोकता है, लेकिन सभी घुले खनिज नहीं निकालता।'],
 drip:['drip',
 'Small outlets on pipes release water slowly near each plant. Only part of the soil around the roots gets wet, so dry soil between rows can be normal.',
 'नळीवरील लहान ड्रीपरमधून प्रत्येक झाडाजवळ हळूहळू पाणी पडते. मुळांजवळील काही भागच ओला होतो. त्यामुळे दोन ओळींमधील जमीन कोरडी दिसू शकते.',
 'पाइप पर लगे छोटे ड्रिपर हर पौधे के पास धीरे-धीरे पानी छोड़ते हैं। जड़ों के पास की कुछ मिट्टी ही गीली होती है। इसलिए कतारों के बीच जमीन सूखी दिख सकती है।'],
 pile:['compost',
 'Keep the pile damp without soaking it. When the centre cools, turn the material to help decomposition and reduce odours.',
 'ढीग ओलसर ठेवा, पण पाणी साचू देऊ नका. मधला भाग थंड झाल्यावर ढीग उलटापालटा करा. त्यामुळे विघटनास मदत होते आणि दुर्गंधी कमी होते.',
 'ढेर को नम रखें, पानी जमा न होने दें। बीच का हिस्सा ठंडा होने पर सामग्री पलटें। इससे सड़ने की प्रक्रिया तेज होती है और दुर्गंध कम होती है।'],
 sand:['compost',
 'Mixing finished compost into light, sandy soil helps it hold water and nutrients.',
 'हलक्या, वालुकामय मातीत तयार कंपोस्ट मिसळल्याने पाणी व अन्नद्रव्ये धरून ठेवण्याची क्षमता वाढते.',
 'हल्की, रेतीली मिट्टी में तैयार कम्पोस्ट मिलाने से पानी और पोषक तत्व रोकने की क्षमता बढ़ती है।']
};

// Require topic and intent. Ambiguous questions fall back to the topic menu.
const rules={
 sample:[/soil|माती|मिट्टी|मृदा/,/sampl|collect|नमुन|नमून|परीक्षणासाठी/],
 retain:[/soil|mulch|जमिन|जमीन|माती|मिट्टी|आच्छादन|मल्च/,/moisture|water retention|retain water|mulch|ओलाव|नमी|आच्छादन|मल्च/],
 onion:[/onion|कांद|प्याज|प्याज़/,/yellow|पिवळ|पील/],
 germ:[/seed|बीज|बिया/,/germinat|sprout|उगव|अंकुर/],
 clog:[/drip|emitter|ठिबक|ड्रि|ड्री/,/clog|block|बंद|जाम|अडक/],
 drip:[/drip|ठिबक|ड्रिप/,/how.*work|what is|काम|म्हणजे|क्या है/],
 pile:[/compost|कंपोस्ट|कम्पोस्ट/,/pile|heap|turn|smell|ढीग|ढिग|ढेर|वास|बदबू/],
 sand:[/sand|वालुक|रेतील/,/compost|कंपोस्ट|कम्पोस्ट/]
};
export function lookup(message,locale){
 const q=message.normalize('NFC').toLowerCase();
 if(/dose|dosage|spray|pesticid|chemical|poison|treat|cure|how much|fertili[sz]er rate|मात्रा|दवा|औषध|उपचार|फवार|छिड़क|कीटनाश|कीटकनाश|किती|कितन|डोस|खुराक/.test(q))return {mode:'expert'};
 const ids=Object.keys(rules).filter(id=>rules[id].every(pattern=>pattern.test(q)));
 if(ids.length!==1)return null;
 return passage(ids[0],locale);
}
export function passage(id,locale){
 const i=indexOfLocale(locale),[key,...answers]=entries[id];
 const source=['soil','seed'].includes(key)?'TNAU':key==='drip'?'FAO':'University of Minnesota Extension';
 return {mode:'answer',id,question:questions[id][i],text:answers[i],url:sources[key],source};
}
