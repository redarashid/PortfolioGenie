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

export default function MyPortfolio() {
  const {
    draft,
    lastSaved,
    syncError,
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
    updateSocialLinks,
    saveNow,
  } = usePortfolioDraft();
  const [showErrors, setShowErrors] = useState(false);
  const [aiError, setAiError] = useState("");
  const [isGeneratingBio, setIsGeneratingBio] = useState(false);
  const navigate = useNavigate();

  // Required-field errors only appear after the first "Save Changes" click.
  const errors = showErrors ? getErrors(draft) : {};
  const completed = countCompletedSections(draft);

  const handleSave = () => {
    setShowErrors(true);
    saveNow();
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

  const handlePreview = () => {
    void saveNow();
    navigate("/preview");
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
              {syncError}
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
      />
    </div>
  );
}
