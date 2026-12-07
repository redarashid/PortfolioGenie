import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import {
  DEFAULT_PORTFOLIO_THEME,
  getErrors,
  isPortfolioThemeId,
  PORTFOLIO_THEMES,
  SUMMARY_MAX_LENGTH,
} from "../components/Portfolio/portfolioData";
import {
  readPortfolioDraft,
  usePortfolioDraft,
} from "../components/Portfolio/usePortfolioDraft";
import ThemeToggle from "../components/common/ThemeMode";
import type {
  PortfolioDraft,
  PortfolioThemeId,
} from "../components/Portfolio/types";
import { hasAuthToken, readAuthUser } from "../services/auth.service";

interface SetupForm {
  fullName: string;
  title: string;
  email: string;
  location: string;
  summary: string;
  skills: string;
  github: string;
  linkedin: string;
}

function getInitialForm(): SetupForm {
  const account = readAuthUser();
  const draft = readPortfolioDraft();
  return {
    fullName: draft.personal.fullName || account?.name || "",
    title: draft.personal.title,
    email: draft.personal.email || account?.email || "",
    location: draft.personal.location,
    summary: draft.about.summary,
    skills: Object.values(draft.skills).flat().join(", "),
    github: draft.socialLinks.github,
    linkedin: draft.socialLinks.linkedin,
  };
}

