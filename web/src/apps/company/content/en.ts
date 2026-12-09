/**
 * Every word of the website in English, so text can change without touching
 * layout. Say only what the product does today: see docs/website/plan.md.
 */
export const words = {
  tagline: "Appointments, online visits and prescriptions for doctors.",

  nav: {
    home: "Home",
    forDoctors: "For doctors",
    forPatients: "For patients",
    services: "Services",
    about: "About",
    contact: "Contact",
    faq: "Questions",
    privacy: "Privacy",
    terms: "Terms",
  },

  frame: {
    skip: "Skip to content",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    mainNav: "Main",
    signIn: "Doctor sign-in",
    demo: "Request a demo",
    explore: "Explore",
    legal: "Legal",
    contact: "Contact",
    partner: "Technology partner",
    otherLanguage: "বাংলা",
  },

  cta: {
    title: "See it with your own chamber in mind",
    text: "Ask us for a demo and we will show you how a day at your practice would work.",
  },

  home: {
    title: "One calm system for your whole practice",
    text: "Chamber schedules, appointments, online audio and video visits, and digital prescriptions, built for doctors in Bangladesh.",
    highlights: [
      "Works in your web browser",
      "Chambers and online visits together",
      "Assistants with their own sign-in",
      "Prescriptions as a printable PDF",
    ],
    audiences: "Who it is for",
    doctors: "Manage chambers, schedules, patients and prescriptions.",
    patients: "How to get an appointment with a doctor.",
    more: "Read more",

    services: {
      title: "What you can do with it",
      text: "The daily work of a practice, in one place.",
      all: "All services",
      online: {
        title: "Online visits by audio or video",
        text: "Call the patient of an online appointment from your browser. Every call is logged, with how long you talked.",
      },
      schedules: {
        title: "Chamber schedules",
        text: "Weekly hours for your own chamber, a hospital or an online time slot, with days off.",
      },
      booking: {
        title: "Appointment booking",
        text: "Each patient gets a date and a serial number. A full turn takes no more bookings.",
      },
      rescheduling: {
        title: "Rescheduling",
        text: "Move an appointment to another day, turn or chamber, and keep its history.",
      },
      patients: {
        title: "Patient records",
        text: "Your own patient list, searched by name or mobile, with past visits.",
      },
      prescriptions: {
        title: "Digital prescriptions",
        text: "Written on screen, printed on the doctor's own design and saved as a PDF.",
      },
      staff: {
        title: "Assistant accounts",
        text: "Your assistants sign in with their own accounts to help run the day.",
      },
    },

    steps: {
      title: "How a day works",
      items: [
        {
          title: "Set your hours",
          text: "Add your chambers, the days and turns you sit, and your fees.",
        },
        {
          title: "Book patients",
          text: "You, your assistant or our team books the visit.",
        },
        {
          title: "See the day's list",
          text: "Today's patients are listed by time, with their serial numbers.",
        },
        {
          title: "Prescribe",
          text: "Complete the prescription and get its PDF to print or share.",
        },
      ],
    },

    trust: {
      title: "Why you can rely on it",
      points: [
        "Each doctor has a separate patient list.",
        "Assistants have their own sign-in, so no password is shared.",
        "Only the doctor can complete a prescription.",
        "Changes to an appointment stay in its history.",
      ],
      about: "About us",
      aboutLink: "More about us",
    },
  },

  forDoctors: {
    title: "For doctors",
    text: "Run your chambers, patients and prescriptions from one place, with your assistants beside you.",
    sample: "The pictures show the real system with made-up sample data.",
    enlarge: "Open the picture full size",
    tap: "Tap a picture to see it larger.",
    features: {
      dashboard: {
        title: "Your day at a glance",
        text: "Open the system and see who is coming.",
        points: [
          "Today's appointments with time and serial number",
          "The visits coming up next",
          "Your patients and chambers counted",
        ],
        alt: "Dashboard with today's appointments of a sample doctor",
      },
      schedule: {
        title: "One timetable for every chamber",
        text: "Your own chamber, hospital hours and online time slots in one week view.",
        points: [
          "A separate fee for each chamber",
          "Overlapping hours are refused",
          "Days off, so nobody is booked while you are away",
        ],
        alt: "Weekly timetable showing chamber and online hours",
      },
      appointments: {
        title: "Appointments without a register book",
        text: "You or your assistant book, and the serial and time are given for you.",
        points: [
          "Search by patient name or mobile",
          "Reschedule or cancel, with the history kept",
          "Mark visits completed or missed",
        ],
        alt: "List of today's appointments with serial numbers",
      },
      patients: {
        title: "Your patients, easy to find",
        text: "A list of your own patients, ready when they return.",
        points: [
          "Search by name or mobile",
          "Open a patient to see their appointments",
          "Add a new patient yourself, or let your assistant do it",
        ],
        alt: "List of sample patients",
      },
      prescribe: {
        title: "Write the prescription on screen",
        text: "Complaints, vitals, history, diagnosis, tests, medicines and advice in one place.",
        points: [
          "Your changes are saved as you work",
          "Keep the lines and medicines you use often",
          "See what you recorded at earlier visits",
        ],
        alt: "Prescription editor with a sample patient's complaints",
      },
      preview: {
        title: "A clear printed prescription",
        text: "Preview it before you complete, then print or share the PDF.",
        points: [
          "Our team sets up your own prescription design",
          "A follow-up day on the paper",
          "Only you can complete a prescription",
        ],
        alt: "A completed sample prescription",
      },
      staff: {
        title: "Assistants who help, with limits",
        text: "Give each assistant their own sign-in.",
        points: [
          "They manage your schedule, bookings and patients",
          "Switch an account off or reset its password at any time",
          "Completing a prescription stays with you",
        ],
        alt: "Staff list with one sample assistant",
      },
    },
    start: {
      title: "How to start",
      items: [
        {
          title: "Ask for a demo",
          text: "See it working and ask your questions.",
        },
        {
          title: "We open your account",
          text: "Our team adds you and your details.",
        },
        {
          title: "We set up your paper",
          text: "Your prescription design is prepared.",
        },
        {
          title: "Start booking",
          text: "Add your hours and book your first patient.",
        },
      ],
    },
  },

  forPatients: {
    title: "For patients",
    text: "How to get an appointment with a doctor, and what happens next.",
    stepsTitle: "Getting an appointment",
    steps: [
      {
        title: "Contact us",
        text: "Tell us your name, your mobile number and the doctor you want to see.",
      },
      {
        title: "Get your date and serial",
        text: "We or the doctor's assistant book it and tell you the date, time and serial number.",
      },
      {
        title: "See your doctor",
        text: "Come before your time. The doctor sees you and writes your prescription.",
      },
      {
        title: "Take your prescription",
        text: "Ask for a printed copy, and keep it for your next visit.",
      },
    ],
    contactTitle: "How to book",
    bringTitle: "What to bring",
    changeTitle: "Changing or cancelling",
    change:
      "Contact us as early as you can. An appointment can be moved to another day or cancelled.",
    feeTitle: "Fees",
    fee: "The fee depends on the doctor and the chamber. Ask when you book.",
    emergencyTitle: "In an emergency",
    emergency:
      "Do not wait for an appointment. Go to the nearest hospital or call 999.",
  },

  services: {
    title: "Services",
    text: "What we offer to doctors and their chambers.",
    systemTitle: "In the system",
    system: {
      online: [
        "Audio or video, from your browser",
        "The patient's phone rings; they answer or decline",
        "Every call logged: rung, answered, dropped, minutes talked",
      ],
      schedules: [
        "Own chamber, hospital and online time slots",
        "A fee for each chamber",
        "Days off",
      ],
      booking: [
        "Date, time and serial number for each patient",
        "A limit on patients in each turn",
        "Cancel, or mark completed and missed",
      ],
      rescheduling: [
        "Another day, turn or chamber",
        "The reason and history are kept",
      ],
      patients: [
        "A separate list for each doctor",
        "Search by name or mobile",
        "Each patient's appointments",
      ],
      prescriptions: [
        "Saved lines and medicines",
        "A medicine list to search",
        "Printed or saved as PDF",
      ],
      staff: [
        "Their own sign-in",
        "Switch off or reset the password",
        "Only the doctor completes prescriptions",
      ],
    },
    teamTitle: "Done by our team",
    team: {
      account: {
        title: "Setting up your account",
        text: "We add you, your degrees, specialities and hospitals.",
      },
      design: {
        title: "Your prescription design",
        text: "We lay out the prescription to match your paper, for all chambers or one.",
      },
      booking: {
        title: "Help with booking",
        text: "Our team can add patients and book or move their appointments for you.",
      },
    },
    pictures: "See it in pictures",
  },

  about: {
    title: "About us",
    text: "Who we are and what we make.",
    whoTitle: "Who we are",
    missionTitle: "Our aim",
    peopleTitle: "Our people",
    makeTitle: "What we make",
    make: "A web system for doctors and their chambers: schedules, appointment booking, online audio and video visits, patient records and digital prescriptions.",
    services: "See our services",
    partnerTitle: "Our technology partner",
    partnerText:
      "The technology behind this website and the consultation system is built by AlgoTent.",
  },

  contact: {
    title: "Contact",
    text: "Call or email us. We are happy to answer questions from doctors and patients.",
    reachTitle: "Reach us",
    map: "Find us on the map",
    social: "Follow us",
    demoTitle: "Request a demo",
    demoText: "Tell us these, so we can show you what matters to you:",
    demoItems: [
      "Your name and mobile number",
      "Your speciality",
      "Where you sit, and on which days",
      "Whether an assistant helps you",
    ],
    call: "Call us",
    email: "Email us",
    subject: "Demo request",
  },

  faq: {
    title: "Questions",
    text: "Common questions from doctors and patients.",
    doctorsTitle: "From doctors",
    doctors: [
      {
        q: "How do I get an account?",
        a: "Ask us for a demo. When you decide to start, our team opens your account.",
      },
      {
        q: "Do I need to install anything?",
        a: "No. The system runs in a web browser and needs an internet connection. For an online visit your browser asks to use the microphone, and the camera for video.",
      },
      {
        q: "Can I see patients online?",
        a: "Yes. When an online appointment is in progress, call the patient by audio or video. If they do not answer or hang up, you can ring again. Calls are not recorded, but each one is logged with its length.",
      },
      {
        q: "Can I use it for more than one chamber?",
        a: "Yes. Your own chamber, hospital hours and online time slots each have their own hours and fee. Overlapping hours are refused.",
      },
      {
        q: "What happens when I am away?",
        a: "Add a day off and nobody can be booked on it. If patients are already booked, the system asks before cancelling their appointments.",
      },
      {
        q: "Can my assistant use it?",
        a: "Yes, with their own sign-in. They manage your schedule, bookings and patients. Only you can complete a prescription.",
      },
      {
        q: "Will the prescription look like my own paper?",
        a: "Our team lays out the prescription to match your paper, for all your chambers or for one.",
      },
      {
        q: "Which language is the system in?",
        a: "The system is mostly in English today.",
      },
    ],
    price: "What does it cost?",
    patientsTitle: "From patients",
    book: "How do I book an appointment?",
    patients: [
      {
        q: "Can I change or cancel my appointment?",
        a: "Yes. Contact us as early as you can.",
      },
      {
        q: "What is the doctor's fee?",
        a: "It depends on the doctor and the chamber. Ask when you book.",
      },
      {
        q: "Can I get a copy of my prescription?",
        a: "Yes. Ask the doctor or their assistant for a printed copy.",
      },
      {
        q: "Who can see my information?",
        a: "The doctor you visit, their assistants, and our team members who run the system.",
      },
      {
        q: "What should I do in an emergency?",
        a: "Do not wait for an appointment. Go to the nearest hospital or call 999.",
      },
    ],
  },

  privacy: {
    title: "Privacy",
    text: "What information we keep, why, and who can see it.",
  },
  terms: {
    title: "Terms",
    text: "The rules for using our website and system.",
  },
  legal: {
    effective: "In effect from",
    questions: "Questions",
  },

  notFound: {
    title: "Page not found",
    text: "The address may be mistyped, or the page has moved.",
    home: "Go to the home page",
    contact: "Contact us",
  },
};
