import { useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Code2,
  ExternalLink,
  ImagePlus,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { generateAiContent } from "../../services/ai.service";
import AboutSection from "./AboutSection";
import PersonalInfoSection from "./PersonalInfoSection";
import ProfileCompletion from "./ProfileCompletion";
import SaveBar from "./SaveBar";
import SkillsSection from "./SkillsSection";
import WorkExperienceSection from "./WorkExperience";
import EducationSection from "./EducationSection";
import {
  emptyDraft,
  TOTAL_SECTIONS,
  countCompletedSections,
  getErrors,
} from "./portfolioData";
import { usePortfolioDraft } from "./usePortfolioDraft";
import SocialLinksSection from "./SocialLinksSection";
import SectionCard from "./SectionCard";
import { FolderIcon } from "../Workspace/icons";
import { addNotification } from "../../services/notification.service";
import ProjectSkills from "./ProjectSkills";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read the selected image."));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

async function compressImageFile(
  file: File,
  maxWidth = 1200,
  maxHeight = 800,
  quality = 0.82
): Promise<string> {
  const rawDataUrl = await readFileAsDataUrl(file);
  if (file.type === "image/svg+xml" || file.type === "image/gif") {
    return rawDataUrl;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";
      resolve(canvas.toDataURL(outputType, quality));
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

function parseProjectSkills(value: string): string[] {
  const seen = new Set<string>();
  return value
    .split(",")
    .map((skill) => skill.trim())
    .filter((skill) => {
      const normalized = skill.toLowerCase();
      if (!skill || seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    });
}

function ProjectSkillsInput({
  skills,
  onChange,
}: {
  skills: string[];
  onChange: (skills: string[]) => void;
}) {
  const [value, setValue] = useState(() => skills.join(", "));

  const saveSkills = () => {
    const parsedSkills = parseProjectSkills(value);
    setValue(parsedSkills.join(", "));
    if (
      parsedSkills.length !== skills.length ||
      parsedSkills.some((skill, index) => skill !== skills[index])
    ) {
      onChange(parsedSkills);
    }
  };

  return (
    <label className='mt-5 block text-sm font-semibold text-folio-ink'>
      Skills used
      <input
        type='text'
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onBlur={saveSkills}
        placeholder='e.g. React, TypeScript, Tailwind CSS'
        className='mt-2 w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-folio-purple focus:ring-4 focus:ring-violet-100'
      />
      <span className='mt-1.5 block text-xs font-normal text-slate-500'>
        Separate skills with commas.
      </span>
    </label>
  );
}

export default function MyPortfolio() {
  const {
    draft,
    lastSaved,
    syncError,
    storageError,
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
    updateSocialLinks,
    replaceDraft,
    saveDraft,
    saveNow,
  } = usePortfolioDraft();
  const [showErrors, setShowErrors] = useState(false);
  const [aiError, setAiError] = useState("");
  const [imageError, setImageError] = useState("");
  const [isGeneratingBio, setIsGeneratingBio] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const navigate = useNavigate();

  // Required-field errors only appear after the first "Save Changes" click.
  const errors = showErrors ? getErrors(draft) : {};
  const completed = countCompletedSections(draft);

  const handleProjectImageUpload = async (
    projectId: string,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setImageError("");
    if (!file.type.startsWith("image/")) {
      setImageError("Please choose a valid image file (PNG, JPG, WEBP, etc.).");
      return;
    }

    try {
      const processedImage = await compressImageFile(file);
      updateProject(projectId, { image: processedImage });
    } catch (err) {
      setImageError(
        err instanceof Error
          ? err.message
          : "Could not attach the selected image."
      );
    }
  };

  const handleSave = async () => {
    setShowErrors(true);
    setIsSaving(true);
    try {
      const result = await saveNow();
      setSaveMessage(result.ok ? result.message : "");
      setSaveError(result.ok ? "" : result.message);
      if (result.ok) {
        const notice = addNotification("Portfolio saved", result.message);
        if (!notice.ok) {
          setSaveMessage(`${result.message} Notification could not be saved.`);
        }
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleGenerateAbout = async () => {
    setAiError("");
    setIsGeneratingBio(true);
    try {
      const content = JSON.stringify({
        name: draft.personal.fullName,
        title: draft.personal.title,
        objective: draft.about.objective,
        skills: Object.values(draft.skills).flat(),
        experience: draft.experiences.map(
          ({ jobTitle, companyName, description }) => ({
            jobTitle,
            companyName,
            description,
          })
        ),
      });
      const summary = await generateAiContent("bio", content);
      updateAbout({ summary });
    } catch (error) {
      setAiError(
        error instanceof Error
          ? error.message
          : "Unable to generate your summary."
      );
    } finally {
      setIsGeneratingBio(false);
    }
  };

  const handlePreview = async () => {
    setIsSaving(true);
    try {
      const result = await saveNow();
      setSaveMessage(result.ok ? result.message : "");
      setSaveError(result.ok ? "" : result.message);
      if (result.ok) {
        const notice = addNotification("Portfolio saved", result.message);
        if (!notice.ok) {
          setSaveMessage(`${result.message} Notification could not be saved.`);
        }
        navigate("/preview");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleStartOver = async () => {
    const confirmed = window.confirm(
      "Start a new portfolio? This clears all saved portfolio details and projects. If you are signed in, the empty portfolio will also be synced to your account."
    );
    if (!confirmed) return;

    setShowErrors(false);
    setSaveMessage("");
    setSaveError("");
    setImageError("");
    setIsResetting(true);
    setIsSaving(true);
    replaceDraft(emptyDraft);
    try {
      const result = await saveDraft(emptyDraft);
      setSaveMessage(result.ok ? result.message : "");
      setSaveError(result.ok ? "" : result.message);
      if (result.ok) {
        const notice = addNotification("Portfolio reset", result.message);
        if (!notice.ok) {
          setSaveMessage(`${result.message} ${notice.message || ""}`);
        }
      }
    } finally {
      setIsResetting(false);
      setIsSaving(false);
    }
  };

  const handleRemoveProject = async (id: string, name: string) => {
    const result = await removeProject(id);
    if (!result.ok) {
      setSaveError(result.message);
      return;
    }

    const notice = addNotification(
      "Project removed",
      `${name} was removed from your portfolio.`
    );
    if (!notice.ok) {
      setSaveError(
        `Project removed, but its notification could not be saved: ${notice.message}`
      );
    }
  };

  return (
    <div className='flex flex-1 flex-col bg-gradient-to-b from-slate-50/80 via-white to-white'>
      <div className='flex-1 px-4 pt-6 pb-12 sm:px-8 sm:pt-8 lg:px-10 xl:px-14'>
        <section className='relative isolate overflow-hidden rounded-[2rem] border border-violet-100 bg-gradient-to-br from-white via-violet-50/70 to-indigo-50/80 p-6 shadow-sm sm:p-8'>
          <div
            className='pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-violet-200/30 blur-3xl'
            aria-hidden='true'
          />
          <div className='relative flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between'>
            <div className='max-w-2xl'>
              <p className='inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white/80 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-folio-purple'>
                <Sparkles className='size-3.5' aria-hidden='true' />
                Portfolio builder
              </p>
              <h1 className='mt-4 text-3xl font-bold tracking-tight text-folio-ink sm:text-4xl lg:text-5xl'>
                My Portfolio
              </h1>
              <p className='mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base'>
                Shape your experience, skills, and projects into a portfolio
                that tells your professional story.
              </p>
              <div className='mt-5 flex flex-wrap items-center gap-3'>
                <button
                  type='button'
                  onClick={() => void handleStartOver()}
                  disabled={isSaving || isResetting}
                  className='inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white/80 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-50 disabled:cursor-wait disabled:opacity-60'
                >
                  <RotateCcw className='size-4' aria-hidden='true' />
                  {isResetting ? "Clearing..." : "Start over"}
                </button>
                <span className='text-xs font-medium text-slate-500'>
                  Your changes are saved as you work
                </span>
              </div>
            </div>
            <ProfileCompletion completed={completed} total={TOTAL_SECTIONS} />
          </div>
        </section>

        <div className='mt-7 flex flex-col gap-6'>
          {syncError && (
            <p
              className='rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
              role='alert'
            >
              Your draft is saved on this device, but account sync failed:{" "}
              {syncError}
            </p>
          )}
          {storageError && (
            <p
              className='rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
              role='alert'
            >
              {storageError}
            </p>
          )}
          {saveMessage && (
            <p
              className='rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800'
              role='status'
            >
              {saveMessage}
            </p>
          )}
          {saveError && (
            <p
              className='rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
              role='alert'
            >
              {saveError}
            </p>
          )}
          {aiError && (
            <p
              className='rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
              role='alert'
            >
              {aiError}
            </p>
          )}
          {imageError && (
            <p
              className='rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
              role='alert'
            >
              {imageError}
            </p>
          )}
          <PersonalInfoSection
            values={draft.personal}
            errors={errors}
            onChange={updatePersonal}
          />
          <AboutSection
            values={draft.about}
            errors={errors}
            onChange={updateAbout}
            onGenerate={handleGenerateAbout}
            isGenerating={isGeneratingBio}
          />
          <SkillsSection
            skills={draft.skills}
            onAdd={addSkill}
            onRemove={removeSkill}
          />
          <WorkExperienceSection
            experiences={draft.experiences}
            onAdd={addExperience}
            onUpdate={updateExperience}
            onRemove={removeExperience}
          />
          <EducationSection
            education={draft.education}
            onAdd={addEducation}
            onUpdate={updateEducation}
            onRemove={removeEducation}
          />
          <SectionCard
            id='projects'
            icon={<FolderIcon className='size-6' />}
            title='Projects'
            description='Projects imported from GitHub and ready to showcase.'
          >
            {draft.projects.length ? (
              <ul className='space-y-5'>
                {draft.projects.map((project) => (
                  <li
                    key={project.id}
                    className='rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-violet-50/50 p-5 shadow-sm'
                  >
                    <div className='flex flex-wrap items-start gap-3'>
                      <span className='grid size-10 shrink-0 place-items-center rounded-xl bg-violet-100 text-folio-purple'>
                        <Code2 className='size-5' aria-hidden='true' />
                      </span>
                      <div className='min-w-0 flex-1'>
                        <h3 className='truncate font-semibold text-folio-ink'>
                          {project.name}
                        </h3>
                        <p className='mt-1 text-xs text-folio-muted'>
                          {project.language || "Language not specified"}
                        </p>
                      </div>
                      <button
                        type='button'
                        onClick={() =>
                          void handleRemoveProject(project.id, project.name)
                        }
                        aria-label={`Remove ${project.name}`}
                        className='rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600'
                      >
                        <Trash2 className='size-4' aria-hidden='true' />
                      </button>
                    </div>

                    <div className='mt-5 rounded-xl border border-slate-200/90 bg-white/90 p-4'>
                      <div className='flex flex-wrap items-center justify-between gap-2'>
                        <span className='text-sm font-semibold text-folio-ink'>
                          Project image
                        </span>
                        <div className='flex items-center gap-2'>
                          <label className='inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-folio-purple transition hover:bg-violet-100'>
                            <ImagePlus
                              className='size-3.5'
                              aria-hidden='true'
                            />
                            <span>
                              {project.image ? "Change image" : "Upload image"}
                            </span>
                            <input
                              type='file'
                              accept='image/*'
                              onChange={(event) =>
                                void handleProjectImageUpload(project.id, event)
                              }
                              className='sr-only'
                            />
                          </label>
                          {project.image && (
                            <button
                              type='button'
                              onClick={() =>
                                updateProject(project.id, { image: "" })
                              }
                              className='rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100'
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>

                      {project.image && (
                        <div className='mt-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50'>
                          <img
                            src={project.image}
                            alt={`${project.name} preview`}
                            className='max-h-52 w-full object-cover'
                          />
                        </div>
                      )}

                      <label className='mt-3 block text-xs font-medium text-slate-600'>
                        Or paste an image URL
                        <input
                          type='text'
                          value={project.image || ""}
                          onChange={(event) =>
                            updateProject(project.id, {
                              image: event.target.value,
                            })
                          }
                          placeholder='https://example.com/project-screenshot.png'
                          className='mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-folio-purple focus:ring-4 focus:ring-violet-100'
                        />
                      </label>
                    </div>

                    <label className='mt-5 block text-sm font-semibold text-folio-ink'>
                      Project description
                      <textarea
                        value={project.description}
                        onChange={(event) =>
                          updateProject(project.id, {
                            description: event.target.value,
                          })
                        }
                        rows={3}
                        className='mt-2 w-full resize-y rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-folio-purple focus:ring-4 focus:ring-violet-100'
                      />
                    </label>
                    <ProjectSkillsInput
                      key={JSON.stringify([project.id, project.skills])}
                      skills={project.skills}
                      onChange={(skills) =>
                        updateProject(project.id, { skills })
                      }
                    />
                    <ProjectSkills skills={project.skills} />
                    <a
                      href={project.url}
                      target='_blank'
                      rel='noreferrer'
                      className='mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-folio-purple transition hover:text-violet-800 hover:underline'
                    >
                      View repository
                      <ExternalLink className='size-3.5' aria-hidden='true' />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <div className='rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-8 text-center'>
                <p className='text-sm font-medium text-folio-ink'>
                  No projects added yet
                </p>
                <p className='mt-1 text-sm text-folio-muted'>
                  Import a GitHub repository from Folio AI to showcase your work
                  here.
                </p>
                <button
                  type='button'
                  onClick={() => navigate("/ai?attachRepo=1")}
                  className='mt-4 inline-flex items-center gap-2 rounded-xl bg-folio-purple px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110'
                >
                  Import a project
                  <ArrowUpRight className='size-4' aria-hidden='true' />
                </button>
              </div>
            )}
          </SectionCard>
          <SocialLinksSection
            values={draft.socialLinks}
            onChange={updateSocialLinks}
          />
        </div>
      </div>

      <SaveBar
        lastSaved={lastSaved}
        onSave={handleSave}
        onPreview={handlePreview}
        isSaving={isSaving}
        saveMessage={saveMessage}
      />
    </div>
  );
}
