import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Code2, FolderGit2, Search, Trash2 } from "lucide-react";
import WorkspaceLayout from "../components/Workspace/WorkspaceLayout";
import { usePortfolioDraft } from "../components/Portfolio/usePortfolioDraft";
import { addNotification } from "../services/notification.service";

export default function MyProjectsPage() {
  const { draft, isLoading, syncError, storageError, removeProject } =
    usePortfolioDraft();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const [confirmingDelete, setConfirmingDelete] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState("");

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return draft.projects;
    return draft.projects.filter((project) =>
      [project.name, project.description, project.language]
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
            {draft.projects.length} {draft.projects.length === 1 ? "project" : "projects"} in your portfolio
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
                className="motion-card flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-50 text-folio-purple">
                    <Code2 className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-semibold text-folio-ink">{project.name}</h2>
                    <p className="mt-1 text-xs text-folio-muted">
                      {project.language || "Language not specified"}
                    </p>
                  </div>
                </div>
                <p className="mt-4 line-clamp-4 min-h-20 text-sm leading-6 text-slate-600">
                  {project.description || "No description yet. Add one in your portfolio editor."}
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                  <Link
                    to="/my-portfolio#projects"
                    className="text-sm font-semibold text-folio-purple hover:underline"
                  >
                    Edit details
                  </Link>
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-folio-muted hover:text-folio-ink"
                  >
                    Repository <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                  {confirmingDelete === project.id ? (
                    <span className="ml-auto flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setConfirmingDelete(null)}
                        className="rounded-md px-2 py-1 text-slate-600 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleRemove(project.id, project.name)}
                        className="rounded-md bg-rose-600 px-2 py-1 font-semibold text-white hover:bg-rose-700"
                      >
                        Confirm
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingDelete(project.id)}
                      aria-label={`Remove ${project.name}`}
                      className="ml-auto rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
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
