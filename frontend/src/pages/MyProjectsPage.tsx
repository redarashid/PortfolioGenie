import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  Code2,
  FolderGit2,
  LoaderCircle,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import WorkspaceLayout from "../components/Workspace/WorkspaceLayout";
import { usePortfolioDraft } from "../components/Portfolio/usePortfolioDraft";
import ProjectCover from "../components/Portfolio/ProjectCover";
import ProjectSkills from "../components/Portfolio/ProjectSkills";
import { addNotification } from "../services/notification.service";
import { generateProjectCover } from "../services/ai.service";

export default function MyProjectsPage() {
  const {
    draft,
    isLoading,
    syncError,
    storageError,
    removeProject,
    updateProject,
    saveDraft,
  } = usePortfolioDraft();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const [confirmingDelete, setConfirmingDelete] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState("");
  const [coverError, setCoverError] = useState("");
  const [generatingCoverId, setGeneratingCoverId] = useState<string | null>(null);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return draft.projects;
    return draft.projects.filter((project) =>
      [project.name, project.description, project.language, ...project.skills]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [draft.projects, search]);

  const handleSearch = (value: string) => {
    setSearchParams(value.trim() ? { search: value } : {}, { replace: true });
  };

  const handleRemove = async (id: string, name: string) => {
    const result = await removeProject(id);
    setActionMessage(result.message);
    setConfirmingDelete(null);
    if (result.ok) {
      const notice = addNotification("Project removed", `${name} was removed from your portfolio.`);
      if (!notice.ok) setActionMessage(`${result.message} ${notice.message || ""}`);
    }
  };

  const handleGenerateCover = async (projectId: string) => {
    const project = draft.projects.find((item) => item.id === projectId);
    if (!project || generatingCoverId) return;

    setCoverError("");
    setActionMessage("");
    setGeneratingCoverId(projectId);
    try {
      const image = await generateProjectCover({
        projectName: project.name,
        summary: project.description,
        description: project.description,
        language: project.language || "",
        skills: project.skills,
      });
      const updatedDraft = {
        ...draft,
        projects: draft.projects.map((item) =>
          item.id === projectId ? { ...item, image } : item,
        ),
      };
      updateProject(projectId, { image });
      const saved = await saveDraft(updatedDraft);
      if (!saved.ok) {
        setCoverError(saved.message);
        return;
      }

      setActionMessage(`${project.name} cover generated. ${saved.message}`);
      const notice = addNotification(
        "AI project cover created",
        `${project.name} now has an AI-generated cover.`,
      );
      if (!notice.ok) {
        setActionMessage(
          `${project.name} cover generated. ${notice.message || saved.message}`,
        );
      }
    } catch (requestError) {
      setCoverError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to generate this project cover.",
      );
    } finally {
      setGeneratingCoverId(null);
    }
  };

  return (
    <WorkspaceLayout>
      <div className="flex-1 px-4 py-8 sm:px-8 lg:px-10 xl:px-14">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-folio-purple">
              Workspace
            </p>
            <h1 className="mt-2 text-3xl font-bold text-folio-ink sm:text-4xl">
              My Projects
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-folio-muted">
              Manage the GitHub projects included in your portfolio.
            </p>
          </div>
          <Link
            to="/ai?attachRepo=1"
            className="inline-flex items-center gap-2 rounded-xl bg-folio-purple px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110"
          >
            <FolderGit2 className="size-4" aria-hidden="true" />
            Import from GitHub
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-folio-muted" aria-live="polite">
            <span className="font-semibold text-folio-ink">
              {draft.projects.length}
            </span>{" "}
            {draft.projects.length === 1 ? "project" : "projects"} in your portfolio
          </p>
          <label className="relative block w-full sm:max-w-sm">
            <span className="sr-only">Search saved projects</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-folio-muted" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder="Search projects..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-folio-ink outline-none focus:border-folio-purple focus:ring-2 focus:ring-folio-purple/20"
            />
          </label>
        </div>

        <div className="mt-6 space-y-4">
          {syncError && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="alert">
              Your browser draft is available, but account sync is unavailable: {syncError}
            </p>
          )}
          {storageError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {storageError}
            </p>
          )}
          {actionMessage && (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
              {actionMessage}
            </p>
          )}
          {coverError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {coverError}
            </p>
          )}
        </div>

        {isLoading ? (
          <p className="mt-12 text-center text-sm text-folio-muted" role="status">
            Loading your saved projects...
          </p>
        ) : filteredProjects.length ? (
          <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project) => (
              <li
                key={project.id}
                className="motion-card group relative isolate flex min-w-0 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-white to-violet-50/70 p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-950/10"
              >
                <span
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-500 via-fuchsia-400 to-indigo-400"
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute -right-12 -top-12 size-36 rounded-full bg-violet-200/40 blur-3xl transition group-hover:bg-violet-300/50"
                  aria-hidden="true"
                />
                <div className="relative flex items-start gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-folio-purple shadow-sm">
                    <Code2 className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <h2 className="truncate text-lg font-bold tracking-tight text-folio-ink">
                      {project.name}
                    </h2>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-100 bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-600">
                        <span
                          className="size-1.5 rounded-full bg-folio-purple"
                          aria-hidden="true"
                        />
                        {project.language || "GitHub repository"}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="relative mt-5">
                  <ProjectCover
                    projectName={project.name}
                    image={project.image}
                  />
                  <ProjectSkills skills={project.skills} />
                  {!project.image && (
                    <button
                      type="button"
                      onClick={() => void handleGenerateCover(project.id)}
                      disabled={Boolean(generatingCoverId)}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-folio-purple transition hover:bg-violet-50 disabled:cursor-wait disabled:opacity-60"
                    >
                      {generatingCoverId === project.id ? (
                        <LoaderCircle
                          className="size-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Sparkles className="size-4" aria-hidden="true" />
                      )}
                      {generatingCoverId === project.id
                        ? "Generating AI cover..."
                        : "Generate AI cover"}
                    </button>
                  )}
                </div>
                <div className="relative mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-violet-100/80 pt-4">
                  <Link
                    to="/my-portfolio#projects"
                    className="text-sm font-semibold text-folio-purple transition hover:text-violet-800 hover:underline"
                  >
                    Edit details
                  </Link>
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-violet-50 hover:text-folio-purple"
                  >
                    View repository
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                  {confirmingDelete === project.id ? (
                    <span className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setConfirmingDelete(null)}
                        className="rounded-lg px-2.5 py-2 text-slate-600 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleRemove(project.id, project.name)}
                        className="rounded-lg bg-rose-600 px-2.5 py-2 font-semibold text-white hover:bg-rose-700"
                      >
                        Confirm
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingDelete(project.id)}
                      aria-label={`Remove ${project.name}`}
                      title="Remove project"
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
            <FolderGit2 className="mx-auto size-10 text-folio-purple" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-semibold text-folio-ink">
              {draft.projects.length ? "No matching projects" : "No projects yet"}
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-folio-muted">
              {draft.projects.length
                ? `No saved project matches “${search}”. Search your GitHub repositories to add another project.`
                : "Import a GitHub repository and add its description to your portfolio."}
            </p>
            <Link
              to={`/ai?attachRepo=1${search.trim() ? `&search=${encodeURIComponent(search.trim())}` : ""}`}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-folio-purple px-5 py-3 text-sm font-semibold text-white hover:brightness-110"
            >
              Search GitHub repositories
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </WorkspaceLayout>
  );
}
