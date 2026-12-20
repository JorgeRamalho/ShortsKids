import { StarIcon } from "./StarIcon";

export type NavIconId = "home" | "explore" | "heart" | "star" | "lock" | "user" | "pc";

const stroke = {
  fill: "none" as const,
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function NavIcon({
  id,
  active = false,
  className = "h-6 w-6",
}: {
  id: NavIconId;
  active?: boolean;
  className?: string;
}) {
  if (id === "star") {
    return <StarIcon filled={active} className={className} />;
  }

  if (id === "heart") {
    if (active) {
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12 21s-6.7-4.35-9.33-8.18C.74 9.88 2.64 6 6.2 6c1.93 0 3.68.98 4.7 2.47C12.12 6.98 13.87 6 15.8 6c3.56 0 5.46 3.88 3.53 6.82C18.7 16.65 12 21 12 21z" />
        </svg>
      );
    }
    return (
      <svg className={className} viewBox="0 0 24 24" aria-hidden {...stroke}>
        <path d="M12 21s-6.7-4.35-9.33-8.18C.74 9.88 2.64 6 6.2 6c1.93 0 3.68.98 4.7 2.47C12.12 6.98 13.87 6 15.8 6c3.56 0 5.46 3.88 3.53 6.82C18.7 16.65 12 21 12 21z" />
      </svg>
    );
  }

  if (id === "home") {
    return (
      <svg className={className} viewBox="0 0 24 24" aria-hidden {...stroke}>
        <path d="M4 10.5 12 4l8 6.5V20a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 20v-9.5z" />
      </svg>
    );
  }

  if (id === "explore") {
    return (
      <svg className={className} viewBox="0 0 24 24" aria-hidden {...stroke}>
        <circle cx="10.5" cy="10.5" r="6.25" />
        <path d="m15.75 15.75 5.25 5.25" />
      </svg>
    );
  }

  if (id === "user") {
    return (
      <svg className={className} viewBox="0 0 24 24" aria-hidden {...stroke}>
        <circle cx="12" cy="8" r="3.75" />
        <path d="M5 20.5c1.35-4.1 4.35-6.25 7-6.25s5.65 2.15 7 6.25" />
      </svg>
    );
  }

  if (id === "pc") {
    return (
      <svg className={className} viewBox="0 0 24 24" aria-hidden {...stroke}>
        <rect x="3.5" y="4.5" width="17" height="11.5" rx="1.75" />
        <path d="M8 19.5h8" />
        <path d="M10 19.5v-2.5h4v2.5" />
        {active ? <circle cx="12" cy="10.25" r="1" fill="currentColor" stroke="none" /> : null}
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      {active ? <circle cx="12" cy="16" r="1.25" fill="currentColor" stroke="none" /> : null}
    </svg>
  );
}