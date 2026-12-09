/**
 * Who the website belongs to. Anything in [square brackets] is a placeholder:
 * it is highlighted on the page and must be replaced before the site goes live.
 */
import type { Lang } from "@/apps/company/content/language";

/** The same in both languages. */
const shared = {
  name: "FalahCare",
  phone: "+8801625054331",
  email: "emonemrulhasan35@gmail.com",
  // Remove only after a qualified person has read Privacy and Terms.
  legalDraft: "[Draft: not yet reviewed by a qualified person]",
};

/** The company that builds and runs the technology behind the website. */
export const partner = {
  name: "AlgoTent",
  url: "https://algotent.com/",
  email: "emonemrulhasan35@gmail.com",
  phone: "+8801625054331",
  address: {
    en: "Mirpur - 12, Dhaka, Bangladesh",
    bn: "মিরপুর - ১২, ঢাকা, বাংলাদেশ",
  },
};

/** Written once for each language. */
const english = {
  address: "Mirpur - 12, Dhaka, Bangladesh",
  hours: "9:00 AM to 9:00 PM",
  about:
    "FalahCare is a consultation system for doctors in Bangladesh. It keeps chamber schedules, appointments, patient records and prescriptions in one place, and lets a doctor consult patients online by audio or video call.",
  howToBook:
    "Call or email us with your name, your mobile number and the doctor you want to see. We, or the doctor's assistant, will book it and tell you the date, time and serial number. Our details are on the Contact page.",
  whatToBring:
    "Your mobile number, earlier prescriptions and test reports, and a list of the medicines you take now.",
  mission:
    "To take the paperwork out of a doctor's day, so more of it goes to patients.",
  people:
    "FalahCare's software is designed, built and looked after by AlgoTent, a software company in Dhaka.",
  pricing:
    "The price depends on how many doctors and chambers use the system and what help you need. Ask for a demo and we will give you a clear quote.",
  retention: "[How long records are kept]",
  dataLocation: "[Where the information is stored, and by which provider]",
  endingTerms:
    "[How either side can end the service, and what happens to records]",
  law: "[Which country's law applies]",
  legalDate: "[Date these texts take effect]",
};

const bangla: typeof english = {
  address: "মিরপুর - ১২, ঢাকা, বাংলাদেশ",
  hours: "সকাল ৯:০০ থেকে রাত ৯:০০টা",
  about:
    "ফালাহকেয়ার বাংলাদেশের ডাক্তারদের জন্য একটি কনসালটেশন সিস্টেম। চেম্বারের সময়সূচি, অ্যাপয়েন্টমেন্ট, রোগীর তথ্য ও প্রেসক্রিপশন এক জায়গায় রাখে, আর ডাক্তার অডিও বা ভিডিও কলে অনলাইনে রোগীকে পরামর্শ দিতে পারেন।",
  howToBook:
    "আপনার নাম, মোবাইল নম্বর এবং যে ডাক্তারকে দেখাতে চান তাঁর নাম জানিয়ে আমাদের ফোন করুন বা ইমেইল করুন। আমরা বা ডাক্তারের সহকারী বুক করে তারিখ, সময় ও সিরিয়াল নম্বর জানিয়ে দেবেন। আমাদের যোগাযোগের তথ্য যোগাযোগ পাতায় আছে।",
  whatToBring:
    "আপনার মোবাইল নম্বর, আগের প্রেসক্রিপশন ও পরীক্ষার রিপোর্ট, এবং এখন যেসব ওষুধ খাচ্ছেন তার তালিকা।",
  mission:
    "ডাক্তারের দিন থেকে কাগজের ঝামেলা সরিয়ে দেওয়া, যাতে বেশি সময় রোগীদের জন্য থাকে।",
  people:
    "ফালাহকেয়ারের সফটওয়্যার ঢাকার সফটওয়্যার প্রতিষ্ঠান AlgoTent নকশা, তৈরি ও রক্ষণাবেক্ষণ করে।",
  pricing:
    "কতজন ডাক্তার ও কয়টি চেম্বার সিস্টেম ব্যবহার করবে এবং কী সহায়তা লাগবে, তার উপর মূল্য নির্ভর করে। ডেমো চান, আমরা পরিষ্কারভাবে মূল্য জানিয়ে দেব।",
  retention: "[How long records are kept, in Bangla]",
  dataLocation: "[Where the information is stored, in Bangla]",
  endingTerms: "[How the service can be ended, in Bangla]",
  law: "[Which country's law applies, in Bangla]",
  legalDate: "[Date these texts take effect, in Bangla]",
};

export type CompanyText = keyof typeof english;

export const getCompany = (lang: Lang) => ({
  ...shared,
  ...(lang === "bn" ? bangla : english),
});

export const isPlaceholder = (value: string) => value.startsWith("[");
