import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  CircleHelp,
  ExternalLink,
  FolderKanban,
  Settings2,
  Sparkles,
} from "lucide-react";
import WorkspaceLayout from "../components/Workspace/WorkspaceLayout";

const HELP_LINKS = [
  {
    title: "Build your portfolio",
    description: "Add your profile, experience, skills, and links.",
    href: "/my-portfolio",
    icon: BookOpen,
  },
  {
    title: "Manage projects",
    description: "Search, add, and organize projects in your portfolio.",
    href: "/my-projects",
    icon: FolderKanban,
  },
  {
    title: "Use Folio AI",
    description: "Generate content and add a GitHub repository.",
    href: "/ai",
    icon: Sparkles,
  },
  {
    title: "Account settings",
    description: "Set notification preferences and find your draft status.",
    href: "/settings",
    icon: Settings2,
  },
];

const FAQS = [
  {
    question: "Will my portfolio information disappear when I refresh?",
    answer:
      "Your editor keeps a draft in this browser as you work. Save Changes saves immediately, and signed-in accounts also sync through the backend when it is available.",
  },
  {
    question: "How do I add a GitHub project?",
    answer:
      "Open Folio AI, choose Attach Repo, enter the GitHub username, and load the public repositories. Select a repository, generate its description, then add it to your portfolio.",
  },
  {
    question: "Why is Folio AI not responding?",
    answer:
      "Folio AI needs the backend server to be running and an AI provider configured in backend/.env. Keep provider keys private and never enter them into portfolio fields.",
  },
  {
    question: "How do I preview my portfolio?",
    answer:
      "Use Preview Portfolio from the editor, or open Preview from the workspace. The preview uses your saved browser draft even if account sync is temporarily unavailable.",
  },
];

export default function HelpSupportPage() {
  const [openQuestion, setOpenQuestion] = useState<number | null>(0);

  return (
    <WorkspaceLayout>
      <div className="flex-1 px-4 py-8 sm:px-8 lg:px-10 xl:px-14">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-folio-purple">
                FolioGenie support
              </p>
              <h1 className="mt-2 text-3xl font-bold text-folio-ink sm:text-4xl">
                Help &amp; Support
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-folio-muted">
                Find a quick guide or an answer to common questions about creating your portfolio.
              </p>
            </div>
            <a
              href="https://github.com/redarashid/PortfolioGenie/issues"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-folio-ink transition hover:border-folio-purple hover:text-folio-purple"
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              Contact us on GitHub
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>

          <section aria-labelledby="help-links-title" className="mt-9">
            <h2 id="help-links-title" className="text-lg font-semibold text-folio-ink">
              Quick guides
            </h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {HELP_LINKS.map(({ title, description, href, icon: Icon }) => (
                <li key={title}>
                  <Link
                    to={href}
                    className="motion-card flex h-full items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-violet-50 text-folio-purple">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-folio-ink">
                        {title}
                      </span>
                      <span className="mt-1 block text-sm leading-5 text-folio-muted">
                        {description}
                      </span>
                    </span>
                    <ArrowRight className="mt-1 size-4 shrink-0 text-folio-muted" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="faq-title" className="mt-10">
            <div className="flex items-center gap-2">
              <CircleHelp className="size-5 text-folio-purple" aria-hidden="true" />
              <h2 id="faq-title" className="text-lg font-semibold text-folio-ink">
                Frequently asked questions
              </h2>
            </div>
            <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5 shadow-sm">
              {FAQS.map(({ question, answer }, index) => {
                const isOpen = openQuestion === index;
                const answerId = `help-answer-${index}`;
                return (
                  <article key={question} className="py-1">
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={answerId}
                        onClick={() =>
                          setOpenQuestion(isOpen ? null : index)
                        }
                        className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-folio-ink"
                      >
                        {question}
                        <ChevronDown
                          className={`size-4 shrink-0 text-folio-muted transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    <div id={answerId} hidden={!isOpen}>
                      <p className="max-w-3xl pb-4 pr-8 text-sm leading-6 text-folio-muted">
                        {answer}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </WorkspaceLayout>
  );
}
