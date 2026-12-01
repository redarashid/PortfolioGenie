import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import WorkspaceLogo from "./WorkspaceLogo";
import useAuthUser from "../../hooks/useAuthUser";
import UserAvatar from "../common/UserAvatar";
import {
  BellIcon,
  CrownIcon,
  HelpCircleIcon,
  MenuIcon,
  SearchIcon,
} from "./icons";

interface TopbarProps {
  onMenuClick: () => void;
  onLogout: () => void;
}

const iconButton =
  "grid size-10 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-folio-soft";

export default function Topbar({
  onMenuClick,
  onLogout,
}: TopbarProps) {
  const [search, setSearch] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
  const { user, error: userError } = useAuthUser();

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = search.trim();
    if (query) {
      navigate(`/ai?attachRepo=1&search=${encodeURIComponent(query)}`);
    }
  };

  return (
    <header className="sticky top-0 z-20 flex h-[72px] shrink-0 items-center gap-3 bg-folio-dark px-4 text-white sm:gap-4 sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open menu"
        className={`${iconButton} rounded-lg lg:hidden`}
      >
        <MenuIcon className="size-6" />
      </button>

      <WorkspaceLogo />

      <button
        type="button"
        onClick={() => setNotice("Upgrade plans are not available yet.")}
        className="ml-2 hidden items-center gap-2 rounded-full bg-linear-to-b from-[#e4e1ee] to-[#9b97ae] px-5 py-2 text-sm font-medium text-folio-ink sm:inline-flex"
      >
        <CrownIcon className="size-4 text-[#e8a317]" />
        Upgrade
      </button>

      <div className="ml-auto flex items-center gap-2 sm:gap-4">
        <form onSubmit={handleSearch} className="relative hidden md:block">
          <label className="sr-only" htmlFor="workspace-search">
            Search GitHub repositories
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/70" />
          <input
            id="workspace-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search GitHub repositories..."
            className="h-10 w-72 rounded-md border border-white/40 bg-transparent pr-3 pl-10 text-sm text-white placeholder:text-white/60 focus:outline-2 focus:outline-folio-soft"
          />
        </form>

        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            onClick={() => setNotificationsOpen((open) => !open)}
            className={iconButton}
          >
            <BellIcon className="size-5" />
          </button>
          {notificationsOpen && (
            <p className="absolute right-0 top-full z-30 mt-2 w-52 rounded-lg bg-white p-3 text-sm text-folio-ink shadow-xl">
              You have no new notifications.
            </p>
          )}
        </div>
        <button
          type="button"
          aria-label="Help"
          onClick={() => navigate("/ai")}
          className={iconButton}
        >
          <HelpCircleIcon className="size-5" />
        </button>
        <div className="relative">
          <button
            type="button"
            aria-label={`Account menu${user?.name ? ` for ${user.name}` : ""}`}
            aria-expanded={accountOpen}
            onClick={() => setAccountOpen((open) => !open)}
            className="grid size-11 place-items-center rounded-full border-2 border-white/50 text-sm font-medium transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-folio-soft"
          >
            <UserAvatar user={user} className="size-10" />
          </button>
          {accountOpen && (
            <div className="absolute right-0 top-full z-30 mt-2 w-56 rounded-lg bg-white p-2 text-sm text-folio-ink shadow-xl">
              <div className="border-b border-gray-100 px-3 py-2">
                <p className="truncate font-semibold">{user?.name || "Account"}</p>
                <p className="truncate text-xs text-gray-500">{user?.email || ""}</p>
              </div>
              {userError && (
                <p className="px-3 py-2 text-xs text-red-600" role="alert">
                  {userError}
                </p>
              )}
              <Link
                to="/my-portfolio"
                onClick={() => setAccountOpen(false)}
                className="block rounded px-3 py-2 hover:bg-gray-100"
              >
                My portfolio
              </Link>
              <Link
                to="/my-portfolio#personal-info"
                onClick={() => setAccountOpen(false)}
                className="block rounded px-3 py-2 hover:bg-gray-100"
              >
                Account settings
              </Link>
              <button
                type="button"
                onClick={onLogout}
                className="w-full rounded px-3 py-2 text-left text-red-600 hover:bg-gray-100"
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
      {notice && (
        <div
          role="status"
          className="absolute right-5 top-full z-30 mt-2 flex items-center gap-3 rounded-lg bg-white px-4 py-2 text-sm text-folio-ink shadow-xl"
        >
          {notice}
          <button
            type="button"
            onClick={() => setNotice("")}
            className="font-medium text-folio-purple underline"
          >
            Dismiss
          </button>
        </div>
      )}
    </header>
  );
}
