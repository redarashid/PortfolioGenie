import { useEffect, useState } from "react";
import type { FormEvent } from "react";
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
  Send,
} from "lucide-react";
import { Link } from "react-router-dom";
import UserAvatar from "../components/common/UserAvatar";
import ThemeToggle from "../components/common/ThemeMode";
import ScrollReveal from "../components/Landing/ScrollReveal";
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

function useTypewriterText(text: string): string {
  const [typedText, setTypedText] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? text : "",
  );

  useEffect(() => {
    const characters = Array.from(text);
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      characters.length === 0
    ) return;

    let index = 0;
    const intervalId = window.setInterval(() => {
      index += 1;
      setTypedText(characters.slice(0, index).join(""));
      if (index >= characters.length) window.clearInterval(intervalId);
    }, 55);

    return () => window.clearInterval(intervalId);
  }, [text]);

  return typedText;
}

export default function PreviewPage() {
  const draft = readPortfolioDraft();
  const selectedTheme =
    PORTFOLIO_THEMES.find((theme) => theme.id === draft.theme) ||
    PORTFOLIO_THEMES[0];
  const accountUser = readAuthUser();
  const displayName =
    draft.personal.fullName.trim() || accountUser?.name || "Your Name";
  const displayTitle = draft.personal.title || "Developer";
  const typedTitle = useTypewriterText(displayTitle);
  const displayEmail =
    draft.personal.email.trim() || accountUser?.email || "";
  const [contactStatus, setContactStatus] = useState("");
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
  const projects = draft.projects.filter(
    (project) => project.name.trim() || project.description.trim(),
  );
  const navigation = [
    ...(projects.length > 0 ? [{ label: "Work", href: "#projects" }] : []),
    ...(skillGroups.length > 0 ? [{ label: "Expertise", href: "#skills" }] : []),
    ...(experiences.length + education.length > 0
      ? [{ label: "Journey", href: "#journey" }]
      : []),
    { label: "Contact", href: "#contact" },
  ];

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const recipient = displayEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
      setContactStatus(
        "Add a valid email address to your portfolio details to use this form.",
      );
      return;
    }

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const senderEmail = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const subject = `Portfolio inquiry from ${name}`;
    const body = `Name: ${name}\nEmail: ${senderEmail}\n\n${message}`;

    window.location.assign(
      `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    );
    setContactStatus("Your email app should open with the message ready to send.");
  };

  return (
    <main className="portfolio-fullscreen min-h-screen bg-[#171a22] px-4 py-6 text-white sm:px-7 sm:py-10">
      <div
        className="portfolio-side-canvas pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="portfolio-side-orb portfolio-side-orb-left absolute -left-48 top-16 size-[34rem] rounded-full blur-3xl"
          style={{ backgroundColor: `${selectedTheme.accent}55` }}
        />
        <div
          className="portfolio-side-orb portfolio-side-orb-right absolute -right-52 top-[35rem] size-[38rem] rounded-full blur-3xl"
          style={{ backgroundColor: `${selectedTheme.accentLight}36` }}
        />
        {Array.from({ length: 48 }, (_, index) => {
          const size = index % 9 === 0 ? 4 : index % 3 === 0 ? 3 : 2;
          return (
            <span
              key={index}
              className="portfolio-particle absolute rounded-full"
              style={{
                left: `${(index * 43 + 7) % 100}%`,
                top: `${(index * 67 + 13) % 100}%`,
                width: size,
                height: size,
                animationDelay: `${-((index * 5) % 17)}s`,
                animationDuration: `${9 + (index % 9)}s`,
                backgroundColor: selectedTheme.accentLight,
                boxShadow: `0 0 ${size * 6}px ${selectedTheme.accent}`,
              }}
            />
          );
        })}
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1600px]">
        <header className="portfolio-nav-enter sticky top-3 z-20 mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#171a22]/85 px-4 py-3 shadow-lg shadow-black/20 backdrop-blur-xl sm:px-5">
          <div className="flex items-center gap-3">
            <span
              className="grid size-10 place-items-center rounded-xl text-white shadow-lg"
              style={{ backgroundColor: selectedTheme.accent }}
            >
              <Code2 className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold tracking-tight text-white">
                {displayName}
              </p>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-400">
                Portfolio
              </p>
            </div>
          </div>
          <nav
            aria-label="Portfolio sections"
            className="order-3 flex w-full items-center justify-center gap-5 overflow-x-auto sm:order-none sm:w-auto sm:gap-7"
          >
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap py-1 text-xs font-semibold text-slate-300 transition hover:text-white sm:text-sm"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <ThemeToggle className="text-white" />
          <Link
            to="/my-portfolio"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Back to editor</span>
            <span className="sm:hidden">Edit</span>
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
              className="portfolio-hero-orb absolute -right-16 -top-40 size-[26rem] rounded-full blur-3xl"
              style={{ backgroundColor: `${selectedTheme.accent}59` }}
            />
            <div className="absolute -bottom-48 left-1/4 size-[28rem] rounded-full bg-cyan-500/20 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(255,255,255,0.07),transparent_30%)]" />
          </div>

          <div
            className="portfolio-particles pointer-events-none absolute inset-0 z-0 overflow-hidden"
            aria-hidden="true"
          >
            {Array.from({ length: 72 }, (_, index) => {
              const size = index % 8 === 0 ? 4 : index % 3 === 0 ? 3 : 2;
              return (
                <span
                  key={index}
                  className="portfolio-particle absolute rounded-full"
                  style={{
                    left: `${(index * 47 + 11) % 100}%`,
                    top: `${(index * 73 + 17) % 100}%`,
                    width: size,
                    height: size,
                    animationDelay: `${-((index * 3) % 13)}s`,
                    animationDuration: `${8 + (index % 8)}s`,
                    backgroundColor: selectedTheme.accentLight,
                    boxShadow: `0 0 ${size * 5}px ${selectedTheme.accent}`,
                  }}
                />
              );
            })}
          </div>

          <div className="relative z-10 grid items-center gap-12 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.25fr_0.75fr] lg:px-16 lg:py-16">
            <div className="portfolio-hero-copy">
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
              <h1 className="mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
                {displayName}
                <span style={{ color: selectedTheme.accentLight }}>.</span>
              </h1>
              <p
                className="mt-4 text-xl font-medium sm:text-2xl"
                style={{ color: selectedTheme.accentLight }}
              >
                <span className="sr-only">{displayTitle}</span>
                <span aria-hidden="true">
                  {typedTitle}
                  <span
                    className="portfolio-typewriter-cursor ml-1 inline-block w-0.5 align-[-0.08em]"
                    style={{ backgroundColor: selectedTheme.accentLight }}
                  />
                </span>
              </p>
              <p className="mt-6 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                {draft.about.summary ||
                  "Add a short professional summary to introduce your work, your strengths, and what you enjoy building."}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white/75">
                  {String(projects.length).padStart(2, "0")} selected projects
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white/75">
                  {String(skillGroups.reduce((total, group) => total + group.skills.length, 0)).padStart(2, "0")} skills
                </span>
              </div>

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

            <div className="portfolio-hero-card relative mx-auto w-full max-w-sm">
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
                <div className="relative mx-auto mt-8 flex size-44 items-center justify-center">
                  <span
                    className="portfolio-avatar-orbit absolute inset-0 rounded-full border border-dashed border-white/20"
                    aria-hidden="true"
                  />
                  <span
                    className="portfolio-avatar-orbit portfolio-avatar-orbit-reverse absolute inset-2 rounded-full border border-white/10"
                    aria-hidden="true"
                  />
                  <div
                    className="relative rounded-full p-1.5 shadow-xl shadow-violet-950/40"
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
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Projects I&apos;m proud of
              </h2>
            </div>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600">
              {String(projects.length).padStart(2, "0")} projects
            </span>
          </div>

          {projects.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, index) => {
                const demoUrl = externalUrl(project.demoUrl || "");
                const repositoryUrl = externalUrl(project.url);
                return (
                  <ScrollReveal
                    key={project.id}
                    delay={Math.min(index * 100, 400)}
                  >
                    <article
                      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#1b1e27] shadow-lg shadow-black/15 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-2xl hover:shadow-black/25"
                    >
                      <div className="relative p-3 sm:p-4">
                        <div className="relative overflow-hidden rounded-2xl">
                          <ProjectCover
                            projectName={project.name}
                            image={project.image}
                            accentColor={selectedTheme.accent}
                            accentBackground={selectedTheme.accentSoft}
                          />
                          <div
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-slate-950/20"
                            aria-hidden="true"
                          />
                          <span className="absolute left-3 top-3 inline-flex items-center rounded-full border border-white/15 bg-slate-950/65 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md">
                            {project.language || "Featured project"}
                          </span>
                          <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-slate-950/55 px-2.5 py-1 text-[11px] font-semibold tracking-widest text-white/90 backdrop-blur-md">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          {demoUrl && (
                            <a
                              href={demoUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Open ${project.name} live demo`}
                              className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-full bg-white text-slate-950 shadow-lg transition hover:scale-105"
                            >
                              <ArrowUpRight className="size-5" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col px-5 pb-5 pt-1 sm:px-6 sm:pb-6">
                        <p
                          className="text-[11px] font-semibold uppercase tracking-[0.18em]"
                          style={{ color: selectedTheme.accentLight }}
                        >
                          Selected work
                        </p>
                        <h3 className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl">
                          {project.name}
                        </h3>
                        {project.description && (
                          <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-300">
                            {project.description}
                          </p>
                        )}
                        <div className="mt-auto pt-5">
                          {project.skills.length > 0 && (
                            <div className="border-t border-white/10 pt-1">
                              <ProjectSkills
                                skills={project.skills}
                                accentColor={selectedTheme.accent}
                                accentBackground={selectedTheme.accentSoft}
                              />
                            </div>
                          )}
                          {(demoUrl || repositoryUrl) && (
                            <div className="mt-5 flex flex-wrap items-center gap-3">
                              {demoUrl && (
                                <a
                                  href={demoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold transition hover:bg-white/[0.1]"
                                  style={{ color: selectedTheme.accentLight }}
                                >
                                  <Globe2 className="size-4" aria-hidden="true" />
                                  Live demo
                                  <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                                </a>
                              )}
                              {repositoryUrl && (
                                <a
                                  href={repositoryUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:text-white"
                                >
                                  <Code2 className="size-4" aria-hidden="true" />
                                  Source code
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  </ScrollReveal>
                );
              })}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-white/20 bg-white/[0.04] px-6 py-12 text-center">
              <span
                className="mx-auto grid size-14 place-items-center rounded-2xl"
                style={{
                  backgroundColor: selectedTheme.accentSoft,
                  color: selectedTheme.accent,
                }}
              >
                <Code2 className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-white">Your best work goes here</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-300">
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
          <section id="skills" className="scroll-mt-28 border-t border-white/10 py-16 sm:py-20">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-[0.2em]"
                  style={{ color: selectedTheme.accent }}
                >
                  My toolkit
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Skills &amp; technologies
                </h2>
                <p className="mt-4 max-w-md text-xl leading-8 text-slate-300">
                  The tools and strengths I bring to each project help me shape
                  ideas, solve problems, write clean code, and refine responsive
                  layouts. I pay attention to every detail to create reliable,
                  user-friendly experiences.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {skillGroups.map((group, index) => (
                  <ScrollReveal key={group.id} delay={Math.min(index * 90, 360)}>
                    <div className="rounded-2xl border border-white/10 bg-[#20232d] p-5 shadow-lg shadow-black/10">
                      <h3 className="text-sm font-semibold text-white">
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
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {(experiences.length > 0 || education.length > 0) && (
          <section id="journey" className="scroll-mt-28 grid gap-12 border-t border-white/10 py-16 sm:py-20 lg:grid-cols-2">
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
                    <h2 className="text-2xl font-bold text-white">Experience</h2>
                  </div>
                </div>
                <ol className="space-y-4 border-l border-white/15 pl-5">
                  {experiences.map((item, index) => {
                    const start = formatDate(item.startDate);
                    const end = item.currentlyWorking
                      ? "Present"
                      : formatDate(item.endDate);
                    const dates = [start, end].filter(Boolean).join(" — ");
                    return (
                      <li key={item.id} className="relative">
                        <span className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full border-2 border-white bg-[#168c82] shadow-[0_0_0_1px_#168c82]" />
                        <ScrollReveal delay={Math.min(index * 90, 360)}>
                          <article className="rounded-2xl border border-white/10 bg-[#20232d] p-5 shadow-lg shadow-black/10">
                            {dates && (
                              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                {dates}
                              </p>
                            )}
                            <h3 className="mt-2 font-semibold text-white">
                              {item.jobTitle || item.companyName}
                            </h3>
                            {item.jobTitle && item.companyName && (
                              <p
                                className="mt-1 text-sm"
                                style={{ color: selectedTheme.accent }}
                              >
                                {item.companyName}
                                {item.employmentType && ` · ${item.employmentType}`}
                              </p>
                            )}
                            {item.description && (
                              <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-300">
                                {item.description}
                              </p>
                            )}
                          </article>
                        </ScrollReveal>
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
                    <h2 className="text-2xl font-bold text-white">Education</h2>
                  </div>
                </div>
                <div className="space-y-4">
                  {education.map((item, index) => {
                    const years = [item.startYear, item.graduationYear]
                      .filter(Boolean)
                      .join(" — ");
                    return (
                      <ScrollReveal
                        key={item.id}
                        delay={Math.min(index * 90, 360)}
                      >
                      <article
                        className="rounded-2xl border border-white/10 bg-[#20232d] p-5 shadow-lg shadow-black/10"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-semibold text-white">
                              {item.degree || item.fieldOfStudy}
                            </h3>
                            {item.institution && (
                              <p
                                className="mt-1 text-sm"
                                style={{ color: selectedTheme.accent }}
                              >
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
                          <p className="mt-2 text-sm text-slate-300">
                            {item.fieldOfStudy}
                          </p>
                        )}
                        {item.description && (
                          <p className="mt-3 text-sm leading-6 text-slate-300">
                            {item.description}
                          </p>
                        )}
                      </article>
                      </ScrollReveal>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        <ScrollReveal delay={80}>
          <section
            id="contact"
            className="scroll-mt-28 border-t border-white/10 py-16 sm:py-20"
          >
            <header className="text-center">
              <p
                className="text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: selectedTheme.accentLight }}
              >
                Contact
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Get in touch
              </h2>
              <span
                className="mx-auto mt-3 block h-1 w-16 rounded-full"
                style={{ backgroundColor: selectedTheme.accent }}
                aria-hidden="true"
              />
            </header>

            <div className="mt-10 grid gap-10 md:grid-cols-2 md:items-center lg:gap-16">
              <div aria-label="Contact details" className="space-y-8">
                <p className="max-w-md text-sm leading-7 text-slate-300 sm:text-base">
                  Have a project in mind or want to work together? Send me a
                  message and let&apos;s start a conversation.
                </p>
                {displayEmail && (
                  <a
                    href={`mailto:${displayEmail}`}
                    className="group flex items-center gap-4"
                  >
                    <span
                      className="grid size-12 shrink-0 place-items-center rounded-xl"
                      style={{
                        backgroundColor: `${selectedTheme.accent}24`,
                        color: selectedTheme.accentLight,
                      }}
                    >
                      <Mail className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span
                        className="block font-semibold"
                        style={{ color: selectedTheme.accentLight }}
                      >
                        Email
                      </span>
                      <span className="mt-1 block break-all text-sm text-slate-300 transition group-hover:text-white">
                        {displayEmail}
                      </span>
                    </span>
                  </a>
                )}
                {draft.personal.phone && (
                  <a
                    href={`tel:${draft.personal.phone}`}
                    className="group flex items-center gap-4"
                  >
                    <span
                      className="grid size-12 shrink-0 place-items-center rounded-xl"
                      style={{
                        backgroundColor: `${selectedTheme.accent}24`,
                        color: selectedTheme.accentLight,
                      }}
                    >
                      <Phone className="size-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span
                        className="block font-semibold"
                        style={{ color: selectedTheme.accentLight }}
                      >
                        Phone
                      </span>
                      <span className="mt-1 block text-sm text-slate-300 transition group-hover:text-white">
                        {draft.personal.phone}
                      </span>
                    </span>
                  </a>
                )}
                {location && (
                  <div className="flex items-center gap-4">
                    <span
                      className="grid size-12 shrink-0 place-items-center rounded-xl"
                      style={{
                        backgroundColor: `${selectedTheme.accent}24`,
                        color: selectedTheme.accentLight,
                      }}
                    >
                      <MapPin className="size-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span
                        className="block font-semibold"
                        style={{ color: selectedTheme.accentLight }}
                      >
                        Location
                      </span>
                      <span className="mt-1 block text-sm text-slate-300">
                        {location}
                      </span>
                    </span>
                  </div>
                )}
              </div>

              <form
                onSubmit={handleContactSubmit}
                className="rounded-2xl border border-white/10 bg-[#2c303a] p-5 shadow-xl shadow-black/15 sm:p-8"
              >
                <label className="mb-5 block text-sm font-medium">
                  <span style={{ color: selectedTheme.accentLight }}>Name</span>
                  <input
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-white focus:ring-2 focus:ring-white/30"
                  />
                </label>
                <label className="mb-5 block text-sm font-medium">
                  <span style={{ color: selectedTheme.accentLight }}>
                    Email address
                  </span>
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@example.com"
                    required
                    className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-white focus:ring-2 focus:ring-white/30"
                  />
                </label>
                <label className="mb-5 block text-sm font-medium">
                  <span style={{ color: selectedTheme.accentLight }}>Message</span>
                  <textarea
                    name="message"
                    rows={5}
                    required
                    className="mt-2 w-full resize-y rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-white focus:ring-2 focus:ring-white/30"
                  />
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold shadow-lg transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  style={{
                    backgroundColor: selectedTheme.accentLight,
                    color: selectedTheme.buttonText,
                    boxShadow: `0 0 24px ${selectedTheme.accent}66`,
                  }}
                >
                  <Send className="size-4" aria-hidden="true" />
                  Send message
                </button>
                {contactStatus && (
                  <p className="mt-4 text-sm text-slate-200" role="status">
                    {contactStatus}
                  </p>
                )}
              </form>
            </div>

            <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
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
            </footer>
          </section>
        </ScrollReveal>
      </div>
    </main>
  );
}
