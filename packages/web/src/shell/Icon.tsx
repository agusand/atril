import type { JSX } from "react";

/** One set, drawn on a grid of 24 with the same stroke. An icon goes with words, except where its button says them. */
const shapes = {
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4",
  moon: "M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2Z",
  notes: "M12 6.8C10.4 5.4 7.8 4.8 3.5 5v13.2c4.3-.2 6.9.4 8.5 1.8 1.6-1.4 4.2-2 8.5-1.8V5c-4.3-.2-6.9.4-8.5 1.8ZM12 6.8V20",
  books: "M4.5 4.5h4v15h-4zM8.5 7h3.5v12.5H8.5zM13.8 6.2l3.5-.9 3.4 13.2-3.5.9z",
  route: "M6 4.5v15M6 5h.01M6 12h.01M6 19h.01M10.5 5H19M10.5 12h6M10.5 19H19",
  steps: "M9.5 6.5H20M9.5 12H20M9.5 17.5H20M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01",
  pencil: "M4 20l.9-4L16 4.9a1.8 1.8 0 0 1 2.6 0l.5.5a1.8 1.8 0 0 1 0 2.6L8 19.1 4 20ZM14.3 6.7l3 3",
  doubt: "M4 5.5h16v11h-8.5L7 20v-3.5H4v-11ZM10 9.3a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6.9M12 14.1h.01",
  back: "M9 7l-5 5 5 5M4.5 12H20",
  forward: "M15 7l5 5-5 5M19.5 12H4",
  previous: "M14.5 5.5 8 12l6.5 6.5",
  next: "M9.5 5.5 16 12l-6.5 6.5",
  less: "M5.5 12h13",
  more: "M5.5 12h13M12 5.5v13",
  again: "M4.5 12a7.5 7.5 0 1 0 2.4-5.5L4.5 8.7M4.5 4.2v4.5H9",
  hint: "M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.7 10.7c.5.5.7 1 .7 1.8h6c0-.8.2-1.3.7-1.8A6 6 0 0 0 12 3.5Z",
  paper: "M6 3.5h8.5L18.5 7.5v13H6v-17ZM14.5 3.5v4h4M9 12h6.5M9 15.5h6.5",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 9.3a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4Z",
  play: "M7.5 4.8v14.4L19 12 7.5 4.8Z",
  close: "M6 6l12 12M18 6 6 18",
  info: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM12 11v5.5M12 7.8h.01",
  saved: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM8.2 12.3l2.6 2.6 5-5.4",
  saving: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM8.3 12h.01M12 12h.01M15.7 12h.01",
  attention: "M12 3.8 2.8 19.7h18.4L12 3.8ZM12 9.8v4.6M12 17h.01",
  unsaved: "M7 18.5a4 4 0 0 1-.5-7.9A5.5 5.5 0 0 1 14 6.2M17.3 9.6a4.5 4.5 0 0 1 1.7 8.3M4 4l16 16.5",
} as const;

export type IconName = keyof typeof shapes;

export function Icon({ name }: { name: IconName }): JSX.Element {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" data-icon={name}><path d={shapes[name]} /></svg>;
}
