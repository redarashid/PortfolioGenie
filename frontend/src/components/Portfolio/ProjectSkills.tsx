interface ProjectSkillsProps {
  skills: string[];
  accentColor?: string;
  accentBackground?: string;
}

export default function ProjectSkills({
  skills,
  accentColor = "#5b4acb",
  accentBackground = "#f0edff",
}: ProjectSkillsProps) {
  const visibleSkills = skills.filter((skill) => skill.trim());

  return (
    <div className="mt-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
        Skills used
      </p>
      {visibleSkills.length ? (
        <ul className="mt-2 flex flex-wrap gap-2">
          {visibleSkills.map((skill) => (
            <li
              key={skill}
              className="rounded-full px-3 py-1.5 text-xs font-semibold"
              style={{
                color: accentColor,
                backgroundColor: accentBackground,
              }}
            >
              {skill}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-slate-500">
          Add project skills in the portfolio editor.
        </p>
      )}
    </div>
  );
}
