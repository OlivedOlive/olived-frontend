/** Chrome and Edge offer the installation once, soon after the page opens: kept here until the visitor asks for it. */
type InstallPrompt = Event & { prompt: () => Promise<{ outcome: "accepted" | "dismissed" }> };
declare global {
  interface Window { olivedInstall?: InstallPrompt | null }
}
export const INSTALL_EVENT = "olived-install";

/** Runs before the page's own scripts (app/[lang]/layout), so the offer is never missed. */
export const installScript = `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.olivedInstall=e;dispatchEvent(new Event("${INSTALL_EVENT}"))});addEventListener("appinstalled",function(){window.olivedInstall=null;dispatchEvent(new Event("${INSTALL_EVENT}"))})`;

export const installReady = () => Boolean(window.olivedInstall);
export const isInstalled = () => window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;

export function onInstallChange(tell: () => void) {
  window.addEventListener(INSTALL_EVENT, tell);
  return () => window.removeEventListener(INSTALL_EVENT, tell);
}

/** Opens the browser's own question. It can be asked once only, so the offer is dropped afterwards. */
export async function install() {
  const offer = window.olivedInstall;
  if (!offer) return;
  window.olivedInstall = null;
  await offer.prompt();
  window.dispatchEvent(new Event(INSTALL_EVENT));
}
