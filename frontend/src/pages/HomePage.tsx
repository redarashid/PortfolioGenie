import { useState } from "react";
import type { FormEvent, ReactNode, SVGProps } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import GetStarted from "../components/Home/GetStarted";
import {
  streamAiContent,
  type ChatMessage,
} from "../services/ai.service";
import { logoutAccount } from "../services/auth.service";
import useAuthUser from "../hooks/useAuthUser";
import UserAvatar from "../components/common/UserAvatar";
import NotificationBell from "../components/common/NotificationBell";
import ThemeToggle from "../components/common/ThemeMode";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */
type IconProps = SVGProps<SVGSVGElement>;
type IconComponent = (props: IconProps) => ReactNode;

interface NavItem {
  label: string;
  href: string;
  icon: IconComponent;
}

interface QuickAction {
  label: string;
  href: string;
  icon: IconComponent;
}

/* ------------------------------------------------------------------ */
/* Icons                                                              */
/* ------------------------------------------------------------------ */
const createIcon = (children: ReactNode): IconComponent =>
  function Icon(props: IconProps) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...props}>
        {children}
      </svg>
    );
  };

const SparklesIcon = createIcon(
  <>
    <path d="M11 3l2 5.5L18.5 10.5 13 12.5 11 18l-2-5.5L3.5 10.5 9 8.5 11 3z" />
    <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
  </>,
);
const HomeIcon = createIcon(<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" />);
const BookIcon = createIcon(
  <>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <path d="M9 4v16" />
  </>,
);
const FolderIcon = createIcon(
  <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />,
);
const WandIcon = createIcon(
  <path d="M5 19L17 7M15 5l4 4M6 4v3M4.5 5.5h3M19 15v3M17.5 16.5h3" />,
);
const SlidersIcon = createIcon(
  <>
    <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="8" cy="17" r="2" />
  </>,
);
const LifebuoyIcon = createIcon(
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="3.5" />
    <path d="M5.6 5.6l3.5 3.5M14.9 14.9l3.5 3.5M18.4 5.6l-3.5 3.5M9.1 14.9l-3.5 3.5" />
  </>,
);
const CrownIcon = createIcon(
  <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z" fill="currentColor" />,
);
const SearchIcon = createIcon(
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </>,
);
const HelpIcon = createIcon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01" />
  </>,
);
const ArrowUpIcon = createIcon(<path d="M12 19V5M5 12l7-7 7 7" />);
const BoltIcon = createIcon(<path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z" />);
const DatabaseIcon = createIcon(
  <>
    <ellipse cx="12" cy="6" rx="7" ry="3" />
    <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
  </>,
);
const PenIcon = createIcon(
  <path d="M4 20l4-1 11-11-3-3L5 16l-1 4zM14 7l3 3" />,
);

/* ------------------------------------------------------------------ */
/* Data                                                               */
/* ------------------------------------------------------------------ */
const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/home", icon: HomeIcon },
  { label: "My Portfolio", href: "/my-portfolio", icon: BookIcon },
  { label: "My Projects", href: "/my-projects", icon: FolderIcon },
  { label: "Folio AI", href: "/ai", icon: WandIcon },
  { label: "Settings", href: "/settings", icon: SlidersIcon },
];

const QUICK_ACTIONS: QuickAction[] = [
  {
    label: "Create my portfolio",
    href: "/ai?attachRepo=1",
    icon: BoltIcon,
  },
  {
    label: "Improve my About Me",
    href: `/ai?prompt=${encodeURIComponent("Improve my About Me section")}`,
    icon: DatabaseIcon,
  },
  {
    label: "Enhance my project descriptions",
    href: `/ai?prompt=${encodeURIComponent("Enhance my project descriptions")}`,
    icon: PenIcon,
  },
];

/* ------------------------------------------------------------------ */
/* Components                                                         */
/* ------------------------------------------------------------------ */
function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="Folio home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7c5cff]">
        <SparklesIcon className="h-5 w-5" />
      </span>
      <span className="text-2xl font-semibold tracking-tight">
        Folio<span className="text-[#7c5cff]">.</span>
      </span>
    </Link>
  );
}

function IconButton({
  label,
  icon: Icon,
  onClick,
}: {
  label: string;
  icon: IconComponent;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="text-[#8b84a7] transition-colors hover:text-white">
      <Icon className="h-6 w-6" />
    </button>
  );
}

