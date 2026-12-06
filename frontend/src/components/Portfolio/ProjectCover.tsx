import { useState } from "react";
import { Code2 } from "lucide-react";

interface ProjectCoverProps {
  projectName: string;
  repositoryUrl: string;
  accentColor?: string;
  accentBackground?: string;
}

function getGitHubPreviewUrl(repositoryUrl: string): string | null {
  try {
    const url = new URL(repositoryUrl);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      !["github.com", "www.github.com"].includes(url.hostname.toLowerCase())
    ) {
      return null;
    }

    const [owner, repository] = url.pathname
      .split("/")
      .filter(Boolean)
      .slice(0, 2);
    if (!owner || !repository) return null;

    return `https://opengraph.githubassets.com/1/${encodeURIComponent(owner)}/${encodeURIComponent(repository.replace(/\.git$/i, ""))}`;
  } catch {
    return null;
  }
}

export default function ProjectCover({
  projectName,
  repositoryUrl,
  accentColor = "#6c5ce7",
  accentBackground = "#f0edff",
}: ProjectCoverProps) {
  const imageUrl = getGitHubPreviewUrl(repositoryUrl);
  const [failedImageUrl, setFailedImageUrl] = useState("");
  const showImage = imageUrl && failedImageUrl !== imageUrl;

  return (
    <div
      role="img"
      aria-label={`${projectName} project preview`}
      className="relative isolate aspect-[16/9] overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-violet-100 via-indigo-50 to-sky-100"
      style={{
        backgroundImage: showImage
          ? undefined
          : `linear-gradient(135deg, ${accentBackground}, #e0e7ff 55%, #dbeafe)`,
      }}
    >
      {showImage ? (
        <img
          src={imageUrl}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-[1.03]"
          onError={() => setFailedImageUrl(imageUrl)}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
          <span
            className="grid size-12 place-items-center rounded-2xl bg-white/80 shadow-sm"
            style={{ color: accentColor }}
          >
            <Code2 className="size-6" aria-hidden="true" />
          </span>
          <span className="max-w-full truncate text-base font-semibold text-slate-700">
            {projectName}
          </span>
          <span className="text-xs font-medium uppercase tracking-[0.16em] text-slate-500">
            Project preview
          </span>
        </div>
      )}
      {showImage && (
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/25 via-transparent to-white/5"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
