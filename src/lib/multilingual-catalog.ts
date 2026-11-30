import type { IndicLanguageId } from "./types";

export interface MultiLangForm {
  text: string;
  roman: string;
}

export interface PhraseConcept {
  id: string;
  category: string;
  patterns: RegExp[];
  en: string;
  tipToEn: string;
  tipToIndic: string;
  hi: MultiLangForm;
  bn: MultiLangForm;
  mr: MultiLangForm;
  te: MultiLangForm;
  ta: MultiLangForm;
}

/**
 * Single source of truth for bilingual phrase matching, translation,
 * Roman pronunciation guides, and drills across India's Top 5 languages + English.
 */
export const PHRASE_CONCEPTS: PhraseConcept[] = [
  {
    id: "callback-5min",
    category: "Workplace",
    patterns: [
      /call\s*back|call\s+you\s+back|5\s*min|five\s*min|waapas.*call|wapas.*call/i,
      /वापस.*कॉल|कॉल.*करता|कॉल.*करती|कॉल.*करूँ|मिनट.*कॉल/i,
      /ফিরে\s*কল|কল\s*করছি|মিনিটে.*কল/i,
      /परत\s*कॉल|मिनिटांत.*कॉल/i,
      /తిరిగి\s*కాల్|నిమిషాల్లో.*కాల్/i,
      /திரும்ப\s*அழை|நிமிடங்களில்.*கால்/i,
    ],
    en: "I will call you back in 5 minutes.",
    tipToEn: "Use 'call you back in 5 minutes'—clean, polite, and natural for work calls.",
    tipToIndic: "Saying the time window first makes phone callbacks clear and polite.",
    hi: {
      text: "मैं आपको 5 मिनट में वापस कॉल करता हूँ।",
      roman: "Main aapko 5 minute mein waapas call karta hoon.",
    },
    bn: {
      text: "আমি আপনাকে ৫ মিনিটের মধ্যে ফিরে কল করছি।",
      roman: "Ami apnake 5 minute-er moddhe phire call korchi.",
    },
    mr: {
      text: "मी तुम्हाला ५ मिनिटांत परत कॉल करतो.",
      roman: "Mi tumhala 5 minitant parat call karto.",
    },
    te: {
      text: "నేను మీకు 5 నిమిషాల్లో తిరిగి కాల్ చేస్తాను.",
      roman: "Nenu meeku 5 nimishallo tirigi call chestanu.",
    },
    ta: {
      text: "நான் உங்களுக்கு 5 நிமிடங்களில் திரும்ப அழைக்கிறேன்.",
      roman: "Naan ungalukku 5 nimidangalil thirumba azhaikkiren.",
    },
  },
  {
    id: "leave-request",
    category: "Workplace",
    patterns: [
      /\bleave\b|chhutti|chutti|urgent\s*(kaam|matter|work)|off\s*tomorrow/i,
      /छुट्टी|जरूरी\s*काम|ज़रूरी\s*काम|अर्जेंट/i,
      /ছুটি|জরুরি\s*কাজ/i,
      /रजा|तातडीचे\s*काम/i,
      /సెలవు|అత్యవసర\s*పని/i,
      /விடுமுறை|அவசர\s*வேலை/i,
    ],
    en: "Could I please take leave tomorrow for an urgent matter?",
    tipToEn: "Starting with 'Could I please...' keeps leave requests warm and professional.",
    tipToIndic: "Polite question framing shows respect to managers.",
    hi: {
      text: "क्या मुझे कल एक ज़रूरी काम के लिए छुट्टी मिल सकती है?",
      roman: "Kya mujhe kal ek zaroori kaam ke liye chhutti mil sakti hai?",
    },
    bn: {
      text: "একটি জরুরি কাজের জন্য কি আমি আগামীকাল ছুটি নিতে পারি?",
      roman: "Ekti joruri kajer jonno ki ami agamikal chhuti nite pari?",
    },
    mr: {
      text: "एका तातडीच्या कामासाठी मला उद्या रजा मिळू शकेल का?",
      roman: "Eka tatadichya kamasathi mala udya raja milu shakel ka?",
    },
    te: {
      text: "ఒక అత్యవసర పని కోసం నేను రేపు సెలవు తీసుకోవచ్చా?",
      roman: "Oka atyavasara pani kosam nenu repu selavu teesukovachha?",
    },
    ta: {
      text: "ஒரு அவசர வேலைக்காக நாளை நான் விடுமுறை எடுக்கலாமா?",
      roman: "Oru avasara velaikkaga naalai naan vidumurai edukkalama?",
    },
  },
  {
    id: "delivery-gate",
    category: "Daily Calls",
    patterns: [
      /\bgate\b|delivery|parcel|bell\s*baja|guard|main\s*gate/i,
      /गेट|पार्सल|डिलीवरी|खड़ा\s*हूँ/i,
      /গেট|পার্সেল|ডেলিভারি/i,
      /गेटजवळ|पार्सल|उभा\s*आहे/i,
      /గేటు|పార్సెల్|డెలివరీ/i,
      /கேட்|பார்சல்|டெலிவரி/i,
    ],
    en: "I am standing near the main gate with your parcel, please come out or call.",
    tipToEn: "State where you are first ('near the main gate'), then what you need.",
    tipToIndic: "Giving clear landmarks helps delivery partners find you quickly.",
    hi: {
      text: "मैं मेन गेट के पास खड़ा हूँ, कृपया पहुँचकर कॉल कर लीजिए।",
      roman: "Main main gate ke paas khada hoon, kripya pahunchkar call kar lijiye.",
    },
    bn: {
      text: "আমি মেইন গেটের কাছে দাঁড়িয়ে আছি, দয়া করে এলে কল করবেন।",
      roman: "Ami main gate-er kachhe dariye achhi, doya kore ele call korben.",
    },
    mr: {
      text: "मी मुख्य गेटजवळ उभा आहे, कृपया आल्यावर कॉल करा.",
      roman: "Mi mukhya gatejaval ubha ahe, krupaya alyavar call kara.",
    },
    te: {
      text: "నేను మెయిన్ గేట్ దగ్గర ఉన్నాను, దయచేసి వచ్చాక కాల్ చేయండి.",
      roman: "Nenu main gate daggara unnanu, dayachesi vachaka call cheyandi.",
    },
    ta: {
      text: "நான் மெயின் கேட் அருகில் நிற்கிறேன், வந்ததும் அழைக்கவும்.",
      roman: "Naan main gate arugil nirkiren, vandhadhum azhaikkavum.",
    },
  },
  {
    id: "traffic-late",
    category: "Commute",
    patterns: [
      /traffic|late|10\s*min|on\s*the\s*way|raste\s*mein|pahunchunga|aadha\s*ghanta/i,
      /ट्रैफिक|रास्ते\s*में|देर|पहुँच/i,
      /ট্রাফিক|রাস্তায়|দেরি|পৌঁছাব/i,
      /ट्रॅफिक|रस्त्यात|उशीर/i,
      /ట్రాఫిక్|దారిలో|ఆలస్యం/i,
      /டிராபிக்|வழியில்|தாமதம்/i,
    ],
    en: "I am stuck in traffic, so I will reach in ten minutes.",
    tipToEn: "'Stuck in traffic, so I'll reach in...' gives an instant clear ETA.",
    tipToIndic: "Sharing an estimated time keeps everyone calm when delayed.",
    hi: {
      text: "मैं ट्रैफिक में फँसा हूँ, दस मिनट में पहुँच जाऊँगा।",
      roman: "Main traffic mein phansa hoon, das minute mein pahunch jaunga.",
    },
    bn: {
      text: "আমি ট্রাফিকে আটকে আছি, দশ মিনিটের মধ্যে পৌঁছে যাব।",
      roman: "Ami traffic-e atke achhi, dosh minute-er moddhe pouchhe jabo.",
    },
    mr: {
      text: "मी ट्रॅफिकमध्ये अडकलो आहे, दहा मिनिटांत पोहोचेन.",
      roman: "Mi traffic-madhye adaklo ahe, daha minitant pohochen.",
    },
    te: {
      text: "నేను ట్రాఫిక్‌లో చిక్కుకున్నాను, పది నిమిషాల్లో చేరుకుంటాను.",
      roman: "Nenu traffic-lo chikkukunnanu, padi nimishallo cherukuntanu.",
    },
    ta: {
      text: "நான் டிராபிக்கில் சிக்கியிருக்கிறேன், பத்து நிமிடங்களில் வந்துவிடுவேன்.",
      roman: "Naan traffic-il sikkiyirukkiren, patthu nimidangalil vandhuviduven.",
    },
  },
  {
    id: "speak-slowly",
    category: "Everyday",
    patterns: [
      /slowly|dheere|dhire|explain.*once\s*more|voice\s*breaking|samjha/i,
      /धीरे|समझा|दोबारा|आवाज़\s*कट/i,
      /ধীরে|আস্তে|আবার\s*বলুন/i,
      /हळू|पुन्हा\s*सांगा|सावकाश/i,
      /నెమ్మదిగా|మళ్లీ\s*చెప్పండి/i,
      /மெதுவாக|மீண்டும்\s*சொல்லுங்கள்/i,
    ],
    en: "Could you please speak a little slowly and repeat that?",
    tipToEn: "Using 'Could you please' makes asking someone to slow down super courteous.",
    tipToIndic: "Asking people to slow down builds confidence in every conversation.",
    hi: {
      text: "क्या आप कृपया थोड़ा धीरे बोल सकते हैं और दोहरा सकते हैं?",
      roman: "Kya aap kripya thoda dheere bol sakte hain aur dohara sakte hain?",
    },
    bn: {
      text: "দয়া করে একটু ধীরে বলবেন কি?",
      roman: "Doya kore ektu dhire bolben ki?",
    },
    mr: {
      text: "कृपया थोडे सावकाश बोलाल का आणि पुन्हा सांगाल का?",
      roman: "Krupaya thode savakash bolal ka ani punha sangal ka?",
    },
    te: {
      text: "దయచేసి కొంచెం నెమ్మదిగా మాట్లాడగలరా?",
      roman: "Dayachesi konchem nemmadiga matladagalara?",
    },
    ta: {
      text: "தயவுசெய்து கொஞ்சம் மெதுவாகப் பேச முடியுமா?",
      roman: "Thayavuseithu konjam medhuvaaga pesa mudiyuma?",
    },
  },
  {
    id: "ask-price",
    category: "Market",
    patterns: [
      /how\s*much|cost|kitne\s*ka|kitna|bhaav|thoda\s*kam|discount/i,
      /कितने\s*का|दाम|भाव|कम\s*होगा/i,
      /দাম\s*কত|কত\s*টাকা/i,
      /कितीला|किंमत\s*किती/i,
      /ఎంత|ధర\s*ఎంత/i,
      /எவ்வளவு|விலை\s*என்ன/i,
    ],
    en: "How much does this cost? Could you lower the price slightly?",
    tipToEn: "Smiling and adding 'Could you...' works wonderfully in any shop or market.",
    tipToIndic: "This polite phrase works smoothly across local shops and stalls.",
    hi: {
      text: "भैया यह कितने का है? क्या थोड़ा कम हो सकता है?",
      roman: "Bhaiya yeh kitne ka hai? Kya thoda kam ho sakta hai?",
    },
    bn: {
      text: "দাদা এটার দাম কত? একটু কমানো যাবে কি?",
      roman: "Dada etar dam koto? Ektu komano jabe ki?",
    },
    mr: {
      text: "दादा हे कितीला दिले? थोडे कमी होईल का?",
      roman: "Dada he kitila dile? Thode kami hoil ka?",
    },
    te: {
      text: "అన్నా దీని ధర ఎంత? కొంచెం తగ్గించగలరా?",
      roman: "Anna deeni dhara entha? Konchem tagginchagalara?",
    },
    ta: {
      text: "அண்ணா இதன் விலை என்ன? கொஞ்சம் குறைக்க முடியுமா?",
      roman: "Anna idhan vilai enna? Konjam kuraikka mudiyuma?",
    },
  },
  {
    id: "cafe-chai-order",
    category: "Café & Food",
    patterns: [
      /coffee|chai|tea|sugar|cheeni|adrak|ginger|water|paani/i,
      /चाय|कॉफ़ी|चीनी|अदरक|पानी/i,
      /চা|কফি|চিনি|জল/i,
      /चहा|कॉफी|साखर|पाणी/i,
      /టీ|కాఫీ|చక్కెర|నీళ్లు/i,
      /டீ|காபி|சர்க்கரை|தண்ணீர்/i,
    ],
    en: "Could I get one hot ginger tea with less sugar, please?",
    tipToEn: "'Could I get one...' sounds warm and natural at any café counter.",
    tipToIndic: "Great everyday ordering phrase with custom sugar preference.",
    hi: {
      text: "भैया, एक अदरक वाली चाय कम चीनी के साथ देना।",
      roman: "Bhaiya, ek adrak wali chai kam cheeni ke saath dena.",
    },
    bn: {
      text: "দাদা, কম চিনি দিয়ে এক কাপ আদা চা দেবেন।",
      roman: "Dada, kom chini diye ek cup ada cha deben.",
    },
    mr: {
      text: "दादा, कमी साखरेचा एक आल्याचा चहा द्या.",
      roman: "Dada, kami sakharecha ek alyacha chaha dya.",
    },
    te: {
      text: "అన్నా, తక్కువ చక్కెరతో ఒక అల్లం టీ ఇవ్వండి.",
      roman: "Anna, takkuva chakkerato oka allam tea ivvandi.",
    },
    ta: {
      text: "அண்ணா, சர்க்கரை குறைவாக ஒரு இஞ்சி டீ கொடுங்கள்.",
      roman: "Anna, sarkkarai kuraivaaga oru inji tea kodungal.",
    },
  },
  {
    id: "doctor-clinic",
    category: "Clinic",
    patterns: [
      /fever|bukhar|doctor|dawai|medicine|tablet|sick|tabiyat/i,
      /बुखार|दवाई|डॉक्टर|तबीयत/i,
      /জ্বর|ওষুধ|ডাক্তার/i,
      /ताप|औषध|डॉक्टर/i,
      /జ్వరం|మందు|డాక్టర్/i,
      /காய்ச்சல்|மருந்து|டாக்டர்/i,
    ],
    en: "I have had a mild fever since last night; do I take this after food?",
    tipToEn: "'I have had a mild fever since...' clearly communicates duration to a doctor.",
    tipToIndic: "Always confirm medicine timing clearly at clinics and pharmacies.",
    hi: {
      text: "कल रात से हल्का बुखार है, क्या यह दवाई खाने के बाद लेनी है?",
      roman: "Kal raat se halka bukhar hai, kya yeh dawai khane ke baad leni hai?",
    },
    bn: {
      text: "গত রাত থেকে হালকা জ্বর আছে, এই ওষুধ কি খাওয়ার পর খেতে হবে?",
      roman: "Goto raat theke halka jor achhe, ei oshudh ki khawar por khete hobe?",
    },
    mr: {
      text: "काल रात्रीपासून हलका ताप आहे, हे औषध जेवणानंतर घ्यायचे का?",
      roman: "Kal ratripasun halka taap ahe, he aushadh jevananantar ghyayche ka?",
    },
    te: {
      text: "నిన్న రాత్రి నుండి కొంచెం జ్వరంగా ఉంది, ఈ మందు భోజనం తర్వాత వేసుకోవాలా?",
      roman: "Ninna ratri nundi konchem jwaranga undi, ee mandu bhojanam tarvata vesukovala?",
    },
    ta: {
      text: "நேற்று இரவிலிருந்து லேசான காய்ச்சல் உள்ளது, இந்த மருந்தை சாப்பிட்ட பிறகு போடலாமா?",
      roman: "Netru iravilirundhu lesana kaichal ulladhu, indha marundhai saappitta piragu podalama?",
    },
  },
  {
    id: "tech-interview",
    category: "Career",
    patterns: [
      /interview|project|final\s*year|hackathon|architecture|fallback|offline/i,
      /प्रोजेक्ट|इंटरव्यू|ऑफलाइन/i,
      /প্রজেক্ট|ইন্টারভিউ/i,
      /प्रोजेक्ट|मुलाखत/i,
      /ప్రాజెక్ట్|ఇంటర్వ్యూ/i,
      /ப்ராஜெக்ட்|இன்டர்வியூ/i,
    ],
    en: "I built a voice-first language app with an offline fallback for reliability.",
    tipToEn: "Lead with what you built and the real impact ('for reliability').",
    tipToIndic: "Simple, active sentences shine in interviews and mentor chats.",
    hi: {
      text: "मैंने एक आवाज़ आधारित भाषा ऐप बनाया है जो बिना इंटरनेट भी चलता है।",
      roman: "Maine ek awaaz aadharit bhasha app banaya hai jo bina internet bhi chalta hai.",
    },
    bn: {
      text: "আমি একটি ভয়েস ভাষা অ্যাপ তৈরি করেছি যা অফলাইনেও কাজ করে।",
      roman: "Ami ekti voice bhasha app toiri korechhi ja offline-eo kaj kore.",
    },
    mr: {
      text: "मी एक व्हॉइस भाषा ॲप बनवले आहे जे ऑफलाइनसुद्धा चालते.",
      roman: "Mi ek voice bhasha app banavle ahe je offline-suddha chalte.",
    },
    te: {
      text: "నేను ఆఫ్‌లైన్‌లో కూడా పనిచేసే వాయిస్ భాషా యాప్ తయారు చేశాను.",
      roman: "Nenu offline-lo kuda panichese voice bhasha app tayaru chesanu.",
    },
    ta: {
      text: "ஆஃப்லைனிலும் வேலை செய்யும் குரல் மொழி செயலியை நான் உருவாக்கினேன்.",
      roman: "Offline-ilum velai seyyum kural mozhi seyaliyai naan uruvaakkinen.",
    },
  },
  {
    id: "thank-you",
    category: "Polite",
    patterns: [
      /thank|dhanyavaad|dhanyawad|shukriya|dhonnobad|nandri|dhanyavadalu/i,
      /धन्यवाद|शुक्रिया/i,
      /ধন্যবাদ/i,
      /धन्यवाद|आभारी/i,
      /ధన్యవాదాలు/i,
      /நன்றி/i,
    ],
    en: "Thank you so much—I really appreciate your help!",
    tipToEn: "Adding 'I really appreciate your help' makes simple thanks feel warm.",
    tipToIndic: "Gratitude opens every door warmly.",
    hi: {
      text: "आपकी मदद के लिए बहुत-बहुत धन्यवाद!",
      roman: "Aapki madad ke liye bahut-bahut dhanyavaad!",
    },
    bn: {
      text: "আপনার সাহায্যের জন্য অনেক ধন্যবাদ!",
      roman: "Apnar sahajjer jonno onek dhonnobad!",
    },
    mr: {
      text: "तुमच्या मदतीबद्दल खूप खूप धन्यवाद!",
      roman: "Tumchya madatibaddal khup khup dhanyavaad!",
    },
    te: {
      text: "మీ సహాయానికి చాలా ధన్యవాదాలు!",
      roman: "Mee sahayaniki chala dhanyavadalu!",
    },
    ta: {
      text: "உங்கள் உதவிக்கு மிக்க நன்றி!",
      roman: "Ungal udhavikku mikka nandri!",
    },
  },
  {
    id: "metro-direction",
    category: "Travel",
    patterns: [
      /metro|station|kahan|where\s*is|direction|road/i,
      /मेट्रो|स्टेशन|कहाँ\s*है/i,
      /মেট্রো|স্টেশন|কোথায়/i,
      /मेट्रो|स्टेशन|कुठे\s*आहे/i,
      /మెట్రో|స్టేషన్|ఎక్కడ/i,
      /மெட்ரோ|ஸ்டேஷன்|எங்கே/i,
    ],
    en: "Excuse me, could you tell me where the metro station is?",
    tipToEn: "Always open direction questions with 'Excuse me' to sound polite.",
    tipToIndic: "Saying 'Excuse me' first catches attention kindly.",
    hi: {
      text: "माफ़ कीजिए, क्या आप बता सकते हैं मेट्रो स्टेशन कहाँ है?",
      roman: "Maaf kijiye, kya aap bata sakte hain metro station kahan hai?",
    },
    bn: {
      text: "মাফ করবেন, মেট্রো স্টেশন কোথায় একটু বলবেন?",
      roman: "Maf korben, metro station kothay ektu bolben?",
    },
    mr: {
      text: "माफ करा, मेट्रो स्टेशन कुठे आहे ते सांगाल का?",
      roman: "Maaf kara, metro station kuthe ahe te sangal ka?",
    },
    te: {
      text: "క్షమించండి, మెట్రో స్టేషన్ ఎక్కడ ఉందో చెబుతారా?",
      roman: "Kshaminchandi, metro station ekkada undo chebutara?",
    },
    ta: {
      text: "மன்னிக்கவும், மெட்ரோ ஸ்டேஷன் எங்கே இருக்கிறது என்று சொல்ல முடியுமா?",
      roman: "Mannikkavum, metro station enge irukkiradhu endru solla mudiyuma?",
    },
  },
  {
    id: "warm-greeting",
    category: "Greeting",
    patterns: [
      /namaste|nomoshkar|namaskar|namaskaram|vanakkam|how\s*are\s*you|kaise\s*hain|good\s*morning/i,
      /नमस्ते|कैसे\s*हैं|मेरा\s*नाम/i,
      /নমস্কার|কেমন\s*আছেন|আমার\s*নাম/i,
      /नमस्कार|कसे\s*आहात|माझे\s*नाव/i,
      /నమస్కారం|ఎలా\s*ఉన్నారు|నా\s*పేరు/i,
      /வணக்கம்|எப்படி\s*இருக்கிறீர்கள்|என்\s*பெயர்/i,
    ],
    en: "Hello! Nice to meet you—how are you doing today?",
    tipToEn: "Smile as you speak—warmth comes through in your tone!",
    tipToIndic: "Traditional greetings immediately build friendly rapport.",
    hi: {
      text: "नमस्ते! आपसे मिलकर बहुत खुशी हुई, आप कैसे हैं?",
      roman: "Namaste! Aapse milkar bahut khushi hui, aap kaise hain?",
    },
    bn: {
      text: "নমস্কার! আপনার সাথে দেখা হয়ে খুব ভালো লাগল, কেমন আছেন?",
      roman: "Nomoshkar! Apnar sathe dekha hoye khub bhalo laglo, kemon achhen?",
    },
    mr: {
      text: "नमस्कार! तुम्हाला भेटून खूप आनंद झाला, कसे आहात?",
      roman: "Namaskar! Tumhala bhetun khup anand jhala, kase ahat?",
    },
    te: {
      text: "నమస్కారం! మిమ్మల్ని కలవడం చాలా సంతోషంగా ఉంది, ఎలా ఉన్నారు?",
      roman: "Namaskaram! Mimmalni kalavadam chala santhoshanga undi, ela unnaru?",
    },
    ta: {
      text: "வணக்கம்! உங்களைச் சந்தித்ததில் மிக்க மகிழ்ச்சி, எப்படி இருக்கிறீர்கள்?",
      roman: "Vanakkam! Ungalai sandhithadhil mikka magizhchi, eppadi irukkireergal?",
    },
  },
  {
    id: "kids-mango-story",
    category: "Story",
    patterns: [
      /mango|aam|aamr|river|nadi|tree|ped|favorite|fruit|colour|color|cricket|rocket|play|khel/i,
      /आम|पेड़|नदी|खेल/i,
      /আম|গাছ|নদী|খেলা/i,
      /आंबा|झाड|नदी|खेळ/i,
      /మామిడి|చెట్టు|నది|ఆట/i,
      /மாம்பழம்|மரம்|ஆறு|விளையாட்டு/i,
    ],
    en: "My favorite fruit is sweet golden mango—let's go play near the river!",
    tipToEn: "Speak clearly and celebrate every new English word you try!",
    tipToIndic: "Short playful sentences make learning effortless.",
    hi: {
      text: "मेरा पसंदीदा फल मीठा आम है—चलो नदी के पास खेलते हैं!",
      roman: "Mera pasandeeda phal meetha aam hai—chalo nadi ke paas khelte hain!",
    },
    bn: {
      text: "আমার প্রিয় ফল মিষ্টি আম—চলো নদীর ধারে খেলি!",
      roman: "Amar priyo phol mishti aam—cholo nodir dhare kheli!",
    },
    mr: {
      text: "माझे आवडते फळ गोड आंबा आहे—चला नदीकाठी खेळूया!",
      roman: "Majhe awadte phal god amba ahe—chala nadikathi kheluya!",
    },
    te: {
      text: "నాకు ఇష్టమైన పండు తీపి మామిడి—రండి నది దగ్గర ఆడుకుందాం!",
      roman: "Naaku ishtamaina pandu teepi mamidi—randi nadi daggara adukundam!",
    },
    ta: {
      text: "எனக்குப் பிடித்த பழம் இனிப்பு மாம்பழம்—வாருங்கள் ஆற்றங்கரையில் விளையாடலாம்!",
      roman: "Enakku piditha pazham inippu maambazham—vaarungal aatrangaraiyil vilaiyaadalaam!",
    },
  },
];

export function getConceptForm(
  concept: PhraseConcept,
  indicLang: IndicLanguageId
): MultiLangForm {
  return concept[indicLang] ?? concept.hi;
}

