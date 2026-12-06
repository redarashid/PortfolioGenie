import {
  ArrowLeft,
  ArrowDown,
  ArrowUpRight,
  BriefcaseBusiness,
  Code2,
  GraduationCap,
  Globe2,
  Mail,
  MapPin,
  Phone,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import UserAvatar from "../components/common/UserAvatar";
import {
  PORTFOLIO_THEMES,
  SKILL_CATEGORIES,
} from "../components/Portfolio/portfolioData";
import ProjectCover from "../components/Portfolio/ProjectCover";
import ProjectSkills from "../components/Portfolio/ProjectSkills";
import { readPortfolioDraft } from "../components/Portfolio/usePortfolioDraft";
import { readAuthUser } from "../services/auth.service";
import type { SocialLinks } from "../components/Portfolio/types";

const SOCIAL_PROFILES: {
  key: keyof SocialLinks;
  label: string;
}[] = [
  { key: "github", label: "GitHub" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "website", label: "Website" },
  { key: "behance", label: "Behance" },
];

function externalUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function formatDate(value: string): string {
  if (!value) return "";
  const date = new Date(`${value}-01T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(undefined, { month: "short", year: "numeric" });
}

export default function PreviewPage() {
  const draft = readPortfolioDraft();
  const selectedTheme =
    PORTFOLIO_THEMES.find((theme) => theme.id === draft.theme) ||
    PORTFOLIO_THEMES[0];
  const accountUser = readAuthUser();
  const displayName =
    draft.personal.fullName.trim() || accountUser?.name || "Your Name";
  const displayEmail =
    draft.personal.email.trim() || accountUser?.email || "";
  const location = [draft.personal.location, draft.personal.country]
    .filter(Boolean)
    .join(", ");
  const skillGroups = SKILL_CATEGORIES.map((category) => ({
    ...category,
    skills: draft.skills[category.id],
  })).filter((category) => category.skills.length > 0);
  const experiences = draft.experiences.filter(
    (item) => item.jobTitle || item.companyName || item.description,
  );
  const education = draft.education.filter(
    (item) => item.degree || item.institution || item.fieldOfStudy,
  );
  const socialLinks = SOCIAL_PROFILES.flatMap(({ key, label }) => {
    const url = externalUrl(draft.socialLinks[key]);
    return url ? [{ label, url }] : [];
  });

  return (
    <main className="min-h-screen overflow-hidden bg-[#f5f6fb] px-4 py-6 text-[#191a2d] sm:px-7 sm:py-10">
      <div className="pointer-events-none fixed inset-0 -z-0" aria-hidden="true">
        <div
          className="absolute -left-40 top-20 size-96 rounded-full blur-3xl"
          style={{ backgroundColor: selectedTheme.accentSoft }}
        />
        <div className="absolute -right-40 top-[28rem] size-96 rounded-full bg-cyan-100/60 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="grid size-11 place-items-center rounded-2xl text-white shadow-lg shadow-violet-200"
              style={{ backgroundColor: selectedTheme.accent }}
            >
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7368bd]">
                Folio portfolio
              </p>
              <p className="mt-0.5 text-sm font-medium text-slate-500">
                Live preview
              </p>
            </div>
          </div>
          <Link
            to="/my-portfolio"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#302d4d] shadow-sm transition hover:-translate-y-0.5 hover:border-violet-300 hover:text-[#6554dc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6554dc]"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to editor
          </Link>
        </header>

        <section
          className="relative isolate overflow-hidden rounded-[2rem] text-white shadow-2xl shadow-indigo-950/15"
          style={{ backgroundColor: selectedTheme.heroBackground }}
        >
          <div
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="absolute -right-16 -top-40 size-[26rem] rounded-full blur-3xl"
              style={{ backgroundColor: `${selectedTheme.accent}59` }}
            />
            <div className="absolute -bottom-48 left-1/4 size-[28rem] rounded-full bg-cyan-500/20 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(255,255,255,0.07),transparent_30%)]" />
          </div>

          <div className="grid items-center gap-12 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.25fr_0.75fr] lg:px-16 lg:py-16">
            <div>
              <p
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium uppercase tracking-[0.18em]"
                style={{ color: selectedTheme.accentLight }}
              >
                <span className="size-1.5 rounded-full bg-cyan-300" />
                Portfolio · {draft.personal.title || "Developer"}
              </p>
              <p className="mt-8 text-sm font-medium text-white/60">
                Hello, I&apos;m
              </p>
              <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                {displayName}
                <span style={{ color: selectedTheme.accentLight }}>.</span>
              </h1>
              <p
                className="mt-4 text-xl font-medium sm:text-2xl"
                style={{ color: selectedTheme.accentLight }}
              >
                {draft.personal.title || "Developer"}
              </p>
              <p className="mt-6 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                {draft.about.summary ||
                  "Add a short professional summary to introduce your work, your strengths, and what you enjoy building."}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                {displayEmail && (
                  <a
                    href={`mailto:${displayEmail}`}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    style={{
                      backgroundColor: selectedTheme.accentLight,
                      color: selectedTheme.buttonText,
                    }}
                  >
                    <Mail className="size-4" aria-hidden="true" />
                    Get in touch
                  </a>
                )}
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Explore my work
                  <ArrowDown className="size-4" aria-hidden="true" />
                </a>
              </div>

              {(location || draft.personal.phone) && (
                <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-300">
                  {location && (
                    <span className="inline-flex items-center gap-2">
                      <MapPin
                        className="size-4"
                        style={{ color: selectedTheme.accentLight }}
                        aria-hidden="true"
                      />
                      {location}
                    </span>
                  )}
                  {draft.personal.phone && (
                    <a
                      href={`tel:${draft.personal.phone}`}
                      className="inline-flex items-center gap-2 transition hover:text-white"
                    >
                      <Phone
                        className="size-4"
                        style={{ color: selectedTheme.accentLight }}
                        aria-hidden="true"
                      />
                      {draft.personal.phone}
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="relative mx-auto w-full max-w-sm">
              <div
                className="absolute -inset-5 rounded-[2.5rem] border border-white/10 rotate-6"
                aria-hidden="true"
              />
              <div
                className="relative overflow-hidden rounded-[2rem] border border-white/10 p-6 shadow-2xl backdrop-blur-sm sm:p-8"
                style={{ backgroundColor: `${selectedTheme.heroCard}e8` }}
              >
                <div className="flex items-start justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/55">
                    Profile
                  </p>
                  <Code2
                    className="size-5"
                    style={{ color: selectedTheme.accentLight }}
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-8 flex justify-center">
                  <div
                    className="rounded-full p-1.5 shadow-xl shadow-violet-950/40"
                    style={{
                      backgroundImage: `linear-gradient(135deg, ${selectedTheme.accentLight}, ${selectedTheme.accent}, ${selectedTheme.accentSoft})`,
                    }}
                  >
                    <UserAvatar
                      user={{
                        id: accountUser?.id || "portfolio-preview",
                        name: displayName,
                        email: displayEmail,
                        avatarUrl:
                          draft.personal.profileImage || accountUser?.avatarUrl,
                      }}
                      className="size-32 border-4 border-[#25243d] text-4xl"
                    />
                  </div>
                </div>
                <div className="mt-7 text-center">
                  <p className="text-xl font-semibold">{displayName}</p>
                  <p
                    className="mt-1 text-sm"
                    style={{ color: selectedTheme.accentLight }}
                  >
                    {draft.personal.title || "Building thoughtful digital experiences"}
                  </p>
                  {location && (
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-white/55">
                      <MapPin className="size-3.5" aria-hidden="true" />
                      {location}
                    </p>
                  )}
                </div>
                {socialLinks.length > 0 && (
                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                    {socialLinks.map((link) => (
                      <a
                        key={link.label}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/75 transition hover:border-violet-200 hover:text-white"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section id="projects" className="scroll-mt-8 py-16 sm:py-20">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: selectedTheme.accent }}
              >
                Selected work
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Projects I&apos;m proud of
              </h2>
            </div>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600">
              {String(draft.projects.length).padStart(2, "0")} projects
            </span>
          </div>

          {draft.projects.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2">
              {draft.projects.map((project, index) => {
                const url = externalUrl(project.url);
                return (
                  <article
                    key={project.id}
                    className="group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-950/5 sm:p-8"
                  >
                    <div
                      className="absolute -right-12 -top-12 size-40 rounded-full bg-violet-100/70 blur-2xl transition group-hover:bg-violet-200/80"
                      aria-hidden="true"
                    />
                    <div className="relative flex items-start justify-between gap-4">
                      <span
                        className="grid size-12 place-items-center rounded-2xl"
                        style={{
                          backgroundColor: selectedTheme.accentSoft,
                          color: selectedTheme.accent,
                        }}
                      >
                        <Code2 className="size-5" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-semibold tracking-widest text-slate-300">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="relative mt-7">
                      <h3 className="text-xl font-semibold tracking-tight text-[#23213b]">
                        {project.name}
                      </h3>
                      {project.language && (
                        <span className="mt-3 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                          {project.language}
                        </span>
                      )}
                      <div className="mt-5">
                        <ProjectCover
                          projectName={project.name}
                          repositoryUrl={project.url}
                          accentColor={selectedTheme.accent}
                          accentBackground={selectedTheme.accentSoft}
                        />
                        <ProjectSkills
                          skills={project.skills}
                          accentColor={selectedTheme.accent}
                          accentBackground={selectedTheme.accentSoft}
                        />
                      </div>
                      {url && (
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold transition hover:underline"
                          style={{ color: selectedTheme.accent }}
                        >
                          Explore project
                          <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center">
              <span
                className="mx-auto grid size-14 place-items-center rounded-2xl"
                style={{
                  backgroundColor: selectedTheme.accentSoft,
                  color: selectedTheme.accent,
                }}
              >
                <Code2 className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">Your best work goes here</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Add a few projects to show how you turn ideas into useful,
                well-crafted products.
              </p>
              <Link
                to="/my-portfolio#projects"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold hover:underline"
                style={{ color: selectedTheme.accent }}
              >
                Add your first project
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>

        {skillGroups.length > 0 && (
          <section className="border-t border-slate-200/80 py-16 sm:py-20">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-[0.2em]"
                  style={{ color: selectedTheme.accent }}
                >
                  My toolkit
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                  Skills &amp; technologies
                </h2>
                <p className="mt-4 max-w-md text-sm leading-7 text-slate-600">
                  The tools and strengths I bring to each project, from the
                  first idea to the final details.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {skillGroups.map((group) => (
                  <div
                    key={group.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <h3 className="text-sm font-semibold text-[#302d4d]">
                      {group.label}
                    </h3>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {group.skills.map((skill) => (
                        <li
                          key={skill}
                          className="rounded-lg px-3 py-1.5 text-xs font-medium"
                          style={{
                            backgroundColor: selectedTheme.accentSoft,
                            color: selectedTheme.accent,
                          }}
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {(experiences.length > 0 || education.length > 0) && (
          <section className="grid gap-12 border-t border-slate-200/80 py-16 sm:py-20 lg:grid-cols-2">
            {experiences.length > 0 && (
              <div>
                <div className="mb-7 flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl bg-[#e9f8f6] text-[#168c82]">
                    <BriefcaseBusiness className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#168c82]">
                      Career
                    </p>
                    <h2 className="text-2xl font-bold">Experience</h2>
                  </div>
                </div>
                <ol className="space-y-4 border-l border-slate-200 pl-5">
                  {experiences.map((item) => {
                    const start = formatDate(item.startDate);
                    const end = item.currentlyWorking
                      ? "Present"
                      : formatDate(item.endDate);
                    const dates = [start, end].filter(Boolean).join(" — ");
                    return (
                      <li key={item.id} className="relative">
                        <span className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full border-2 border-white bg-[#168c82] shadow-[0_0_0_1px_#168c82]" />
                        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                          {dates && (
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              {dates}
                            </p>
                          )}
                          <h3 className="mt-2 font-semibold text-[#302d4d]">
                            {item.jobTitle || item.companyName}
                          </h3>
                          {item.jobTitle && item.companyName && (
                            <p                             className="mt-1 text-sm"
                            style={{ color: selectedTheme.accent }}>
                              {item.companyName}
                              {item.employmentType && ` · ${item.employmentType}`}
                            </p>
                          )}
                          {item.description && (
                            <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">
                              {item.description}
                            </p>
                          )}
                        </article>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            {education.length > 0 && (
              <div>
                <div className="mb-7 flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl bg-[#fff4e8] text-[#c87822]">
                    <GraduationCap className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c87822]">
                      Learning
                    </p>
                    <h2 className="text-2xl font-bold">Education</h2>
                  </div>
                </div>
                <div className="space-y-4">
                  {education.map((item) => {
                    const years = [item.startYear, item.graduationYear]
                      .filter(Boolean)
                      .join(" — ");
                    return (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-semibold text-[#302d4d]">
                              {item.degree || item.fieldOfStudy}
                            </h3>
                            {item.institution && (
                              <p                               className="mt-1 text-sm"
                              style={{ color: selectedTheme.accent }}>
                                {item.institution}
                              </p>
                            )}
                          </div>
                          {years && (
                            <span className="shrink-0 rounded-full bg-[#fff4e8] px-3 py-1 text-xs font-medium text-[#a9631c]">
                              {years}
                            </span>
                          )}
                        </div>
                        {item.fieldOfStudy && item.degree && (
                          <p className="mt-2 text-sm text-slate-500">
                            {item.fieldOfStudy}
                          </p>
                        )}
                        {item.description && (
                          <p className="mt-3 text-sm leading-6 text-slate-600">
                            {item.description}
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        <footer
          className="overflow-hidden rounded-[2rem] px-6 py-10 text-white sm:px-10 sm:py-12"
          style={{ backgroundColor: selectedTheme.heroBackground }}
        >
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: selectedTheme.accentLight }}
              >
                Let&apos;s connect
              </p>
              <h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">
                Have a good idea? Let&apos;s make it real.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
                I&apos;m always glad to connect with people building thoughtful
                things.
              </p>
            </div>
            {displayEmail && (
              <a
                href={`mailto:${displayEmail}`}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:brightness-110"
                style={{
                  backgroundColor: selectedTheme.accentLight,
                  color: selectedTheme.buttonText,
                }}
              >
                <Mail className="size-4" aria-hidden="true" />
                {displayEmail}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            )}
          </div>
          <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
            <p className="text-xs text-white/45">
              © {new Date().getFullYear()} {displayName}
            </p>
            <div className="flex flex-wrap gap-4">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-white/65 transition hover:text-white"
                >
                  <Globe2 className="size-3.5" aria-hidden="true" />
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
