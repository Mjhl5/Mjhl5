// Is the app shown inside another page (e.g. the Claude artifact viewer)? There, browser dialogs,
// printing and normal downloads are blocked, so the app offers its own replacements.
export function isFramed(): boolean {
  try {
    return window.top !== window.self;
  } catch {
    return true;
  }
}
