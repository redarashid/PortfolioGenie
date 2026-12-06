import type {
  FormErrors,
  PortfolioDraft,
  PortfolioThemeId,
  SkillCategory,
  Education,
  SocialLinks,
} from "./types";

export const SKILL_CATEGORIES: SkillCategory[] = [
  { id: "languages", label: "Programming Languages" },
  { id: "frameworks", label: "Frameworks & Libraries" },
  { id: "tools", label: "Tools & Technologies" },
  { id: "soft", label: "Soft Skills" },
];

export const SUMMARY_MAX_LENGTH = 600;
export const DEFAULT_PORTFOLIO_THEME: PortfolioThemeId = "midnight";

export const PORTFOLIO_THEMES = [
  {
    id: "midnight",
    name: "Midnight",
    description: "A confident dark canvas with refined violet highlights.",
    heroBackground: "#17182c",
    heroCard: "#25243d",
    accent: "#8978ff",
    accentLight: "#d6c9ff",
    accentSoft: "#f0edff",
    buttonText: "#211c46",
  },
  {
    id: "ocean",
    name: "Ocean",
    description: "A calm deep-blue look with crisp aqua details.",
    heroBackground: "#102735",
    heroCard: "#1a3b49",
    accent: "#2bb9a8",
    accentLight: "#a6f1e7",
    accentSoft: "#e5f8f5",
    buttonText: "#103832",
  },
  {
    id: "graphite",
    name: "Graphite",
    description: "A minimal charcoal style with warm amber accents.",
    heroBackground: "#211f1c",
    heroCard: "#373127",
    accent: "#d3974b",
    accentLight: "#f5d6a5",
    accentSoft: "#fbf1e4",
    buttonText: "#392713",
  },
] as const satisfies readonly {
  id: PortfolioThemeId;
  name: string;
  description: string;
  heroBackground: string;
  heroCard: string;
  accent: string;
  accentLight: string;
  accentSoft: string;
  buttonText: string;
}[];

export function isPortfolioThemeId(value: unknown): value is PortfolioThemeId {
  return PORTFOLIO_THEMES.some((theme) => theme.id === value);
}

export const emptyEducation: Education = {
  id: "",
  degree: "",
  institution: "",
  fieldOfStudy: "",
  startYear: "",
  graduationYear: "",
  description: "",
};

export function createEmptyEducation(): Education {
  return {
    ...emptyEducation,
    id: crypto.randomUUID(),
  };
}
export const emptySocialLinks: SocialLinks = {
  github: "",
  linkedin: "",
  website: "",
  behance: "",
};

/** Total number of sections used to calculate profile completion. */
export const TOTAL_SECTIONS = 6;

export const COUNTRIES = [
  "Egypt",
  "Saudi Arabia",
  "United Arab Emirates",
  "Kuwait",
  "Qatar",
  "Jordan",
  "Morocco",
  "United States",
  "United Kingdom",
  "Canada",
  "Germany",
];

export const emptyDraft: PortfolioDraft = {
  theme: DEFAULT_PORTFOLIO_THEME,
  personal: {
    fullName: "",
    title: "",
    email: "",
    phone: "",
    location: "",
    country: "",
    profileImage: "",
  },
  about: { summary: "", objective: "" },
  skills: { languages: [], frameworks: [], tools: [], soft: [] },
  experiences: [],
  education: [],
  socialLinks: emptySocialLinks,
  projects: [],
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getErrors(draft: PortfolioDraft): FormErrors {
  const errors: FormErrors = {};

  if (!draft.personal.fullName.trim()) {
    errors.fullName = "Full name is required.";
  }
  if (!draft.personal.title.trim()) {
    errors.title = "Professional title is required.";
  }

  const email = draft.personal.email.trim();
  if (!email) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!draft.about.summary.trim()) {
    errors.summary = "Professional summary is required.";
  }

  return errors;
}

export function countCompletedSections(draft: PortfolioDraft): number {
  const errors = getErrors(draft);

  const personalDone = !errors.fullName && !errors.title && !errors.email;
  const aboutDone = !errors.summary;
  const skillsDone = Object.values(draft.skills).some((list) => list.length > 0);
  const experiencesDone = draft.experiences.some(
    (experience) =>
      experience.jobTitle.trim() &&
      experience.companyName.trim() &&
      experience.startDate
  );

  const educationDone = draft.education.some(
    (item) =>
      item.degree.trim() &&
      item.institution.trim()
  );

  const socialLinksDone = Object.values(draft.socialLinks).some((link) => link.trim().length > 0);

  return [personalDone, aboutDone, skillsDone, experiencesDone, educationDone, socialLinksDone].filter(Boolean).length;
}
