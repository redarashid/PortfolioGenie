import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_PORTFOLIO_THEME,
  emptyDraft,
  createEmptyEducation,
  emptySocialLinks,
  isPortfolioThemeId,
} from "./portfolioData";
import type {
  AboutInfo,
  PersonalInfo,
  PortfolioDraft,
  SkillCategoryId,
  WorkExperience,
  Education,
  SocialLinks,
  PortfolioProject,
} from "./types";
import { hasAuthToken } from "../../services/auth.service";
import { getPortfolio, savePortfolio } from "../../services/portfolio.service";

export const PORTFOLIO_DRAFT_STORAGE_KEY = "folio:portfolio-draft";
const AUTOSAVE_DELAY_MS = 800;
const DEFAULT_PROJECT_COVERS: Record<string, string> = {
  "e-commerce-website": "/project-covers/ecommerce-website.png",
  "portfolio-main": "/project-covers/portfolio-main.png",
  decore: "/project-covers/decore.png",
  "weather-application": "/project-covers/weather-application.png",
  "weather-app": "/project-covers/weather-application.png",
  "react-blog": "/project-covers/react-blog.png",
  dashboard: "/project-covers/dashboard.png",
  "admin-dashboard": "/project-covers/dashboard.png",
};
const DEFAULT_PROJECT_DEMOS: Record<string, string> = {
  decore: "https://decore-bice.vercel.app/",
  "e-commerce-website": "https://e-commerce-website-eight-umber.vercel.app/",
  "portfolio-main": "https://devfolio-iota-flax.vercel.app/",
  "weather-application": "https://weather-app-react-tailwind-lf9w.vercel.app/",
  "weather-app": "https://weather-app-react-tailwind-lf9w.vercel.app/",
  "react-blog": "https://react-blog-mocha.vercel.app/",
  dashboard: "https://admin-dashboard-68262.web.app/",
  "admin-dashboard": "https://admin-dashboard-68262.web.app/",
};

interface StoredDraft {
  draft: PortfolioDraft;
  savedAt: string;
}

export interface DraftSaveResult {
  ok: boolean;
  synced: boolean;
  message: string;
}

function createEmptyExperience(): WorkExperience {
  return {
    id: crypto.randomUUID(),
    jobTitle: "",
    companyName: "",
    employmentType: "",
    startDate: "",
    endDate: "",
    currentlyWorking: false,
    description: "",
  };
}

function normalizeProjects(projects: PortfolioProject[] | undefined): PortfolioProject[] {
  if (!Array.isArray(projects)) return [];

  return projects.map((project) => {
    const normalizedName =
      typeof project.name === "string"
        ? project.name.trim().toLowerCase().replace(/[\s_]+/g, "-")
        : "";
    const projectImage =
      typeof project.image === "string" ? project.image.trim() : "";
    const projectDemoUrl =
      typeof project.demoUrl === "string" ? project.demoUrl.trim() : "";

    return {
      ...project,
      image: projectImage || DEFAULT_PROJECT_COVERS[normalizedName] || "",
      demoUrl: projectDemoUrl || DEFAULT_PROJECT_DEMOS[normalizedName] || "",
      skills: Array.isArray(project.skills)
        ? project.skills.filter(
            (skill): skill is string =>
              typeof skill === "string" && Boolean(skill.trim()),
          )
        : project.language
          ? [project.language]
          : [],
    };
  });
}

