import type { ReactNode } from "react";

export type IconName =
  | "book"
  | "cube"
  | "listChecks"
  | "diagnostics"
  | "quiz"
  | "help"
  | "search"
  | "close"
  | "filter"
  | "arrowLeft"
  | "arrowRight"
  | "chevronRight"
  | "chevronDown"
  | "car"
  | "externalLink"
  | "check"
  | "tag"
  | "eye"
  | "reset"
  | "expand"
  | "wrench"
  | "shield"
  | "clock"
  | "download"
  | "upload"
  | "trash"
  | "route";

const ICONS: Record<IconName, ReactNode> = {
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
      <path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z" />
    </>
  ),
  cube: (
    <>
      <path d="m12 3 8 4.5V16L12 21l-8-5V7.5z" />
      <path d="m4.3 7.7 7.7 4.4 7.7-4.4M12 12v9" />
    </>
  ),
  listChecks: (
    <>
      <path d="m3 6 1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17" />
      <path d="M10 6h11M10 12h11M10 18h11" />
    </>
  ),
  diagnostics: <path d="M3 12h4l2-6 4 12 2-6h6" />,
  quiz: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9a2.5 2.5 0 1 1 4 2c-.9.6-1.6 1.1-1.6 2.3" />
      <path d="M12 17h.01" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9a2.5 2.5 0 1 1 4 2c-.9.6-1.6 1.1-1.6 2.3" />
      <path d="M12 17h.01" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.6-3.6" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  filter: (
    <>
      <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="8" cy="17" r="2" />
    </>
  ),
  arrowLeft: <path d="M19 12H5m6-6-6 6 6 6" />,
  arrowRight: <path d="M5 12h14m-6-6 6 6-6 6" />,
  chevronRight: <path d="m9 5 7 7-7 7" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  car: (
    <>
      <path d="M5 11.2 6.7 7a2 2 0 0 1 1.9-1.3h6.8A2 2 0 0 1 17.3 7L19 11.2" />
      <path d="M3.5 11.5h17v5.2a1 1 0 0 1-1 1h-1.2a1 1 0 0 1-1-1v-1.3H6.7v1.3a1 1 0 0 1-1 1H4.5a1 1 0 0 1-1-1z" />
      <path d="M7.6 14.4h.01M16.4 14.4h.01" />
    </>
  ),
  externalLink: (
    <>
      <path d="M14 4h6v6M20 4l-9 9" />
      <path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" />
    </>
  ),
  check: <path d="m5 12 4.5 4.5L19 7" />,
  tag: (
    <>
      <path d="M20 13 13 20l-9-9V4h7z" />
      <circle cx="8.5" cy="8.5" r="1.2" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  reset: (
    <>
      <path d="M4 4v6h6" />
      <path d="M5.6 15a8 8 0 1 0 1.2-8.4L4 10" />
    </>
  ),
  expand: (
    <>
      <path d="M4 12h16M7 9l-3 3 3 3M17 9l3 3-3 3" />
      <path d="M12 4v16" opacity="0.35" />
    </>
  ),
  wrench: (
    <path d="M14.5 6a4.5 4.5 0 0 0-5.7 5.7L3 17.5V21h3.5l5.8-5.8A4.5 4.5 0 0 0 18 9.5L15.5 12 12 8.5z" />
  ),
  shield: (
    <>
      <path d="M12 3 5 6v5c0 4.6 2.8 8.1 7 10 4.2-1.9 7-5.4 7-10V6z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12m0 0 4-4m-4 4-4-4" />
      <path d="M5 20h14" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4m0 0L8 8m4-4 4 4" />
      <path d="M5 20h14" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
      <path d="M10 11v5M14 11v5" />
    </>
  ),
  route: (
    <>
      <circle cx="6" cy="19" r="2.2" />
      <circle cx="18" cy="5" r="2.2" />
      <path d="M8 19h5a4 4 0 0 0 0-8H9a4 4 0 0 1 0-8h6.5" />
    </>
  ),
};

export function Icon({
  name,
  size = 18,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={`icon${className ? ` ${className}` : ""}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICONS[name]}
    </svg>
  );
}
