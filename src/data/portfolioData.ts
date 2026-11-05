export interface Project {
  id: string;
  title: string;
  summary: string;
  details: string;
  tags: string[];
  image?: string;
  websiteUrl?: string;
  link?: string;
  downloadUrl?: string;
  githubUrl?: string;
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  location?: string;
}

export interface AwardItem {
  id: string;
  title: string;
  organization: string;
  period: string;
  description: string;
}

export interface VolunteerItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  description: string;
}

export const PORTFOLIO = {
  profile: {
    name: "Andualem Getachew",
    role: "Fullstack Developer",
    summary:
      "Versatile full-stack developer with expertise in designing, developing, and deploying scalable web and mobile applications. Skilled in Node.js, React, React Native, MongoDB, and Express, with a focus on creating secure, data-driven solutions.",
    email: "andualemgetachewg@gmail.com",
    phone: "0932305538",
    linkedin: "https://linkedin.com/in/andualem-getachew-230a5520",
    github: "https://github.com/andi-gech",
  },

  projects: [
    {
      id: "ethionet-agency",
      title: "EthioNet Translation & Digital Services",
      summary: "Enterprise digital platform and agency portal bridging professional translation, software development, and digital solutions across East Africa.",
      details: "Features multi-language localization workflows (Amharic, Afaan Oromoo, Tigrinya), client request management, order tracking, and scalable Next.js architecture.",
      image: "/images/project-ethionet.png",
      tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Localization"],
      websiteUrl: "https://ethionetagency.com/",
      githubUrl: "https://github.com/andi-gech"
    },
    {
      id: "gebeta-verify",
      title: "Gebeta Verify — Receipt Verify Ethiopia",
      summary: "Standalone React Native Android app for real-time verification of Ethiopian bank & mobile money receipts directly against issuing rails with zero backend dependency.",
      details: "Performs on-device OCR and QR processing, queries banking provider rails (Telebirr, CBE, Awash, Bank of Abyssinia, etc.) directly from the phone, compares reference numbers and settlement amounts, and protects businesses from payment fraud.",
      image: "/GebetaVerify Darkmode.webp",
      tags: ["React Native", "Android", "Expo", "Fintech", "Receipt Verification"],
      websiteUrl: "https://drive.google.com/file/d/1FqClFOtEXauuPNOApPI8SU6Dg9pX5u3f/view?usp=sharing",
      downloadUrl: "https://drive.google.com/file/d/1FqClFOtEXauuPNOApPI8SU6Dg9pX5u3f/view?usp=sharing",
      githubUrl: "https://github.com/Andi-gech/SenayVerify"
    },
    {
      id: "quizly-ai",
      title: "Quizly AI",
      summary: "AI-powered quiz generator mobile application creating tailored tests from PDF and PPT documents.",
      details: "Extracts document content, analyzes key concepts using LLMs, and dynamically structures multiple-choice and short-answer tests for students and educators.",
      image: "/images/project-quizly.png",
      tags: ["React Native", "Node.js", "AI / LLM", "MongoDB", "Express"],
      websiteUrl: "",
      githubUrl: "https://github.com/andi-gech"
    },
    {
      id: "senay-movies",
      title: "Senay Movies",
      summary: "Movie discovery platform featuring Gemini AI-powered mood-based natural language search technology.",
      details: "Enables viewers to discover cinema based on emotional state, narrative nuance, and real-time streaming catalogue availability.",
      image: "/images/project-movies.jpg",
      tags: ["React", "Next.js", "Gemini AI", "Express", "Node.js"],
      websiteUrl: "",
      githubUrl: "https://github.com/andi-gech"
    },
    {
      id: "cafeos-saas",
      title: "CaféOS — Café & Restaurant Operating System",
      summary: "Comprehensive hospitality SaaS platform featuring an executive cockpit, POS speed till, kitchen display system (KDS), and cash control.",
      details: "Delivers live sales telemetry, table and room management, menu pricing controls, shift Z-reports, and QR menu previews for hospitality businesses.",
      image: "/images/projectCafeOs.png",
      tags: ["React", "Node.js", "Express", "MongoDB", "Hospitality POS"],
      websiteUrl: "https://cafeos.pro.et",
      githubUrl: "https://github.com/andi-gech"
    },
    {
      id: "bishoftu-hub",
      title: "Bishoftu Hub — Resorts & Commerce Marketplace",
      summary: "Premier digital marketplace enabling users to discover, buy, and rent real estate, vehicles, electronics, and resort bookings across Bishoftu.",
      details: "Features department routing (Hotels, Real Estate, Automotive, Tech), verified merchant listings with live pricing in ETB, and Cloudinary CDN media delivery.",
      image: "/images/project-bishoftuhubz.png",
      tags: ["Next.js", "React", "Node.js", "MongoDB", "Cloudinary CDN"],
      websiteUrl: "https://bishoftuhub.pro.et",
      githubUrl: "https://github.com/andi-gech"
    },
    {
      id: "andicv",
      title: "CV Studio (AndiCV)",
      summary: "Resume and document portfolio manager allowing candidates to customize, reorder, preview, and download merged PDF job applications.",
      details: "Features multi-document store management, page sequence ordering, instant PDF previewing, and combined application bundle compilation.",
      image: "/images/project-cv.png",
      tags: ["React", "Node.js", "PDF Pipelines", "Express", "CSS"],
      websiteUrl: "https://cvmaker.pro.et",
      githubUrl: "https://github.com/andi-gech"
    },
    {
      id: "student-experience-app",
      title: "Student Experience App",
      summary: "Comprehensive mobile application enhancing campus life with intuitive academic features.",
      details: "Streamlines campus scheduling, resource sharing, campus communications, and event tracking.",
      image: "/images/project-superapp.png",
      tags: ["React Native", "Node.js", "Express", "MongoDB"],
      websiteUrl: "",
      githubUrl: "https://github.com/andi-gech"
    }
  ] as Project[],

  skills: [
    {
      title: "Languages & Frameworks",
      items: ["JavaScript", "TypeScript", "Node.js", "Express", "React", "React Native"]
    },
    {
      title: "Databases & Cloud",
      items: ["MongoDB", "Google Cloud", "RESTful APIs", "Git / GitHub"]
    },
    {
      title: "Spoken Languages",
      items: ["English (Advanced)", "Amharic (Native)"]
    }
  ] as SkillGroup[],

  education: [
    {
      id: "edu-1",
      degree: "Bachelor of Science - BSc in Computer Science and Engineering",
      institution: "Defence University, College of Engineering",
      period: "2019 — 2023",
      location: "Bishoftu, Ethiopia"
    },
    {
      id: "edu-2",
      degree: "Software Engineering Program",
      institution: "African Leadership Experience (ALX)",
      period: "07/2024 — 03/2025",
      location: "Online"
    },
    {
      id: "edu-3",
      degree: "Nanodegree in Android Developer Fundamentals",
      institution: "Udacity",
      period: "06/2024 — 09/2024",
      location: "Online"
    },
    {
      id: "edu-4",
      degree: "Nanodegree in Data Analysis Fundamentals",
      institution: "Udacity",
      period: "07/2024 — 08/2024",
      location: "Online"
    }
  ] as EducationItem[],

  awards: [
    {
      id: "award-1",
      title: "3rd Place - ALX Hospitality Hackathon 2025",
      organization: "ALX Africa & Kuriftu Hotel and Spa (01/12/2024)",
      period: "2024",
      description: "Secured 3rd place in a hackathon developing hospitality solutions under pressure for Kuriftu Hotel & Spa."
    },
    {
      id: "award-2",
      title: "Appreciation for Outstanding Performance in Exit Exam",
      organization: "Ethiopian Defence University",
      period: "2023",
      description: "Recognized for exceptional performance, achieving an 80% score in the national Computer Science & Engineering exit exam."
    }
  ] as AwardItem[],

  volunteer: [
    {
      id: "vol-1",
      role: "Volunteer Google Cloud Mentor",
      organization: "ALX Ethiopia",
      period: "12/2024 — Present",
      description: "Guiding learners through cloud infrastructure fundamentals, lab completions, and modern deployment architectures."
    }
  ] as VolunteerItem[]
};
