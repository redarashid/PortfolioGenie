import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  generateProjectCover,
  streamAiContent,
  type ChatMessage,
} from "../services/ai.service";
import { logoutAccount } from "../services/auth.service";
import useAuthUser from "../hooks/useAuthUser";
import UserAvatar from "../components/common/UserAvatar";
import NotificationBell from "../components/common/NotificationBell";
import ThemeToggle from "../components/common/ThemeMode";
import { addNotification } from "../services/notification.service";
import Sidebar from "../components/Workspace/Sidebar";
import { usePortfolioDraft } from "../components/Portfolio/usePortfolioDraft";
import {
  analyzeGitHubProfile,
  getGitHubRepos,
  type GitHubAnalysis,
  type GitHubRepository,
} from "../services/github.service";
import {
  ArrowRight,
  Crown,
  CircleHelp,
  Feather,
  Info,
  Menu,
  Search,
  Sparkles,
  X,
} from "lucide-react";

const SUGGESTIONS = ["Polish bio", "Explain tech stack", "Repo to case study"];

export default function FolioAssistant() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, error: userError } = useAuthUser();
  const {
    saveProject,
    syncError,
    isLoading: isLoadingPortfolio,
  } = usePortfolioDraft();
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const [prompt, setPrompt] = useState(() => searchParams.get("prompt") || "");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activePrompt, setActivePrompt] = useState("");
  const [streamingAnswer, setStreamingAnswer] = useState("");
  const [answer, setAnswer] = useState("");
  const [selectedRepo, setSelectedRepo] = useState<GitHubRepository | null>(
    null
  );
  const [error, setError] = useState("");
  const [projectError, setProjectError] = useState("");
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRepoPickerOpen, setIsRepoPickerOpen] = useState(
    () => searchParams.get("attachRepo") === "1"
  );
  const [githubUsername, setGithubUsername] = useState("");
  const [repositories, setRepositories] = useState<GitHubRepository[]>([]);
  const [githubAnalysis, setGithubAnalysis] = useState<GitHubAnalysis | null>(
    null
  );
  const [hasLoadedRepos, setHasLoadedRepos] = useState(false);
  const [githubError, setGithubError] = useState("");
  const [isLoadingRepos, setIsLoadingRepos] = useState(false);
  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [accountOpen, setAccountOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const runPrompt = async (text: string) => {
    if (!text || isGenerating) return;
    setError("");
    setAnswer("");
    setIsGenerating(true);
    setActivePrompt(text);
    setStreamingAnswer("");
    try {
      const generatedAnswer = await streamAiContent(
        selectedRepo ? "project" : "assistant",
        selectedRepo
          ? JSON.stringify({
              repository: selectedRepo,
              githubUsername,
              request: text,
            })
          : text,
        messages,
        (chunk) => setStreamingAnswer((current) => current + chunk)
      );
      setAnswer(generatedAnswer);
      setMessages([
        ...messages.slice(-18),
        { role: "user", content: text },
        { role: "assistant", content: generatedAnswer },
      ]);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to generate a response."
      );
    } finally {
      setActivePrompt("");
      setIsGenerating(false);
    }
  };

  const send = () => {
    const text = prompt.trim();
    if (!text || isGenerating) return;
    setPrompt("");
    void runPrompt(text);
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = search.trim();
    if (!query) return;
    setIsRepoPickerOpen(true);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sends, Shift+Enter inserts a new line
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const loadRepositories = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const username = githubUsername.trim();
    if (!username || isLoadingRepos) return;

    setGithubError("");
    setRepositories([]);
    setGithubAnalysis(null);
    setHasLoadedRepos(false);
    setIsLoadingRepos(true);
    try {
      const [repos, analysis] = await Promise.all([
        getGitHubRepos(username),
        analyzeGitHubProfile(username),
      ]);
      setRepositories(repos);
      setGithubAnalysis(analysis);
      setHasLoadedRepos(true);
    } catch (requestError) {
      setGithubError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load GitHub repositories."
      );
    } finally {
      setIsLoadingRepos(false);
    }
  };

  const attachRepository = (repo: GitHubRepository) => {
    const languages =
      githubAnalysis?.topLanguages.map(({ language }) => language).join(", ") ||
      "Not available";
    setPrompt(
      `${prompt.trim()}\n\nRepository: ${repo.name}\nDescription: ${repo.description || "No description"}\nURL: ${repo.url}\nPrimary language: ${repo.language || "Not specified"}\nStars: ${repo.stargazersCount}\nGitHub profile top languages: ${languages}`
    );
    setSelectedRepo(repo);
    setAnswer("");
    setProjectError("");
    setIsRepoPickerOpen(false);
  };

  const addGeneratedProject = async () => {
    if (!selectedRepo || !answer || isAddingProject) return;
    setProjectError("");
    setIsAddingProject(true);
    try {
      const skills = selectedRepo.language ? [selectedRepo.language] : [];
      let image = "";
      let coverNotice = "";
      try {
        image = await generateProjectCover({
          projectName: selectedRepo.name,
          summary: answer,
          description: selectedRepo.description || "",
          language: selectedRepo.language || "",
          skills,
        });
      } catch (coverError) {
        coverNotice =
          coverError instanceof Error
            ? `The project was added with a built-in preview because its AI cover could not be generated: ${coverError.message}`
            : "The project was added with a built-in preview because its AI cover could not be generated.";
      }

      const saved = await saveProject({
        id: String(selectedRepo.id),
        name: selectedRepo.name,
        description: answer,
        url: selectedRepo.url,
        language: selectedRepo.language,
        skills,
        image,
      });
      if (saved.ok) {
        const notice = addNotification(
          coverNotice ? "Project added without AI cover" : "Project added",
          [
            `${selectedRepo.name} was added to your portfolio.`,
            saved.message,
            coverNotice,
          ]
            .filter(Boolean)
            .join(" ")
        );
        if (!notice.ok) {
          console.error(
            "Project saved, but its notification could not be stored.",
            notice.message
          );
        }
        navigate("/my-portfolio");
      } else {
        setProjectError([saved.message, coverNotice].filter(Boolean).join(" "));
      }
    } catch (requestError) {
      setProjectError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to add this project to your portfolio."
      );
    } finally {
      setIsAddingProject(false);
    }
  };

  const filteredRepositories = repositories.filter((repo) => {
    const query = search.trim().toLowerCase();
    return (
      !query ||
      [repo.name, repo.description || "", repo.language || ""]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  });

  return (
    <div className='flex min-h-screen flex-col bg-white font-sans text-[#2b2548]'>
      {/* Top bar */}
      <header className='flex h-[76px] items-center justify-between bg-[#2a2147] px-5 sm:px-8'>
        <div className='flex items-center gap-4 sm:gap-28'>
          <Link to='/' className='flex items-center gap-2.5'>
            <span className='flex h-9 w-9 items-center justify-center rounded-lg bg-[#7a5cf0]'>
              <Sparkles className='h-5 w-5 text-white' />
            </span>
            <span className='text-3xl font-semibold tracking-tight text-white'>
              Folio<span className='text-[#7a5cf0]'> .</span>
            </span>
          </Link>

          <button
            type='button'
            onClick={() => setNotice("Upgrade plans are not available yet.")}
            className='flex h-11 items-center gap-2 rounded-full bg-gradient-to-b from-white via-[#b9b9c4] to-[#6e6e7a] px-7 text-sm font-medium text-[#2a2147] shadow-md'
          >
            <Crown className='h-5 w-5 fill-amber-400 text-amber-500' />
            Upgrade
          </button>
          <button
            type='button'
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className='grid size-10 place-items-center rounded-lg text-white/80 transition hover:bg-white/10 hover:text-white lg:hidden'
          >
            {menuOpen ? <X className='size-5' /> : <Menu className='size-5' />}
          </button>
        </div>

        <div className='flex items-center gap-5 sm:gap-7'>
          <form
            onSubmit={handleSearch}
            className='hidden h-8 w-64 items-center gap-2.5 rounded-lg border border-white/70 px-3 text-white sm:flex lg:w-80'
          >
            <label className='sr-only' htmlFor='assistant-search'>
              Search GitHub repositories
            </label>
            <Search className='h-3.5 w-3.5 shrink-0' />
            <input
              id='assistant-search'
              type='search'
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder='Search GitHub repositories...'
              className='w-full bg-transparent text-xs outline-none placeholder:text-white'
            />
          </form>
          <ThemeToggle className='text-white' />
          <NotificationBell />
          <button
            type='button'
            aria-label='Help'
            onClick={() => navigate("/help")}
            className='text-white/40 hover:text-white/70'
          >
            <CircleHelp className='h-6 w-6' />
          </button>
          <div className='relative'>
            <button
              type='button'
              aria-label={`Account${user?.name ? `: ${user.name}` : ""}`}
              aria-expanded={accountOpen}
              onClick={() => setAccountOpen((open) => !open)}
              className='flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#7a5cf0] bg-[#2a2147] text-sm font-semibold text-white'
            >
              <UserAvatar user={user} className='size-10' />
            </button>
            {accountOpen && (
              <div className='absolute right-0 top-full z-30 mt-2 w-56 rounded-lg bg-white p-2 text-sm text-[#2b2548] shadow-xl'>
                <div className='border-b border-gray-100 px-3 py-2'>
                  <p className='truncate font-semibold'>
                    {user?.name || "Account"}
                  </p>
                  <p className='truncate text-xs text-gray-500'>
                    {user?.email || ""}
                  </p>
                </div>
                {userError && (
                  <p className='px-3 py-2 text-xs text-red-600' role='alert'>
                    {userError}
                  </p>
                )}
                <Link
                  to='/my-portfolio'
                  onClick={() => setAccountOpen(false)}
                  className='block rounded px-3 py-2 hover:bg-gray-100'
                >
                  My portfolio
                </Link>
                <Link
                  to='/settings'
                  onClick={() => setAccountOpen(false)}
                  className='block rounded px-3 py-2 hover:bg-gray-100'
                >
                  Account settings
                </Link>
                <button
                  type='button'
                  onClick={() => {
                    logoutAccount();
                    navigate("/logout");
                  }}
                  className='w-full rounded px-3 py-2 text-left text-red-600 hover:bg-gray-100'
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className='flex flex-1'>
        <Sidebar
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          onLogout={() => {
            logoutAccount();
            navigate("/logout");
          }}
        />
        {/* Hero + composer */}
        <main className='mx-auto flex w-full max-w-[600px] flex-1 flex-col items-center px-5 pb-10 pt-16 sm:pt-24'>
          <span className='mb-5 flex h-5 w-5 items-center justify-center rounded-[5px] bg-[#6c4fe0]'>
            <Sparkles className='h-3 w-3 text-white' />
          </span>

          <h1 className='text-center text-3xl font-bold tracking-tight'>
            Folio AI Assistant
          </h1>
          <p className='mt-4 text-center text-[13px] text-[#4a4466]'>
            Ask anything to craft, refine, or polish your portfolio content.
          </p>

          <ul className='mt-8 flex flex-wrap items-center justify-center gap-2'>
            {SUGGESTIONS.map((s) => (
              <li key={s}>
                <button
                  type='button'
                  onClick={() => setPrompt(s)}
                  className='flex items-center gap-1.5 rounded-md bg-[#ece8fb] px-2.5 py-1.5 text-xs text-[#8b73e0] transition-colors hover:bg-[#e0d9f8]'
                >
                  <Sparkles className='h-2 w-2 text-[#b9a9f0]' />
                  {s}
                </button>
              </li>
            ))}
          </ul>

          {/* Composer */}
          <div className='mt-14 w-full rounded-xl border border-[#8f78ee] bg-white p-5 shadow-[0_0_14px_rgba(124,92,240,0.15)] transition-shadow focus-within:shadow-[0_0_18px_rgba(124,92,240,0.3)]'>
            <textarea
              ref={promptRef}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={onKeyDown}
              rows={3}
              placeholder='Ask anything to craft, refine, or polish your portfolio content.'
              className='w-full resize-none bg-transparent text-xs text-[#2b2548] outline-none placeholder:text-[#a5a1b5]'
            />

            <div className='mt-2 flex items-end justify-between'>
              <div className='flex items-center gap-2'>
                <button
                  type='button'
                  onClick={() => setIsRepoPickerOpen(true)}
                  className='rounded-md bg-[#2b2548] px-4 py-2 text-xs text-white transition-colors hover:bg-[#3a3260]'
                >
                  Attach Repo
                </button>
                <button
                  type='button'
                  onClick={() =>
                    setPrompt(
                      "Write a concise executive summary for my developer portfolio using the project details I provide."
                    )
                  }
                  className='flex items-center gap-1.5 rounded-md bg-[#2b2548] px-3 py-2 text-xs text-white transition-colors hover:bg-[#3a3260]'
                >
                  <Feather className='h-3 w-3' />
                  Executive Summary
                </button>
              </div>

              <button
                type='button'
                onClick={send}
                disabled={!prompt.trim() || isGenerating}
                aria-label='Send message'
                className='flex h-9 w-9 items-center justify-center rounded-xl bg-[#6c4fe0] text-white shadow-md shadow-[#6c4fe0]/40 transition-colors hover:bg-[#5b3fd0] disabled:opacity-50'
              >
                <ArrowRight className='h-5 w-5' />
              </button>
            </div>
          </div>

          {notice && (
            <p className='mt-4 text-sm text-[#6c4fe0]' role='status'>
              {notice}
              <button
                type='button'
                onClick={() => setNotice("")}
                className='ml-2 underline'
              >
                Dismiss
              </button>
            </p>
          )}

          {isRepoPickerOpen && (
            <div
              className='fixed inset-0 z-30 flex items-center justify-center bg-black/40 px-4'
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                  setIsRepoPickerOpen(false);
                }
              }}
            >
              <section
                role='dialog'
                aria-modal='true'
                aria-labelledby='github-repo-picker-title'
                className='w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl'
              >
                <h2
                  id='github-repo-picker-title'
                  className='text-lg font-semibold text-[#2b2548]'
                >
                  Attach a GitHub repository
                </h2>
                <form onSubmit={loadRepositories} className='mt-4 flex gap-2'>
                  <label className='sr-only' htmlFor='github-username'>
                    GitHub username
                  </label>
                  <input
                    id='github-username'
                    value={githubUsername}
                    onChange={(event) => {
                      setGithubUsername(event.target.value);
                      setHasLoadedRepos(false);
                      setRepositories([]);
                      setGithubAnalysis(null);
                    }}
                    placeholder='GitHub username'
                    autoComplete='username'
                    required
                    className='min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#6c4fe0]'
                  />
                  <button
                    type='submit'
                    disabled={isLoadingRepos}
                    className='rounded-lg bg-[#6c4fe0] px-4 py-2 text-sm font-medium text-white disabled:opacity-60'
                  >
                    {isLoadingRepos ? "Loading..." : "Load repos"}
                  </button>
                </form>

                {githubError && (
                  <p className='mt-3 text-sm text-red-600' role='alert'>
                    {githubError}
                  </p>
                )}
                {githubAnalysis && (
                  <p className='mt-3 text-xs text-[#4a4466]'>
                    {githubAnalysis.activitySummary.publicRepos} public repos ·{" "}
                    {githubAnalysis.activitySummary.followers} followers · Top
                    languages:{" "}
                    {githubAnalysis.topLanguages
                      .map(({ language }) => language)
                      .join(", ") || "Not available"}
                  </p>
                )}

                {repositories.length > 0 && (
                  <div className='mt-4'>
                    <label
                      className='mb-1 block text-xs font-medium text-[#4a4466]'
                      htmlFor='repository-filter'
                    >
                      Filter repositories
                    </label>
                    <input
                      id='repository-filter'
                      type='search'
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder='Name, description, or language'
                      className='w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#6c4fe0]'
                    />
                  </div>
                )}

                {filteredRepositories.length > 0 && (
                  <ul className='mt-4 max-h-64 space-y-2 overflow-y-auto'>
                    {filteredRepositories.map((repo) => (
                      <li key={repo.id}>
                        <button
                          type='button'
                          onClick={() => attachRepository(repo)}
                          className='w-full rounded-lg border border-gray-200 p-3 text-left hover:border-[#6c4fe0]'
                        >
                          <span className='block text-sm font-medium text-[#2b2548]'>
                            {repo.name}
                          </span>
                          <span className='mt-1 block text-xs text-[#4a4466]'>
                            {repo.description || "No description"}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {hasLoadedRepos &&
                  !isLoadingRepos &&
                  !githubError &&
                  repositories.length === 0 && (
                    <p className='mt-4 text-sm text-[#4a4466]'>
                      No public repositories found.
                    </p>
                  )}
                {hasLoadedRepos &&
                  !isLoadingRepos &&
                  !githubError &&
                  repositories.length > 0 &&
                  filteredRepositories.length === 0 && (
                    <p className='mt-4 text-sm text-[#4a4466]'>
                      No repositories match “{search}”.
                    </p>
                  )}

                <button
                  type='button'
                  onClick={() => setIsRepoPickerOpen(false)}
                  className='mt-5 text-sm font-medium text-[#6c4fe0]'
                >
                  Cancel
                </button>
              </section>
            </div>
          )}

          {messages.length > 0 && (
            <ol
              className='mt-5 w-full space-y-3'
              aria-label='Conversation with Folio AI'
              aria-live='polite'
            >
              {messages.map((message, index) => (
                <li
                  key={`${index}-${message.role}`}
                  className={`rounded-xl border p-4 text-sm leading-6 ${
                    message.role === "user"
                      ? "ml-8 border-[#d9d1f6] bg-[#f2effc]"
                      : "mr-8 border-[#e3def5] bg-[#faf9ff]"
                  }`}
                >
                  <span className='mb-1 block text-xs font-semibold text-[#6c4fe0]'>
                    {message.role === "user" ? "You" : "Folio AI"}
                  </span>
                  <p className='whitespace-pre-wrap'>{message.content}</p>
                </li>
              ))}
              {isGenerating && (
                <>
                  <li className='ml-8 rounded-xl border border-[#d9d1f6] bg-[#f2effc] p-4 text-sm leading-6'>
                    <span className='mb-1 block text-xs font-semibold text-[#6c4fe0]'>
                      You
                    </span>
                    <p className='whitespace-pre-wrap'>{activePrompt}</p>
                  </li>
                  <li className='mr-8 rounded-xl border border-[#e3def5] bg-[#faf9ff] p-4 text-sm leading-6'>
                    <span className='mb-1 block text-xs font-semibold text-[#6c4fe0]'>
                      Folio AI
                    </span>
                    <p className='whitespace-pre-wrap'>
                      {streamingAnswer || "Generating a response..."}
                    </p>
                  </li>
                </>
              )}
            </ol>
          )}
          {isGenerating && messages.length === 0 && (
            <div className='mt-5 w-full space-y-3' aria-live='polite'>
              <p className='ml-8 rounded-xl border border-[#d9d1f6] bg-[#f2effc] p-4 text-sm leading-6'>
                {activePrompt}
              </p>
              <p className='mr-8 rounded-xl border border-[#e3def5] bg-[#faf9ff] p-4 text-sm leading-6'>
                {streamingAnswer || "Generating a response..."}
              </p>
            </div>
          )}
          {(error || isGenerating) && (
            <p
              className={`mt-4 w-full text-sm ${error ? "text-red-600" : "text-[#6c4fe0]"}`}
              role={error ? "alert" : "status"}
            >
              {isGenerating ? "Generating a response..." : error}
            </p>
          )}
          {answer && selectedRepo && (
            <div className='mt-3 w-full'>
              {syncError && (
                <p className='mb-2 text-sm text-red-600' role='alert'>
                  {syncError}
                </p>
              )}
              {projectError && (
                <p className='mb-2 text-sm text-red-600' role='alert'>
                  {projectError}
                </p>
              )}
              <button
                type='button'
                onClick={() => void addGeneratedProject()}
                disabled={isAddingProject || isLoadingPortfolio}
                className='rounded-lg bg-[#6c4fe0] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5b3fd0] disabled:opacity-60'
              >
                {isLoadingPortfolio
                  ? "Loading portfolio..."
                  : isAddingProject
                    ? "Generating AI cover and saving..."
                    : "Add project to portfolio"}
              </button>
            </div>
          )}

          <p className='mt-8 flex items-center gap-2 text-xs text-[#4a4466]'>
            <Info className='h-3 w-3' />
            Shift + Enter for new line • Markdown supported
          </p>
        </main>
      </div>
    </div>
  );
}
