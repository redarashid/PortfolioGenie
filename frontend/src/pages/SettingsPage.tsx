import { Link } from "react-router-dom";
import { Bell, ChevronRight, CircleUserRound, FolderKanban, Moon, SlidersHorizontal, Sun } from "lucide-react";
import WorkspaceLayout from "../components/Workspace/WorkspaceLayout";
import UserAvatar from "../components/common/UserAvatar";
import { useThemeMode } from "../components/common/ThemeModeContext";
import useAuthUser from "../hooks/useAuthUser";
import useNotifications from "../hooks/useNotifications";
import { usePortfolioDraft } from "../components/Portfolio/usePortfolioDraft";

export default function SettingsPage() {
  const { user, error: accountError } = useAuthUser();
  const { mode, toggleMode } = useThemeMode();
  const { enabled, error: notificationError, updateEnabled } = useNotifications();
  const { draft, isLoading, syncError, storageError } = usePortfolioDraft();

  return (
    <WorkspaceLayout>
      <div className="flex-1 px-4 py-8 sm:px-8 lg:px-10 xl:px-14">
        <p className="text-sm font-semibold uppercase tracking-wide text-folio-purple">
          Workspace
        </p>
        <h1 className="mt-2 text-3xl font-bold text-folio-ink sm:text-4xl">
          Settings
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-folio-muted">
          Manage your account, portfolio details, and notification preferences.
        </p>

        <div className="mt-8 grid max-w-5xl gap-5">
          <section className="motion-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <CircleUserRound className="size-5 text-folio-purple" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-folio-ink">Account</h2>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <UserAvatar user={user} className="size-14 text-lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-folio-ink">
                  {user?.name || "Portfolio account"}
                </p>
                <p className="truncate text-sm text-folio-muted">
                  {user?.email || "Account details are not available"}
                </p>
                {accountError && (
                  <p className="mt-2 text-sm text-red-700" role="alert">
                    {accountError}
                  </p>
                )}
              </div>
              <Link
                to="/my-portfolio#personal-info"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-folio-ink hover:bg-slate-50"
              >
                Edit profile <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className="motion-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-folio-ink">Appearance</h2>
                <p className="mt-1 text-sm text-folio-muted">
                  Choose the theme used across Folio.
                </p>
              </div>
              <div className="flex gap-2" role="group" aria-label="Color theme">
                {(["light", "dark"] as const).map((theme) => {
                  const isSelected = mode === theme;
                  const Icon = theme === "light" ? Sun : Moon;
                  return (
                    <button
                      key={theme}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        if (!isSelected) toggleMode();
                      }}
                      className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium capitalize transition ${
                        isSelected
                          ? "border-folio-purple bg-folio-purple text-white"
                          : "border-slate-200 bg-white text-folio-ink hover:bg-slate-50"
                      }`}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      {theme}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="motion-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <Bell className="size-5 text-folio-purple" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-folio-ink">Notifications</h2>
            </div>
            <label className="mt-5 flex cursor-pointer items-start justify-between gap-5">
              <span>
                <span className="block text-sm font-medium text-folio-ink">
                  Activity notifications
                </span>
                <span className="mt-1 block text-sm text-folio-muted">
                  Show updates when projects are added or removed and when your portfolio is saved.
                </span>
              </span>
              <input
                type="checkbox"
                checked={enabled}
                onChange={(event) => updateEnabled(event.target.checked)}
                className="mt-1 size-5 accent-violet-600"
              />
            </label>
            {notificationError && (
              <p className="mt-3 text-sm text-red-700" role="alert">
                {notificationError}
              </p>
            )}
          </section>

          <section className="motion-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="size-5 text-folio-purple" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-folio-ink">Portfolio</h2>
            </div>
            <div className="mt-4 divide-y divide-slate-100">
              <Link
                to="/my-portfolio#personal-info"
                className="flex items-center justify-between gap-4 py-4 text-sm hover:text-folio-purple"
              >
                Edit personal information and social links
                <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                to="/my-projects"
                className="flex items-center justify-between gap-4 py-4 text-sm hover:text-folio-purple"
              >
                Manage projects ({draft.projects.length})
                <FolderKanban className="size-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                to="/preview"
                className="flex items-center justify-between gap-4 py-4 text-sm hover:text-folio-purple"
              >
                Preview your portfolio
                <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className="rounded-2xl bg-slate-50 px-5 py-4 text-sm text-slate-600">
            <p className="font-semibold text-folio-ink">Draft status</p>
            <p className="mt-1">
              {isLoading
                ? "Checking your saved portfolio..."
                : `${draft.projects.length} project${draft.projects.length === 1 ? "" : "s"} available in your draft.`}
            </p>
            {storageError && <p className="mt-2 text-red-700" role="alert">{storageError}</p>}
            {syncError && <p className="mt-2 text-amber-800" role="alert">Account sync is unavailable: {syncError}</p>}
            {!storageError && !syncError && !isLoading && (
              <p className="mt-1">Your draft is stored in this browser and synced to your account when signed in.</p>
            )}
          </section>
        </div>
      </div>
    </WorkspaceLayout>
  );
}
