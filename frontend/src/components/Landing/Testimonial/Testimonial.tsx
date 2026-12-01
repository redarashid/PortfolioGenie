import { useState } from "react";
import useAuthUser from "../../../hooks/useAuthUser";
import { hasAuthToken } from "../../../services/auth.service";
import { usePortfolioDraft } from "../../Portfolio/usePortfolioDraft";

interface TestimonialData {
  quote: string;
  name: string;
  role: string;
}

const testimonial: TestimonialData = {
  quote:
    "Folio made my side projects sound like the real product work they are. I stopped apologizing for being junior—and started getting interviews.",
  name: "Rashed Reda",
  role: "Frontend Developer · Hired at Freealance",
};

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "?";
}

export default function Testimonial() {
  const { user, error: accountError } = useAuthUser();
  const { draft, syncError } = usePortfolioDraft();
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const isSignedIn = Boolean(user) || hasAuthToken();
  const name = isSignedIn
    ? draft.personal.fullName.trim() || user?.name || "Your name"
    : testimonial.name;
  const role = isSignedIn
    ? draft.personal.title.trim() || "Professional profile"
    : testimonial.role;
  const avatarUrl = isSignedIn
    ? draft.personal.profileImage || user?.avatarUrl || null
    : null;

  return (
    <section className="bg-[#EAE6FB] px-6 pb-[90px] pt-20">
      <figure className="mx-auto flex max-w-[780px] flex-col items-center text-center">
        <span
          aria-hidden="true"
          className="font-sans text-[56px] font-bold leading-none text-[#6B5BDB]"
        >
          “
        </span>

        {isSignedIn ? (
          <p className="mt-4 text-[28px] font-medium leading-[39px] tracking-[-0.01em] text-[#1C1633]">
            {draft.about.summary.trim() ||
              "Your professional story will appear here as you complete your portfolio."}
          </p>
        ) : (
          <blockquote className="mt-4 text-[28px] font-medium leading-[39px] tracking-[-0.01em] text-[#1C1633]">
            {testimonial.quote}
          </blockquote>
        )}

        <figcaption className="mt-12 flex items-center gap-3 text-left">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#C4BAEF] text-base font-medium text-[#6B5BDB]">
            {getInitials(name)}
            {avatarUrl && failedAvatarUrl !== avatarUrl && (
              <img
                src={avatarUrl}
                alt=""
                className="absolute inset-0 size-full rounded-full object-cover"
                onError={() => setFailedAvatarUrl(avatarUrl)}
              />
            )}
          </div>
          <div>
            <p className="text-[15px] font-medium leading-5 text-[#1C1633]">
              {name}
            </p>
            <p className="text-[13px] leading-5 text-[#9C98AD]">
              {role}
            </p>
          </div>
        </figcaption>
        {isSignedIn && (accountError || syncError) && (
          <p className="mt-4 text-sm text-amber-900" role="status">
            Unable to refresh your portfolio profile: {accountError || syncError}
          </p>
        )}
      </figure>
    </section>
  );
}
