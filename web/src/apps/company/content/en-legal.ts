/**
 * Privacy and Terms in English. A DRAFT written from what the system stores and
 * does; it is not legal advice. Update it whenever that changes, and have it
 * reviewed before the site goes live. Values in [brackets] come from the company.
 */
import type { CompanyText } from "@/apps/company/content/company";

export interface LegalSection {
  title: string;
  paragraphs?: string[];
  points?: string[];
  /** A company value still to be given, shown after the text. */
  value?: CompanyText;
}

export const privacy: LegalSection[] = [
  {
    title: "Who this is about",
    paragraphs: [
      "This notice covers visitors to this website, and the doctors, assistants and patients whose information is kept in our system.",
    ],
  },
  {
    title: "Visiting this website",
    paragraphs: [
      "The public pages have no forms, set no cookies and do not track visitors. The company that hosts the website may keep technical records, such as your internet address. If you call or email us, we receive what you tell us.",
    ],
  },
  {
    title: "What the system keeps",
    points: [
      "Doctors, assistants and our team: name, mobile number, email and a password, which is stored only in scrambled form",
      "Doctors: degrees, specialities, registration number, chambers, photo and signature",
      "Patients: name, mobile number, area and address",
      "Appointments: date, time, serial number, fee, status and the history of changes",
      "Health information: complaints, vitals, histories, diagnoses, tests, medicines, advice and prescriptions",
      "Records of who signed in and who changed what, including the internet address and device used",
    ],
  },
  {
    title: "Why we keep it",
    paragraphs: [
      "To book and manage appointments, to let doctors treat their patients and write prescriptions, to keep accounts secure, and to be able to check who changed a record.",
    ],
  },
  {
    title: "Who can see it",
    points: [
      "The doctor a patient is registered with, and that doctor's assistants",
      "Our team members who run the system and help with booking",
      "Anyone the law requires us to give it to",
    ],
    paragraphs: ["We do not sell personal information."],
  },
  {
    title: "Cookies",
    paragraphs: [
      "Only the sign-in areas use cookies, to keep you signed in. They last up to 30 days and are removed when you sign out.",
    ],
  },
  {
    title: "Keeping and removing",
    paragraphs: [
      "Removing a record in the system hides it rather than erasing it, and prescriptions are kept as medical records.",
    ],
    value: "retention",
  },
  {
    title: "Where it is stored",
    value: "dataLocation",
  },
  {
    title: "Your choices",
    paragraphs: [
      "You can ask us what we hold about you, ask us to correct it, or ask about removing it. Contact us using the details below. We may need to check who you are first.",
    ],
  },
  {
    title: "Changes to this notice",
    paragraphs: ["We will publish any change on this page with a new date."],
  },
];

export const terms: LegalSection[] = [
  {
    title: "What these terms cover",
    paragraphs: [
      "They apply to this website and to our system for appointments, patient records and prescriptions. By using them you accept these terms.",
    ],
  },
  {
    title: "Not medical advice",
    paragraphs: [
      "The system is a tool for booking and record keeping. Medical decisions and prescriptions are the doctor's own responsibility. This website does not give medical advice. In an emergency, go to the nearest hospital or call 999.",
    ],
  },
  {
    title: "Accounts",
    points: [
      "Keep your password to yourself, and tell us if someone else may know it",
      "Give each assistant their own account",
      "You are responsible for what is done with your account and your assistants' accounts",
      "We may suspend an account that is misused or puts information at risk",
    ],
  },
  {
    title: "Doctors' duties",
    points: [
      "Hold a valid registration to practise",
      "Enter correct information and check each prescription before completing it",
      "Have your patients' permission to record their information, and keep it confidential",
    ],
  },
  {
    title: "Acceptable use",
    paragraphs: [
      "Do not try to reach information that is not yours, disturb the service, or use it for anything unlawful.",
    ],
  },
  {
    title: "Fees and payment",
    value: "pricing",
  },
  {
    title: "Availability",
    paragraphs: [
      "We work to keep the service running, but it may be unavailable at times and we cannot promise it is free of faults. It needs an internet connection.",
    ],
  },
  {
    title: "Ending the service",
    value: "endingTerms",
  },
  {
    title: "Law",
    value: "law",
  },
  {
    title: "Changes to these terms",
    paragraphs: ["We will publish any change on this page with a new date."],
  },
];
