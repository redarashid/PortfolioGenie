import type { Education } from "./types";

interface Props {
  education: Education[];
  onAdd: () => void;
  onUpdate: (id: string, patch: Partial<Education>) => void;
  onRemove: (id: string) => void;
}

export default function EducationSection({
  education,
  onAdd,
  onUpdate,
  onRemove,
}: Props) {
  return (
    <section className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
      {/* Section Header */}
      <div className="mb-6 flex items-center justify-between gap-4 border-b border-slate-100 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-50 text-folio-purple ring-1 ring-violet-100">
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m22 10-10-5-10 5 10 5 10-5Z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
              <path d="M22 10v6" />
            </svg>
          </div>

          <div>
            <h2 className="text-xl font-bold text-folio-ink">Education</h2>
            <p className="mt-1 text-sm text-folio-muted">
              Add your academic degrees, certifications, or bootcamp credentials.
            </p>
          </div>
        </div>

        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold tracking-wide text-slate-500">
          SEC. 05
        </span>
      </div>
      <div className="space-y-5">
        {education.map((item, index) => (
          <div
            key={item.id}
            className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-6"
          >
            <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-5">
              <h3 className="text-sm font-semibold text-folio-ink">
                Credential #{index + 1}
              </h3>

              <div className="flex items-center gap-4">
                <span className="text-xs font-medium text-slate-500">
                  Degree or Diploma
                </span>

                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  className="rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 hover:text-rose-700"
                >
                  Remove
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Field label="Degree">
                <input
                  value={item.degree}
                  onChange={(e) =>
                    onUpdate(item.id, { degree: e.target.value })
                  }
                  placeholder="e.g. Bachelor of Science"
                  className={inputClass}
                />
              </Field>

              <Field label="University / Institution">
                <input
                  value={item.institution}
                  onChange={(e) =>
                    onUpdate(item.id, { institution: e.target.value })
                  }
                  placeholder="e.g. Stanford University / MIT"
                  className={inputClass}
                />
              </Field>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
              <Field label="Field of Study">
                <input
                  value={item.fieldOfStudy}
                  onChange={(e) =>
                    onUpdate(item.id, { fieldOfStudy: e.target.value })
                  }
                  placeholder="e.g. Computer Science"
                  className={inputClass}
                />
              </Field>

              <Field label="Start Year">
                <input
                  type="number"
                  value={item.startYear}
                  onChange={(e) =>
                    onUpdate(item.id, { startYear: e.target.value })
                  }
                  placeholder="e.g. 2018"
                  className={inputClass}
                />
              </Field>

              <Field label="Graduation Year">
                <input
                  type="number"
                  value={item.graduationYear}
                  onChange={(e) =>
                    onUpdate(item.id, { graduationYear: e.target.value })
                  }
                  placeholder="e.g. 2022"
                  className={inputClass}
                />
              </Field>
            </div>
            <div className="mt-5">
              <Field label="Description (Optional)">
                <textarea
                  rows={4}
                  value={item.description}
                  onChange={(e) =>
                    onUpdate(item.id, { description: e.target.value })
                  }
                  placeholder="Honors, coursework, thesis, or relevant activities..."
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
        className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-violet-200 bg-violet-50/50 py-4 text-sm font-semibold text-folio-purple transition hover:border-violet-300 hover:bg-violet-50"
      >
        <span className="text-lg">+</span>
        Add Another Education
      </button>
    </section>
  );
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-folio-ink outline-none transition focus:border-folio-purple focus:ring-4 focus:ring-violet-100";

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