function Topbar({
  user,
  userError,
  onSearch,
  onNotice,
}: {
  user: ReturnType<typeof useAuthUser>["user"];
  userError: string;
  onSearch: (query: string) => void;
  onNotice: (message: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="flex items-center gap-4 px-6 py-4 lg:px-8">
      <Logo />

      <button
        type="button"
        onClick={() => onNotice("Upgrade plans are not available yet.")}
        className="flex items-center gap-2 rounded-full bg-gradient-to-b from-[#dcdce2] to-[#45454d] px-5 py-2.5 text-sm font-semibold shadow-lg ring-1 ring-white/20 transition hover:brightness-110">
        <CrownIcon className="h-4 w-4 text-yellow-300" />
        Upgrade
      </button>

      <div className="ml-auto flex items-center gap-4 sm:gap-6">
        <form
          className="relative hidden w-72 lg:block"
          onSubmit={(event) => {
            event.preventDefault();
            if (search.trim()) onSearch(search.trim());
          }}>
          <label className="sr-only" htmlFor="home-search">
            Search your projects
          </label>
          <SearchIcon className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2" />
          <input
            id="home-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your projects..."
            className="w-full rounded-md border border-white/80 bg-transparent py-1.5 pl-9 pr-3 text-xs text-white placeholder:text-white/80 focus:border-[#7c5cff] focus:outline-none"
          />
        </form>

        <ThemeToggle className="text-white" />
        <NotificationBell />
        <IconButton
          label="Help"
          icon={HelpIcon}
          onClick={() => navigate("/help")}
        />

        <div className="relative">
          <button
            type="button"
            aria-label="Account menu"
            title={user?.name || "Account"}
            aria-expanded={accountOpen}
            onClick={() => setAccountOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#7c5cff] text-sm font-medium transition-colors hover:bg-[#7c5cff]/20">
            <UserAvatar user={user} className="size-10" />
          </button>
          {accountOpen && (
            <div className="absolute right-0 top-full z-30 mt-2 w-56 rounded-lg bg-white p-2 text-left text-sm text-slate-800 shadow-xl">
              <div className="border-b border-slate-100 px-3 py-2">
                <p className="truncate font-semibold">{user?.name || "Account"}</p>
                <p className="truncate text-xs text-slate-500">{user?.email || ""}</p>
              </div>
              {userError && (
                <p className="px-3 py-2 text-xs text-red-600" role="alert">
                  {userError}
                </p>
              )}
              <Link
                to="/my-portfolio"
                onClick={() => setAccountOpen(false)}
                className="block rounded px-3 py-2 hover:bg-slate-100">
                My portfolio
              </Link>
              <Link
                to="/settings"
                onClick={() => setAccountOpen(false)}
                className="block rounded px-3 py-2 hover:bg-slate-100">
                Account settings
              </Link>
              <button
                type="button"
                onClick={() => {
                  logoutAccount();
                  navigate("/logout");
                }}
                className="block w-full rounded px-3 py-2 text-left text-red-600 hover:bg-slate-100">
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function Sidebar({
  items,
  activeHref,
}: {
  items: NavItem[];
  activeHref: string;
}) {
  return (
    <aside className="hidden w-60 shrink-0 border-r border-white/5 px-5 pt-8 lg:block">
      <p className="px-3 text-xs font-medium uppercase tracking-wider text-[#8b84a7]">
        Workspace
      </p>

      <nav aria-label="Workspace" className="mt-6 flex flex-col gap-1">
        {items.map(({ label, href, icon: Icon }) => {
          const isActive = href === activeHref;

          return (
            <NavLink
              key={href}
              to={href}
              end
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? "font-medium text-[#7c5cff]"
                  : "text-[#8b84a7] hover:text-white"
              }`}>
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          );
        })}
      </nav>

      <hr className="mx-3 my-8 border-white/15" />

      <NavLink
        to="/ai"
        className="flex items-center gap-3 px-3 py-2.5 text-sm text-[#8b84a7] transition-colors hover:text-white">
        <LifebuoyIcon className="h-4 w-4" />
        Help &amp; Support
      </NavLink>
    </aside>
  );
}

interface PromptBoxProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  isSending: boolean;
}

function PromptBox({ value, onChange, onSubmit, isSending }: PromptBoxProps) {
  const trimmed = value.trim();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (trimmed) onSubmit(trimmed);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full items-center gap-4 rounded-2xl bg-white px-5 py-4 shadow-[0_0_24px_rgba(124,92,255,0.55)] focus-within:ring-2 focus-within:ring-[#7c5cff]/70">
      <SparklesIcon className="h-8 w-8 shrink-0 text-[#7c5cff]" />

      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label="Ask AI to build or improve your portfolio"
        placeholder="Ask AI to build or improve your portfolio..."
        className="min-w-0 flex-1 bg-transparent text-base text-slate-700 outline-none placeholder:text-slate-500"
      />

      <button
        type="submit"
        disabled={!trimmed || isSending}
        aria-label="Send"
        className="text-[#7c5cff] transition hover:scale-110 disabled:opacity-40 disabled:hover:scale-100">
        <ArrowUpIcon className="h-7 w-7" />
      </button>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */
export default function HomePage() {
  const navigate = useNavigate();
  const { user, error: userError } = useAuthUser();
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activePrompt, setActivePrompt] = useState("");
  const [streamingAnswer, setStreamingAnswer] = useState("");
  const [requestError, setRequestError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [notice, setNotice] = useState("");

  const handleAskAi = async (value: string) => {
    setRequestError("");
    setIsSending(true);
    setPrompt("");
    setActivePrompt(value);
    setStreamingAnswer("");
    try {
      const answer = await streamAiContent(
        "assistant",
        value,
        messages,
        (chunk) => setStreamingAnswer((current) => current + chunk),
      );
      setMessages([
        ...messages.slice(-18),
        { role: "user", content: value },
        { role: "assistant", content: answer },
      ]);
    } catch (error) {
      setRequestError(
        error instanceof Error ? error.message : "Unable to contact Folio AI.",
      );
      setPrompt((current) => current || value);
    } finally {
      setActivePrompt("");
      setIsSending(false);
    }
  };

  const handleSearch = (query: string) => {
    navigate(`/my-projects?search=${encodeURIComponent(query)}`);
  };

  return (
    <>
      <div className="home-dashboard min-h-screen bg-[#2a2341] font-['Inter',sans-serif] text-white antialiased">
        <div className="flex min-h-screen flex-col">
          <Topbar
            user={user}
            userError={userError}
            onSearch={handleSearch}
            onNotice={setNotice}
          />
          <div className="flex flex-1 border-t border-white/5">
            <Sidebar items={NAV_ITEMS} activeHref="/home" />

            <main className="flex flex-1 flex-col items-center px-6 pb-16 pt-14 text-center lg:pt-20">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-1 text-xs font-semibold text-[#7c5cff] shadow-[0_0_24px_rgba(124,92,255,0.55)]">
                <SparklesIcon className="h-3.5 w-3.5" />
                AI Portfolio Architect
              </span>

              <h1 className="mt-10 text-4xl font-extrabold tracking-tight [text-shadow:0_0_22px_rgba(124,92,255,0.9)] sm:text-5xl">
                Let&apos;s Build Your Portfolio
              </h1>

              <p className="mt-6 max-w-md text-lg leading-relaxed text-[#8b84a7]">
                Your AI-powered assistant is here to help you create a standout
                developer portfolio in minutes.
              </p>

              <div className="mt-12 w-full max-w-xl">
                <PromptBox
                  value={prompt}
                  onChange={setPrompt}
                  onSubmit={(value) => void handleAskAi(value)}
                  isSending={isSending}
                />
                {isSending && (
                  <p className="mt-4 text-sm text-white/70" role="status">
                    Folio AI is thinking...
                  </p>
                )}
                {requestError && (
                  <p className="mt-4 text-sm text-red-300" role="alert">
                    {requestError}
                  </p>
                )}
                {messages.length > 0 && (
                  <ol
                    className="mt-5 space-y-3 text-left"
                    aria-label="Conversation with Folio AI">
                    {messages.map((message, index) => (
                      <li
                        key={`${index}-${message.role}`}
                        className={`rounded-xl p-4 text-sm leading-6 ${
                          message.role === "user"
                            ? "ml-8 bg-[#7c5cff]/25"
                            : "mr-8 bg-white/10"
                        }`}>
                        <span className="mb-1 block text-xs font-semibold text-[#c2b7ff]">
                          {message.role === "user" ? "You" : "Folio AI"}
                        </span>
                        <p className="whitespace-pre-wrap">{message.content}</p>
                      </li>
                    ))}
                    {isSending && (
                      <>
                        <li className="ml-8 rounded-xl bg-[#7c5cff]/25 p-4 text-sm leading-6">
                          <span className="mb-1 block text-xs font-semibold text-[#c2b7ff]">
                            You
                          </span>
                          <p className="whitespace-pre-wrap">{activePrompt}</p>
                        </li>
                        <li className="mr-8 rounded-xl bg-white/10 p-4 text-sm leading-6">
                          <span className="mb-1 block text-xs font-semibold text-[#c2b7ff]">
                            Folio AI
                          </span>
                          <p className="whitespace-pre-wrap">
                            {streamingAnswer || "Thinking..."}
                          </p>
                        </li>
                      </>
                    )}
                  </ol>
                )}
                {isSending && messages.length === 0 && (
                  <div
                    className="mt-5 space-y-3 text-left"
                    aria-live="polite">
                    <p className="ml-8 rounded-xl bg-[#7c5cff]/25 p-4 text-sm leading-6">
                      {activePrompt}
                    </p>
                    <p className="mr-8 rounded-xl bg-white/10 p-4 text-sm leading-6">
                      {streamingAnswer || "Folio AI is thinking..."}
                    </p>
                  </div>
                )}
                {notice && (
                  <p className="mt-4 text-sm text-[#c2b7ff]" role="status">
                    {notice}
                    <button
                      type="button"
                      onClick={() => setNotice("")}
                      className="ml-2 underline">
                      Dismiss
                    </button>
                  </p>
                )}

                <ul className="mt-5 flex flex-wrap justify-center gap-3">
                  {QUICK_ACTIONS.map(({ label, href, icon: Icon }) => (
                    <li key={label}>
                      <Link
                        to={href}
                        className="flex items-center gap-2 rounded-lg bg-black/20 px-4 py-2 text-xs text-white/90 transition-colors hover:bg-black/35">
                        <Icon className="h-3.5 w-3.5" />
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </main>
          </div>
        </div>
      </div>
      <GetStarted />
    </>
  );
}
