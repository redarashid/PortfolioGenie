import { CheckCircleIcon, EyeIcon } from "../Workspace/icons";

interface SaveBarProps {
  lastSaved: Date | null;
  onSave: () => void;
  onPreview?: () => void;
  isSaving?: boolean;
  saveMessage?: string;
}

export default function SaveBar({
  lastSaved,
  onSave,
  onPreview,
  isSaving = false,
  saveMessage,
}: SaveBarProps) {
  const savedLabel = lastSaved
    ? lastSaved.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "Never";

  return (
    <div className="sticky bottom-0 z-20 flex flex-col gap-3 border-t border-white/10 bg-folio-dark/95 px-4 py-3 text-white shadow-[0_-12px_30px_rgba(27,26,51,0.12)] backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-4 lg:px-10">
      <p className="flex items-center gap-3 text-sm" role="status">
        <span className="size-3 shrink-0 rounded-full bg-[#38c7b5]" aria-hidden="true" />
        <span>
          {lastSaved ? "Draft saved on this device" : "Changes save as you edit"} • Last saved: {savedLabel}
          {saveMessage && <span className="ml-2 text-folio-soft">{saveMessage}</span>}
        </span>
      </p>

      <div className="flex gap-3 [&>button]:flex-1 sm:[&>button]:flex-none">
        <button
          type="button"
          onClick={onPreview}
          disabled={isSaving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-3 text-xs whitespace-nowrap sm:px-5 sm:text-sm font-semibold text-folio-ink transition hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-70"
        >
          <EyeIcon className="size-4" />
          Preview Portfolio
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-folio-purple px-3 py-3 text-xs whitespace-nowrap sm:px-5 sm:text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-folio-soft disabled:cursor-wait disabled:opacity-70"
        >
          <CheckCircleIcon className="size-4" />
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
