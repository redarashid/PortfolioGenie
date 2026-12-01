import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { generateAiContent } from "../../services/ai.service";
import AboutSection from "./AboutSection";
import PersonalInfoSection from "./PersonalInfoSection";
import ProfileCompletion from "./ProfileCompletion";
import SaveBar from "./SaveBar";
import SkillsSection from "./SkillsSection";
import WorkExperienceSection from "./WorkExperience";
import EducationSection from "./EducationSection";
import {
  TOTAL_SECTIONS,
  countCompletedSections,
  getErrors,
} from "./portfolioData";
import { usePortfolioDraft } from "./usePortfolioDraft";
import SocialLinksSection from "./SocialLinksSection";
import SectionCard from "./SectionCard";
import { FolderIcon } from "../Workspace/icons";
import { addNotification } from "../../services/notification.service";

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
    saveNow,
  } = usePortfolioDraft();
  const [showErrors, setShowErrors] = useState(false);
  const [aiError, setAiError] = useState("");
  const [isGeneratingBio, setIsGeneratingBio] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const navigate = useNavigate();

  // Required-field errors only appear after the first "Save Changes" click.
  const errors = showErrors ? getErrors(draft) : {};
  const completed = countCompletedSections(draft);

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
        experience: draft.experiences.map(({ jobTitle, companyName, description }) => ({
          jobTitle,
          companyName,
          description,
        })),
      });
      const summary = await generateAiContent("bio", content);
      updateAbout({ summary });
    } catch (error) {
      setAiError(
        error instanceof Error ? error.message : "Unable to generate your summary.",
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

  const handleRemoveProject = async (id: string, name: string) => {
    const result = await removeProject(id);
    if (!result.ok) {
      setSaveError(result.message);
      return;
    }

    const notice = addNotification("Project removed", `${name} was removed from your portfolio.`);
    if (!notice.ok) {
      setSaveError(`Project removed, but its notification could not be saved: ${notice.message}`);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex-1 px-4 pt-8 pb-12 sm:px-8 lg:px-10 xl:px-14">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-4xl font-bold text-folio-ink lg:text-5xl">
              My Portfolio
            </h1>
            <p className="mt-3 text-sm text-folio-ink">
              Fill in your information to build your professional portfolio.
            </p>
          </div>
          <ProfileCompletion completed={completed} total={TOTAL_SECTIONS} />
        </div>

        <div className="mt-8 flex flex-col gap-8">
          {syncError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              Your draft is saved on this device, but account sync failed: {syncError}
            </p>
          )}
          {storageError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {storageError}
            </p>
          )}
          {saveMessage && (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
              {saveMessage}
            </p>
          )}
          {saveError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {saveError}
            </p>
          )}
          {aiError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {aiError}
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
            id="projects"
            icon={<FolderIcon className="size-6" />}
            title="Projects"
            description="Projects imported from GitHub and ready to showcase."
          >
            {draft.projects.length ? (
              <ul className="space-y-5">
                {draft.projects.map((project) => (
                  <li
                    key={project.id}
                    className="rounded-xl border border-gray-200 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-folio-ink">
                          {project.name}
                        </h3>
                        <p className="mt-1 text-sm text-folio-muted">
                          {project.language || "Language not specified"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleRemoveProject(project.id, project.name)}
                        className="text-sm font-medium text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                    <label className="mt-4 block text-sm font-medium text-folio-ink">
                      Project description
                      <textarea
                        value={project.description}
                        onChange={(event) =>
                          updateProject(project.id, {
                            description: event.target.value,
                          })
                        }
                        rows={3}
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-folio-purple focus:outline-none"
                      />
                    </label>
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-block text-sm font-medium text-folio-purple underline"
                    >
                      View repository
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-folio-muted">
                No projects yet. Open Folio AI and choose a GitHub repository to
                add one.
              </p>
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
