function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function formatProjectDescription(
  description: string,
  projectName = "",
): string {
  const formatted = description
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/\bRepository\s*:\s*(?:\[[^\]]+\]\(https?:\/\/[^)]+\)|\S+)?/gi, " ")
    .replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g, "$1")
    .replace(/\b(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s)\]]+/gi, " ")
    .replace(/\bhttps?:\/\/[^\s)\]]+/gi, " ")
    .replace(/\bPrimary Language\s*:\s*[^|\n-]+/gi, " ")
    .replace(/\bGitHub Stars\s*:\s*\d+/gi, " ")
    .replace(/\bProject Title\s*:\s*[\s\S]*?(?=\b(?:Overview|Summary|Description)\s*:|$)/gi, "")
    .replace(/\b(?:Overview|Summary|Description)\s*:\s*/gi, "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/[*`~]/g, "")
    .replace(/(^|[\s([{])_([^_]+)_(?=$|[\s.,!?)}\]])/g, "$1$2")
    .replace(/\s+[-|•]\s+/g, " · ")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/(?:\s*(?:·|[-|•])\s*){2,}/g, " · ")
    .replace(/^(?:[·,;:\s-])+|(?:[·,;:\s-])+$/g, "")
    .trim();

  const normalizedName = projectName.trim();
  if (!normalizedName) return formatted;
  if (formatted.toLowerCase() === normalizedName.toLowerCase()) return "";

  const projectPrefix = new RegExp(
    `^${escapeRegExp(normalizedName)}(?:\\s*(?:·|[-–—:])\\s*|\\s+)`,
    "i",
  );
  return formatted.replace(projectPrefix, "").trim();
}
