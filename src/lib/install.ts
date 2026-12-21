// "Install app" on the website: keeps the browser's install prompt (Chrome/Android) for a button in Help.
type Prompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let saved: Prompt | null = null;

export function listenForInstall() {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    saved = e as Prompt;
    window.dispatchEvent(new Event("installchange"));
  });
  window.addEventListener("appinstalled", () => { saved = null; window.dispatchEvent(new Event("installchange")); });
}
export const canInstall = () => saved !== null;
export async function install(): Promise<boolean> {
  if (!saved) return false;
  await saved.prompt();
  const { outcome } = await saved.userChoice;
  saved = null;
  window.dispatchEvent(new Event("installchange"));
  return outcome === "accepted";
}
