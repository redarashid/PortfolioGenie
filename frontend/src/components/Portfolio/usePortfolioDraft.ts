import { useCallback, useEffect, useRef, useState } from "react";
import { emptyDraft, createEmptyEducation, emptySocialLinks, } from "./portfolioData";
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

interface StoredDraft {
  draft: PortfolioDraft;
  savedAt: string;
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

function readStoredDraft(): StoredDraft | null {
  try {
    const raw = localStorage.getItem(PORTFOLIO_DRAFT_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as StoredDraft;

    return {
      savedAt: parsed.savedAt,
      draft: {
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
        projects: parsed.draft.projects ?? [],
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
  const [isLoading, setIsLoading] = useState(hasAuthToken);
  const initialDraft = useRef(draft);

  const persist = useCallback((value: PortfolioDraft) => {
    const savedAt = new Date();
    try {
      localStorage.setItem(
        PORTFOLIO_DRAFT_STORAGE_KEY,
        JSON.stringify({ draft: value, savedAt: savedAt.toISOString() }),
      );
    } catch {
      return;
    }
    setLastSaved(savedAt);
  }, []);

  useEffect(() => {
    if (!hasAuthToken()) return;

    let active = true;
    getPortfolio()
      .then((remoteDraft) => {
        if (!active || !remoteDraft) return;
        setDraft((current) => {
          if (current !== initialDraft.current) return current;
          return {
            ...remoteDraft,
            projects: remoteDraft.projects ?? [],
            experiences:
              remoteDraft.experiences.length > 0
                ? remoteDraft.experiences
                : [createEmptyExperience()],
            education:
              remoteDraft.education.length > 0
                ? remoteDraft.education
                : [createEmptyEducation()],
          };
        });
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
  }, []);

  // Autosave shortly after the user stops typing (skip the untouched draft).
  useEffect(() => {
    if (draft === initialDraft.current) return;

    const timer = window.setTimeout(() => persist(draft), AUTOSAVE_DELAY_MS);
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
  setDraft((prev) => ({
    ...prev,
    projects: prev.projects.filter((project) => project.id !== id),
  }));
}, []);
const saveProject = useCallback(
  async (project: PortfolioProject): Promise<boolean> => {
    const updatedDraft = {
      ...draft,
      projects: [
        ...draft.projects.filter((existing) => existing.id !== project.id),
        project,
      ],
    };
    setDraft(updatedDraft);
    persist(updatedDraft);
    if (!hasAuthToken()) return true;

    try {
      await savePortfolio(updatedDraft);
      setSyncError(null);
      return true;
    } catch (error) {
      setSyncError(
        error instanceof Error ? error.message : "Unable to sync your portfolio.",
      );
      return false;
    }
  },
  [draft, persist],
);
  const saveNow = useCallback(async () => {
    persist(draft);
  if (!hasAuthToken()) return true;

    try {
      await savePortfolio(draft);
      setSyncError(null);
    return true;
    } catch (error) {
      setSyncError(
        error instanceof Error ? error.message : "Unable to sync your portfolio.",
      );
    return false;
    }
  }, [draft, persist]);

  return {
    draft,
    lastSaved,
    syncError,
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
    saveNow,
  };
}
