import i18next from 'i18next';

const resources = {
  en: { translation: {
    nav: { home: 'Home', hospitals: 'Hospitals', doctors: 'Doctors', medicines: 'Medicines', diseases: 'Diseases', calculators: 'Calculators', emergency: 'Emergency', pricing: 'Pricing', help: 'Help' },
    login: 'Login', myPortal: 'My portal', signOut: 'Sign out', tagline: 'Linking Jeevan with Swasthya',
    hero: { title: 'Your health, linked and simplified', sub: 'Book doctors, scan prescriptions, keep every report in one place and reach help fast in an emergency. Built for patients, doctors, receptionists and hospitals across India.', book: 'Book appointment', find: 'Find nearby hospital' },
    greet: { morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening' },
    portal: { patient: 'Dashboard', appointments: 'Appointments', scan: 'Prescriptions', records: 'Medical Records', vaccines: 'Vaccinations', find: 'Hospitals', notifications: 'Notifications', account: 'Profile & Settings', consent: 'Consent Center', export: 'Data & Account', doctor: "Today's Queue", patients: 'Patients', reception: 'Live Queue', register: 'Register Patient', admin: 'Overview', users: 'Users & Roles', audit: 'Audit Logs', 'emergency-profile': 'Emergency Profile' },
    emergencyCall: 'In an emergency, call 108', sample: 'Sample data for demonstration.'
  } },
  hi: { translation: {
    nav: { home: 'होम', hospitals: 'अस्पताल', doctors: 'डॉक्टर', medicines: 'दवाइयाँ', diseases: 'रोग', calculators: 'कैलकुलेटर', emergency: 'आपातकाल', pricing: 'मूल्य', help: 'सहायता' },
    login: 'लॉगिन', myPortal: 'मेरा पोर्टल', signOut: 'साइन आउट', tagline: 'जीवन को स्वास्थ्य से जोड़ना',
    hero: { title: 'आपका स्वास्थ्य, जुड़ा हुआ और आसान', sub: 'डॉक्टर बुक करें, पर्चे स्कैन करें, हर रिपोर्ट एक जगह रखें और आपात स्थिति में तुरंत मदद पाएँ।', book: 'अपॉइंटमेंट बुक करें', find: 'नज़दीकी अस्पताल खोजें' },
    greet: { morning: 'सुप्रभात', afternoon: 'नमस्कार', evening: 'शुभ संध्या' },
    portal: { patient: 'डैशबोर्ड', appointments: 'अपॉइंटमेंट', scan: 'पर्चे', records: 'मेडिकल रिकॉर्ड', vaccines: 'टीकाकरण', find: 'अस्पताल', notifications: 'सूचनाएँ', account: 'प्रोफ़ाइल और सेटिंग्स', consent: 'सहमति केंद्र', export: 'डेटा और खाता', doctor: 'आज की कतार', patients: 'मरीज़', reception: 'लाइव कतार', register: 'मरीज़ पंजीकरण', admin: 'अवलोकन', users: 'उपयोगकर्ता और भूमिकाएँ', audit: 'ऑडिट लॉग', 'emergency-profile': 'आपातकालीन प्रोफ़ाइल' },
    emergencyCall: 'आपात स्थिति में 108 पर कॉल करें', sample: 'प्रदर्शन के लिए नमूना डेटा।'
  } },
  mr: { translation: {
    nav: { home: 'मुख्यपृष्ठ', hospitals: 'रुग्णालये', doctors: 'डॉक्टर', medicines: 'औषधे', diseases: 'आजार', calculators: 'कॅल्क्युलेटर', emergency: 'आपत्कालीन', pricing: 'किंमत', help: 'मदत' },
    login: 'लॉगिन', myPortal: 'माझे पोर्टल', signOut: 'साइन आउट', tagline: 'जीवनाला स्वास्थ्याशी जोडणे',
    hero: { title: 'तुमचे आरोग्य, जोडलेले आणि सोपे', sub: 'डॉक्टरांची वेळ घ्या, प्रिस्क्रिप्शन स्कॅन करा, सर्व अहवाल एकाच ठिकाणी ठेवा आणि आपत्कालीन स्थितीत लगेच मदत मिळवा.', book: 'अपॉइंटमेंट बुक करा', find: 'जवळचे रुग्णालय शोधा' },
    greet: { morning: 'सुप्रभात', afternoon: 'नमस्कार', evening: 'शुभ संध्याकाळ' },
    portal: { patient: 'डॅशबोर्ड', appointments: 'अपॉइंटमेंट', scan: 'प्रिस्क्रिप्शन', records: 'वैद्यकीय नोंदी', vaccines: 'लसीकरण', find: 'रुग्णालये', notifications: 'सूचना', account: 'प्रोफाइल आणि सेटिंग्ज', consent: 'संमती केंद्र', export: 'डेटा आणि खाते', doctor: 'आजची रांग', patients: 'रुग्ण', reception: 'थेट रांग', register: 'रुग्ण नोंदणी', admin: 'आढावा', users: 'वापरकर्ते आणि भूमिका', audit: 'ऑडिट लॉग', 'emergency-profile': 'आपत्कालीन प्रोफाइल' },
    emergencyCall: 'आपत्कालीन स्थितीत 108 वर कॉल करा', sample: 'प्रात्यक्षिकासाठी नमुना डेटा.'
  } }
};

let saved = 'en';
try { saved = localStorage.getItem('jl-lang') || 'en'; } catch {}

i18next.init({ lng: saved, fallbackLng: 'en', resources, interpolation: { escapeValue: false } });

export const t = (k) => i18next.t(k);
export const lang = () => i18next.language;
export function setLang(l) {
  i18next.changeLanguage(l);
  document.documentElement.lang = l;
  try { localStorage.setItem('jl-lang', l); } catch {}
}
document.documentElement.lang = saved;
