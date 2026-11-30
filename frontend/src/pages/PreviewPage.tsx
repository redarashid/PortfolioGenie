import { Link } from "react-router-dom";
import { readPortfolioDraft } from "../components/Portfolio/usePortfolioDraft";

export default function PreviewPage() {
  const draft = readPortfolioDraft();
  const skills = Object.values(draft.skills).flat();
  const socialLinks = Object.entries(draft.socialLinks).filter(
    ([, url]) => url.trim(),
  );

  return (
    <main className="min-h-screen bg-[#f7f6fb] px-5 py-10 text-[#201d32] sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#6753db]">Portfolio preview</p>
            <h1 className="mt-1 text-2xl font-bold">Your public profile</h1>
          </div>
          <Link
            to="/my-portfolio"
            className="rounded-lg bg-[#6753db] px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
          >
            Edit portfolio
          </Link>
        </div>

        <section className="rounded-3xl bg-[#201d32] px-6 py-14 text-center text-white sm:px-12">
          <p className="text-sm uppercase tracking-widest text-[#a99af5]">
            {draft.personal.title || "Developer"}
          </p>
          <h2 className="mt-4 text-4xl font-bold">
            {draft.personal.fullName || "Your name"}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/75">
            {draft.about.summary || "Your professional summary will appear here."}
          </p>
          {socialLinks.length > 0 && (
            <div className="mt-7 flex flex-wrap justify-center gap-4">
              {socialLinks.map(([label, url]) => (
                <a
                  key={label}
                  href={url.startsWith("http") ? url : `https://${url}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-[#c2b7ff] underline underline-offset-4"
                >
                  {label}
                </a>
              ))}
            </div>
          )}
        </section>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl bg-white p-6 shadow-sm md:col-span-2">
            <h2 className="text-lg font-semibold">Projects</h2>
            {draft.projects.length ? (
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {draft.projects.map((project) => (
                  <li
                    key={project.id}
                    className="rounded-xl border border-gray-200 p-4"
                  >
                    <h3 className="font-medium">{project.name}</h3>
                    {project.language && (
                      <p className="mt-1 text-sm text-gray-500">
                        {project.language}
                      </p>
                    )}
                    <p className="mt-3 text-sm leading-6 text-gray-600">
                      {project.description}
                    </p>
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-block text-sm font-medium text-[#6753db] underline"
                    >
                      View project
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-gray-500">No projects added yet.</p>
            )}
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Skills</h2>
            {skills.length ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full bg-[#f0edff] px-3 py-1.5 text-sm text-[#5947ba]"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-gray-500">No skills added yet.</p>
            )}
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Experience</h2>
            <ul className="mt-4 space-y-4">
              {draft.experiences
                .filter((item) => item.jobTitle || item.companyName)
                .map((item) => (
                  <li key={item.id}>
                    <h3 className="font-medium">{item.jobTitle}</h3>
                    <p className="text-sm text-gray-500">{item.companyName}</p>
                    {item.description && (
                      <p className="mt-1 text-sm leading-6 text-gray-600">
                        {item.description}
                      </p>
                    )}
                  </li>
                ))}
              {!draft.experiences.some((item) => item.jobTitle || item.companyName) && (
                <li className="text-sm text-gray-500">No experience added yet.</li>
              )}
            </ul>
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm md:col-span-2">
            <h2 className="text-lg font-semibold">Education</h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {draft.education
                .filter((item) => item.degree || item.institution)
                .map((item) => (
                  <li key={item.id}>
                    <h3 className="font-medium">{item.degree}</h3>
                    <p className="text-sm text-gray-500">{item.institution}</p>
                    {item.fieldOfStudy && (
                      <p className="text-sm text-gray-500">{item.fieldOfStudy}</p>
                    )}
                  </li>
                ))}
              {!draft.education.some((item) => item.degree || item.institution) && (
                <li className="text-sm text-gray-500">No education added yet.</li>
              )}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}