export default function OnboardingPage() {
  const navigate = useNavigate();
  const {
    draft,
    isLoading,
    replaceDraft,
    saveDraft,
  } = usePortfolioDraft();
  const [form, setForm] = useState<SetupForm>(getInitialForm);
  const [selectedTheme, setSelectedTheme] = useState<PortfolioThemeId>(() => {
    const storedTheme = readPortfolioDraft().theme;
    return isPortfolioThemeId(storedTheme)
      ? storedTheme
      : DEFAULT_PORTFOLIO_THEME;
  });
  const [step, setStep] = useState<1 | 2>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!hasAuthToken()) {
      navigate("/register", { replace: true });
    }
  }, [navigate]);

  const updateForm = (key: keyof SetupForm, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const createDraft = (): PortfolioDraft => {
    const skills = Array.from(
      new Set(
        form.skills
          .split(/[,،\n]/)
          .map((skill) => skill.trim())
          .filter(Boolean),
      ),
    );
    return {
      ...draft,
      theme: selectedTheme,
      personal: {
        ...draft.personal,
        fullName: form.fullName.trim(),
        title: form.title.trim(),
        email: form.email.trim(),
        location: form.location.trim(),
      },
      about: { ...draft.about, summary: form.summary.trim() },
      skills: { ...draft.skills, tools: skills },
      socialLinks: {
        ...draft.socialLinks,
        github: form.github.trim(),
        linkedin: form.linkedin.trim(),
      },
    };
  };

  const handleContinue = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextDraft = createDraft();
    const validationErrors = getErrors(nextDraft);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    setStep(2);
    setSaveError("");
  };

  const handleCreatePortfolio = async () => {
    const nextDraft = createDraft();
    const validationErrors = getErrors(nextDraft);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setStep(1);
      return;
    }

    setSaveError("");
    setIsSubmitting(true);
    replaceDraft(nextDraft);
    try {
      const result = await saveDraft(nextDraft);
      if (!result.ok || !result.synced) {
        setSaveError(result.message);
        return;
      }
      navigate("/preview", { replace: true });
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "Unable to save your portfolio. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!hasAuthToken()) return null;

  return (
    <main className="min-h-screen bg-[#f6f5fb] px-4 py-6 text-[#24213a] sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-xl bg-[#6753db] text-white shadow-lg shadow-violet-200">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <span className="text-2xl font-bold tracking-tight">
              Folio<span className="text-[#6753db]">.</span>
            </span>
          </Link>
          <ThemeToggle className="ml-auto mr-4 text-folio-ink" />
          <p className="text-sm text-slate-500">
            Step {step} <span className="text-slate-300">/ 2</span>
          </p>
        </header>

        <section className="overflow-hidden rounded-[2rem] border border-white bg-white shadow-xl shadow-indigo-950/5">
          <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
            <aside className="relative hidden overflow-hidden bg-[#211d3a] p-10 text-white lg:flex lg:flex-col lg:justify-between">
              <div
                className="absolute -right-20 top-8 size-72 rounded-full bg-violet-500/20 blur-3xl"
                aria-hidden="true"
              />
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-200">
                  Your portfolio starts here
                </p>
                <h1 className="mt-5 text-4xl font-bold leading-tight">
                  Make your work stand out.
                </h1>
                <p className="mt-4 text-sm leading-7 text-white/65">
                  Add the essentials, choose a visual style, and get a polished
                  portfolio you can keep improving.
                </p>
              </div>
              <div className="relative rounded-2xl border border-white/10 bg-white/[0.06] p-5">
                <p className="text-xs font-medium text-violet-200">
                  A great portfolio highlights
                </p>
                <ul className="mt-4 space-y-3 text-sm text-white/80">
                  {[
                    "A clear professional introduction",
                    "Skills that match your target role",
                    "Projects with room to tell their story",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <Check className="size-4 text-emerald-300" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            <div className="p-6 sm:p-10 lg:p-12">
              {step === 1 ? (
                <>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7566c4]">
                    First, your story
                  </p>
                  <h2 className="mt-2 text-3xl font-bold tracking-tight">
                    Set up your profile
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    These details create the starting point for your portfolio.
                    You can edit everything later.
                  </p>

                  <form className="mt-8 space-y-5" onSubmit={handleContinue}>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <label className="block text-sm font-medium">
                        Full name
                        <input
                          required
                          autoComplete="name"
                          value={form.fullName}
                          onChange={(event) =>
                            updateForm("fullName", event.target.value)
                          }
                          className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#7566c4] focus:ring-2 focus:ring-violet-100"
                          placeholder="Alex Morgan"
                        />
                        {errors.fullName && (
                          <span className="mt-1 block text-xs text-red-600">
                            {errors.fullName}
                          </span>
                        )}
                      </label>
                      <label className="block text-sm font-medium">
                        Professional title
                        <input
                          required
                          value={form.title}
                          onChange={(event) =>
                            updateForm("title", event.target.value)
                          }
                          className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#7566c4] focus:ring-2 focus:ring-violet-100"
                          placeholder="Frontend Developer"
                        />
                        {errors.title && (
                          <span className="mt-1 block text-xs text-red-600">
                            {errors.title}
                          </span>
                        )}
                      </label>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <label className="block text-sm font-medium">
                        Email
                        <input
                          required
                          type="email"
                          autoComplete="email"
                          value={form.email}
                          onChange={(event) =>
                            updateForm("email", event.target.value)
                          }
                          className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#7566c4] focus:ring-2 focus:ring-violet-100"
                          placeholder="alex@example.com"
                        />
                        {errors.email && (
                          <span className="mt-1 block text-xs text-red-600">
                            {errors.email}
                          </span>
                        )}
                      </label>
                      <label className="block text-sm font-medium">
                        Location <span className="font-normal text-slate-400">(optional)</span>
                        <input
                          value={form.location}
                          onChange={(event) =>
                            updateForm("location", event.target.value)
                          }
                          className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#7566c4] focus:ring-2 focus:ring-violet-100"
                          placeholder="Cairo, Egypt"
                        />
                      </label>
                    </div>

                    <label className="block text-sm font-medium">
                      Professional introduction
                      <textarea
                        required
                        rows={4}
                        maxLength={SUMMARY_MAX_LENGTH}
                        value={form.summary}
                        onChange={(event) =>
                          updateForm("summary", event.target.value)
                        }
                        className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none transition focus:border-[#7566c4] focus:ring-2 focus:ring-violet-100"
                        placeholder="Describe what you build, what you do best, and the kind of opportunities you are looking for."
                      />
                      <span className="mt-1 flex justify-between text-xs text-slate-400">
                        {errors.summary ? (
                          <span className="text-red-600">{errors.summary}</span>
                        ) : (
                          <span>Keep it specific, clear, and honest.</span>
                        )}
                        <span>
                          {form.summary.length}/{SUMMARY_MAX_LENGTH}
                        </span>
                      </span>
                    </label>

                    <label className="block text-sm font-medium">
                      Skills <span className="font-normal text-slate-400">(separate with commas)</span>
                      <input
                        value={form.skills}
                        onChange={(event) =>
                          updateForm("skills", event.target.value)
                        }
                        className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#7566c4] focus:ring-2 focus:ring-violet-100"
                        placeholder="React, TypeScript, Node.js"
                      />
                    </label>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <label className="block text-sm font-medium">
                        GitHub <span className="font-normal text-slate-400">(optional)</span>
                        <input
                          type="url"
                          value={form.github}
                          onChange={(event) =>
                            updateForm("github", event.target.value)
                          }
                          className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#7566c4] focus:ring-2 focus:ring-violet-100"
                          placeholder="https://github.com/username"
                        />
                      </label>
                      <label className="block text-sm font-medium">
                        LinkedIn <span className="font-normal text-slate-400">(optional)</span>
                        <input
                          type="url"
                          value={form.linkedin}
                          onChange={(event) =>
                            updateForm("linkedin", event.target.value)
                          }
                          className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#7566c4] focus:ring-2 focus:ring-violet-100"
                          placeholder="https://linkedin.com/in/username"
                        />
                      </label>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#6753db] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-[#5844c5] disabled:cursor-wait disabled:opacity-60"
                      >
                        Choose a design
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7566c4]">
                    Then, make it yours
                  </p>
                  <h2 className="mt-2 text-3xl font-bold tracking-tight">
                    Choose your portfolio style
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Pick a polished color direction. Your content and projects
                    stay editable in your portfolio editor.
                  </p>

                  <fieldset className="mt-8 grid gap-4 sm:grid-cols-3">
                    <legend className="sr-only">Portfolio theme</legend>
                    {PORTFOLIO_THEMES.map((theme) => {
                      const isSelected = selectedTheme === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setSelectedTheme(theme.id)}
                          className={`rounded-2xl border-2 p-2 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6753db] ${
                            isSelected
                              ? "border-[#6753db] bg-violet-50 shadow-lg shadow-violet-100"
                              : "border-slate-200 hover:border-violet-300"
                          }`}
                        >
                          <div
                            className="h-28 overflow-hidden rounded-xl p-3"
                            style={{ backgroundColor: theme.heroBackground }}
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className="size-2 rounded-full"
                                style={{ backgroundColor: theme.accentLight }}
                              />
                              <span className="h-1.5 w-10 rounded-full bg-white/25" />
                            </div>
                            <div className="mt-4 h-2 w-3/4 rounded-full bg-white/90" />
                            <div
                              className="mt-2 h-1.5 w-1/2 rounded-full"
                              style={{ backgroundColor: theme.accentLight }}
                            />
                            <div
                              className="mt-4 h-7 w-16 rounded-lg"
                              style={{ backgroundColor: theme.accent }}
                            />
                          </div>
                          <div className="px-2 pb-2 pt-3">
                            <span className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold">
                                {theme.name}
                              </span>
                              {isSelected && (
                                <Check
                                  className="size-4 text-[#6753db]"
                                  aria-label="Selected"
                                />
                              )}
                            </span>
                            <span className="mt-1 block text-xs leading-5 text-slate-500">
                              {theme.description}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </fieldset>

                  {saveError && (
                    <p
                      className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                      role="alert"
                    >
                      {saveError}
                    </p>
                  )}

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                    >
                      <ArrowLeft className="size-4" aria-hidden="true" />
                      Back to profile
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCreatePortfolio()}
                      disabled={isSubmitting || isLoading}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#6753db] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-[#5844c5] disabled:cursor-wait disabled:opacity-60"
                    >
                      {isSubmitting ? "Creating portfolio..." : "Create my portfolio"}
                      <Sparkles className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}