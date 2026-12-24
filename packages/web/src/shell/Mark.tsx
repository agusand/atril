import type { JSX } from "react";

/** The mark of `public/icon.svg` without its blue square, in the ink of the page. */
export function Mark(): JSX.Element {
  return (
    <svg className="mark" viewBox="2 5.5 40.2 37" fill="currentColor" aria-hidden="true">
      <path d="M22.300 7.500h4.900L40.200 40.500h-7.400Z" /><path d="M22.300 7.500 24.300 12.600 13.300 40.500H9.700Z" />
      <path d="M4 28.200h31.500v3.400H4Z" /><path d="M4 22.600h3.400v9H4Z" />
    </svg>
  );
}
