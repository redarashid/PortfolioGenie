import { Link } from "react-router-dom";
import { ArrowRight, Check, Eye, FolderGit2, UserRound } from "lucide-react";
import { usePortfolioDraft } from "../Portfolio/usePortfolioDraft";
import {
  countCompletedSections,
  getErrors,
  TOTAL_SECTIONS,
} from "../Portfolio/portfolioData";

const STEPS = [
  {
    title: "Complete your profile",
    description: "Add your name, role, summary, skills, and experience.",
    href: "/my-portfolio#personal-info",
    icon: UserRound,
  },
  {
    title: "Add your projects",
    description: "Choose GitHub repositories to showcase in your portfolio.",
    icon: FolderGit2,
  },
  {
    title: "Preview your portfolio",
    description: "See how your saved information looks as a portfolio.",
    href: "/preview",
    icon: Eye,
  },
];

export default function GetStarted() {
  const { draft, isLoading } = usePortfolioDraft();
  const completedSections = countCompletedSections(draft);
  const progress = Math.round((completedSections / TOTAL_SECTIONS) * 100);
  const errors = getErrors(draft);
  const hasRequiredProfile = !(
    errors.fullName ||
    errors.title ||
    errors.email ||
    errors.summary
  );

  const steps = STEPS.map((step, index) => {
    const complete =
      index === 0 ? hasRequiredProfile : index === 1 ? draft.projects.length > 0 : false;
    return {
      ...step,
      complete,
      href:
        step.href ||
        (draft.projects.length ? "/my-projects" : "/ai?attachRepo=1"),
      action:
        index === 1
          ? draft.projects.length
            ? "Manage projects"
            : "Import from GitHub"
          : index === 2
            ? "Open preview"
            : "Edit profile",
    };
  });

  return (
    <section className="home-getstarted bg-[#2a2341] px-6 pb-16 text-white lg:px-8">
      <div className="mx-auto max-w-6xl rounded-3xl border border-white/10 bg-[#322a49] p-6 sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#a08cf5]">
              Your workspace
            </p>
            <h2 className="mt-2 text-3xl font-bold">Get started</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#b7afd2]">
              Build your portfolio with your information and projects, then preview the result.
            </p>
          </div>
          <Link
            to="/my-portfolio"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#c2b7ff] hover:text-white"
          >
            Open portfolio editor <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 rounded-2xl bg-black/20 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">Portfolio profile</p>
              <p className="mt-1 text-sm text-[#b7afd2]">
                {isLoading
                  ? "Loading your saved draft..."
                  : `${completedSections} of ${TOTAL_SECTIONS} sections complete`}
              </p>
            </div>
            <span className="text-sm font-semibold text-[#c2b7ff]">
              {isLoading ? "—" : `${progress}%`}
            </span>
          </div>
          <div
            className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-label="Portfolio profile completion"
            aria-valuenow={isLoading ? 0 : progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#7c5cff] to-[#38c7b5] transition-[width]"
              style={{ width: `${isLoading ? 0 : progress}%` }}
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#b7afd2]">
            <span>{draft.projects.length} {draft.projects.length === 1 ? "project" : "projects"}</span>
            <span>{Object.values(draft.skills).reduce((total, skills) => total + skills.length, 0)} skills</span>
          </div>
        </div>

        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {steps.map(({ title, description, href, icon: Icon, complete, action }) => (
            <li
              key={title}
              className="motion-card flex flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-5"
            >
              <span className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-[#7c5cff]/20 text-[#c2b7ff]">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {complete && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300">
                    <Check className="size-4" aria-hidden="true" />
                    Done
                  </span>
                )}
              </span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-[#b7afd2]">{description}</p>
              <Link
                to={href}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#c2b7ff] hover:text-white"
              >
                {action} <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
