import type { WorkExperience } from "./types";

interface Props {
  experiences: WorkExperience[];
  onAdd: () => void;
  onUpdate: (id: string, patch: Partial<WorkExperience>) => void;
  onRemove: (id: string) => void;
}

const employmentTypes = [
  "Full-time",
  "Part-time",
  "Internship",
  "Freelance",
  "Contract",
  "Temporary",
] as const;

export default function WorkExperienceSection({
  experiences,
  onAdd,
  onUpdate,
  onRemove,
}: Props) {
  return (
    <section className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-50 text-folio-purple ring-1 ring-violet-100">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="16" height="20" x="4" y="2" rx="2" />
              <path d="M8 6h8M8 10h8M8 14h4" />
            </svg>
          </div>

          <div>
            <h2 className="text-xl font-bold text-folio-ink">Work Experience</h2>
            <p className="mt-1 text-sm text-folio-muted">
              Showcase your career trajectory, roles, and key contributions.
            </p>
          </div>
        </div>

        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold tracking-wide text-slate-500">
          SEC. 04
        </span>
      </div>

      <div className="space-y-5">
        {experiences.map((experience, index) => (
          <div
            key={experience.id}
            className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5"
          >
            <div className="mb-5 flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-sm font-semibold text-folio-ink">
                Position #{index + 1}
              </h3>

              <button
                type="button"
                onClick={() => onRemove(experience.id)}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 hover:text-rose-700"
              >
                Remove
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Job Title">
                <input
                  value={experience.jobTitle}
                  onChange={(e) =>
                    onUpdate(experience.id, { jobTitle: e.target.value })
                  }
                  placeholder="e.g. Staff Software Engineer"
                  className={inputClass}
                />
              </Field>

              <Field label="Company Name">
                <input
                  value={experience.companyName}
                  onChange={(e) =>
                    onUpdate(experience.id, { companyName: e.target.value })
                  }
                  placeholder="e.g. Acme Corp / Stripe"
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label="Employment Type">
                <select
                  value={experience.employmentType}
                  onChange={(e) =>
                    onUpdate(experience.id, {
                      employmentType: e.target
                        .value as WorkExperience["employmentType"],
                    })
                  }
                  className={inputClass}
                >
                    <option value="" disabled>
                      Select Type
                    </option>
                  {employmentTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Start Date">
                <input
                  type="month"
                  value={experience.startDate}
                  onChange={(e) =>
                    onUpdate(experience.id, { startDate: e.target.value })
                  }
                  className={inputClass}
                />
              </Field>

              <Field label="End Date">
                <input
                  type="month"
                  value={experience.endDate}
                  disabled={experience.currentlyWorking}
                  onChange={(e) =>
                    onUpdate(experience.id, { endDate: e.target.value })
                  }
                  className={inputClass}
                />
              </Field>
            </div>

            <label className="mt-4 flex items-center gap-2 text-xs text-gray-500">
              <input
                type="checkbox"
                checked={experience.currentlyWorking}
                onChange={(e) =>
                  onUpdate(experience.id, {
                    currentlyWorking: e.target.checked,
                    endDate: e.target.checked ? "" : experience.endDate,
                  })
                }
                className="accent-purple-600"
              />
              Currently Working Here
            </label>
            <div className="mt-4">
              <Field label="Role Description & Achievements">
                <textarea
                  rows={4}
                  value={experience.description}
                  onChange={(e) =>
                    onUpdate(experience.id, { description: e.target.value })
                  }
                  placeholder="Describe your key projects, architectural decisions, and impact metrics..."
                  className={`${inputClass} resize-y`}
                />
              </Field>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onAdd}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-violet-200 bg-violet-50/50 py-4 text-sm font-semibold text-folio-purple transition hover:border-violet-300 hover:bg-violet-50"
      >
        + Add Another Experience
      </button>
    </section>
  );
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-folio-ink outline-none transition focus:border-folio-purple focus:ring-4 focus:ring-violet-100 disabled:bg-slate-100";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-folio-ink">
        {label}
      </label>
      {children}
    </div>
  );
}