function readStoredDraft(): StoredDraft | null {
  try {
    const raw = localStorage.getItem(PORTFOLIO_DRAFT_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as StoredDraft;

    return {
      savedAt: parsed.savedAt,
      draft: {
        theme: isPortfolioThemeId(parsed.draft.theme)
          ? parsed.draft.theme
          : DEFAULT_PORTFOLIO_THEME,
        personal: { ...emptyDraft.personal, ...parsed.draft.personal },
        about: { ...emptyDraft.about, ...parsed.draft.about },
        skills: { ...emptyDraft.skills, ...parsed.draft.skills },

        experiences: (parsed.draft.experiences ?? []).map((experience) => ({
          ...experience,
          employmentType:
            experience.employmentType === "Full-time"
              ? ""
              : experience.employmentType,
        })),
        education: (parsed.draft.education ?? []).map((edu) => ({
          ...edu,
        })),
        socialLinks: { ...emptySocialLinks, ...parsed.draft.socialLinks },
        projects: normalizeProjects(parsed.draft.projects),
      },
    };
  } catch {
    return null;
  }
}

export function readPortfolioDraft(): PortfolioDraft {
  return readStoredDraft()?.draft ?? emptyDraft;
}

/**
 * Holds the portfolio form data, autosaves it to localStorage as a draft
 * and exposes helpers to update each part of the form.
 */
export function usePortfolioDraft() {
  const [stored] = useState(readStoredDraft);
  const [draft, setDraft] = useState<PortfolioDraft>(
    () => { const initial = stored?.draft ?? emptyDraft;
  return {
    ...initial,
    experiences: initial.experiences.length > 0 
    ? initial.experiences
    : [createEmptyExperience()],
    education: initial.education.length > 0
    ? initial.education
    : [createEmptyEducation()],
  };
  });
  const [lastSaved, setLastSaved] = useState<Date | null>(() =>
    stored ? new Date(stored.savedAt) : null,
  );
  const [syncError, setSyncError] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(hasAuthToken);
  const initialDraft = useRef(draft);
  const draftRef = useRef(draft);

  const replaceDraft = useCallback((value: PortfolioDraft) => {
    draftRef.current = value;
    setDraft(value);
  }, []);

  const persist = useCallback((value: PortfolioDraft): boolean => {
    const savedAt = new Date();
    try {
      localStorage.setItem(
        PORTFOLIO_DRAFT_STORAGE_KEY,
        JSON.stringify({ draft: value, savedAt: savedAt.toISOString() }),
      );
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? `Unable to save this draft in your browser: ${error.message}`
          : "Unable to save this draft in your browser.",
      );
      return false;
    }
    setStorageError(null);
    setLastSaved(savedAt);
    return true;
  }, []);

  const saveDraft = useCallback(
    async (value: PortfolioDraft): Promise<DraftSaveResult> => {
      if (!persist(value)) {
        return {
          ok: false,
          synced: false,
          message: "Unable to save the draft in this browser.",
        };
      }

      if (!hasAuthToken()) {
        setSyncError(null);
        return {
          ok: true,
          synced: false,
          message: "Draft saved on this device.",
        };
      }

      try {
        await savePortfolio(value);
        setSyncError(null);
        return {
          ok: true,
          synced: true,
          message: "Changes saved to your account.",
        };
      } catch (error) {
        const detail =
          error instanceof Error ? error.message : "Unable to sync your portfolio.";
        setSyncError(detail);
        return {
          ok: true,
          synced: false,
          message: "Draft saved on this device, but account sync failed.",
        };
      }
    },
    [persist],
  );

  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  useEffect(() => {
    if (!hasAuthToken()) return;

    let active = true;
    getPortfolio()
      .then(({ draft: remoteDraft, updatedAt }) => {
        if (!active) return;

        const localSavedAt = stored ? Date.parse(stored.savedAt) : 0;
        const remoteSavedAt = updatedAt ? Date.parse(updatedAt) : 0;
        const localDraftIsNewer = Boolean(
          stored &&
            (!remoteDraft ||
              !updatedAt ||
              localSavedAt >= remoteSavedAt),
        );
        if (localDraftIsNewer || !remoteDraft) {
          setSyncError(null);
          return;
        }
        if (draftRef.current !== initialDraft.current) return;

        const normalizedRemoteDraft = {
          ...remoteDraft,
          theme: isPortfolioThemeId(remoteDraft.theme)
            ? remoteDraft.theme
            : DEFAULT_PORTFOLIO_THEME,
          personal: {
            ...emptyDraft.personal,
            ...remoteDraft.personal,
            profileImage: remoteDraft.personal.profileImage ?? "",
          },
          projects: normalizeProjects(remoteDraft.projects),
          experiences:
            remoteDraft.experiences.length > 0
              ? remoteDraft.experiences
              : [createEmptyExperience()],
          education:
            remoteDraft.education.length > 0
              ? remoteDraft.education
              : [createEmptyEducation()],
        };
        draftRef.current = normalizedRemoteDraft;
        setDraft(normalizedRemoteDraft);
        persist(normalizedRemoteDraft);
        setSyncError(null);
      })
      .catch((error: unknown) => {
        if (active) {
          setSyncError(
            error instanceof Error ? error.message : "Unable to load your portfolio.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [persist, stored]);

  // Autosave shortly after the user stops typing (skip the untouched draft).
  useEffect(() => {
    if (draft === initialDraft.current) return;

    const timer = window.setTimeout(() => {
      persist(draft);
    }, AUTOSAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [draft, persist]);

  const updatePersonal = useCallback((patch: Partial<PersonalInfo>) => {
    setDraft((prev) => ({ ...prev, personal: { ...prev.personal, ...patch } }));
  }, []);

  const updateAbout = useCallback((patch: Partial<AboutInfo>) => {
    setDraft((prev) => ({ ...prev, about: { ...prev.about, ...patch } }));
  }, []);
  const updateSocialLinks = useCallback(
  (patch: Partial<SocialLinks>) => {
    setDraft((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        ...patch,
      },
    }));
  },
  [],
);
  const addSkill = useCallback((category: SkillCategoryId, skill: string) => {
    setDraft((prev) => {
      const list = prev.skills[category];
      if (list.some((s) => s.toLowerCase() === skill.toLowerCase())) return prev;
      return { ...prev, skills: { ...prev.skills, [category]: [...list, skill] } };
    });
  }, []);

  const removeSkill = useCallback((category: SkillCategoryId, skill: string) => {
    setDraft((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [category]: prev.skills[category].filter((s) => s !== skill),
      },
    }));
  }, []);
  const addExperience = useCallback(() => {
  setDraft((prev) => ({
    ...prev,
    experiences: [
      ...prev.experiences,
      createEmptyExperience(),
    ],
  }));
}, []);
  const updateExperience = useCallback(
    (id: string, patch: Partial<WorkExperience>) => {
      setDraft((prev) => ({
        ...prev,
        experiences: prev.experiences.map((experience) =>
          experience.id === id ? { ...experience, ...patch } : experience
        ),
      }));
    },
    []
  );
  const removeExperience = useCallback((id: string) => {
    setDraft((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((experience) => experience.id !== id),
    }));
  }, []);
  const addEducation = useCallback(() => {
  setDraft((prev) => ({
    ...prev,
    education: [...prev.education, createEmptyEducation()],
  }));
}, []);

const updateEducation = useCallback(
  (id: string, patch: Partial<Education>) => {
    setDraft((prev) => ({
      ...prev,
      education: prev.education.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  },
  []
);

const removeEducation = useCallback((id: string) => {
  setDraft((prev) => ({
    ...prev,
    education: prev.education.filter((item) => item.id !== id),
  }));
}, []);
const updateProject = useCallback(
  (id: string, patch: Partial<PortfolioProject>) => {
    setDraft((prev) => ({
      ...prev,
      projects: prev.projects.map((project) =>
        project.id === id ? { ...project, ...patch } : project,
      ),
    }));
  },
  [],
);
const removeProject = useCallback((id: string) => {
  const updatedDraft = {
    ...draft,
    projects: draft.projects.filter((project) => project.id !== id),
  };
  setDraft(updatedDraft);
  return saveDraft(updatedDraft);
}, [draft, saveDraft]);
const saveProject = useCallback(
  async (project: PortfolioProject): Promise<DraftSaveResult> => {
    const updatedDraft = {
      ...draft,
      projects: [
        ...draft.projects.filter((existing) => existing.id !== project.id),
        project,
      ],
    };
    setDraft(updatedDraft);
    return saveDraft(updatedDraft);
  },
  [draft, saveDraft],
);
  const saveNow = useCallback(
    () => saveDraft(draft),
    [draft, saveDraft],
  );

  return {
    draft,
    lastSaved,
    syncError,
    storageError,
    isLoading,
    updatePersonal,
    updateAbout,
    addSkill,
    removeSkill,
    addExperience,
    updateExperience,
    removeExperience,
    addEducation,
    updateEducation,
    removeEducation,
    updateProject,
    removeProject,
    saveProject,
    updateSocialLinks,
    replaceDraft,
    saveDraft,
    saveNow,
  };
}
