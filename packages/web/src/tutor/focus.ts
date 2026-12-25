/** Where one writes to the tutor, and the whole of it. */
export const [FIELD, PANEL] = ["tutor-field", "tutor"];

/** Takes the focus to where one writes to the tutor or, if one cannot, to the panel. On a screen that is touched, the keyboard would cover the conversation. */
export function goToTutor(): void {
  if (matchMedia("(hover: hover)").matches) (document.getElementById(FIELD) ?? document.getElementById(PANEL))?.focus({ preventScroll: true });
}
