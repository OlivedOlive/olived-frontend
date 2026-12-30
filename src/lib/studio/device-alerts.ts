"use client";

import { useSyncExternalStore } from "react";
import { postJson } from "./post";
import { getPreferences, setPreferences } from "./preferences";

/** Whether this browser can show system alerts, and whether the person allowed them. */
export function alertPermission(): NotificationPermission | "unsupported" {
  return typeof window !== "undefined" && "Notification" in window ? Notification.permission : "unsupported";
}

const PERMISSION_EVENT = "olived-alert-permission";
const subscribePermission = (onChange: () => void) => {
  window.addEventListener(PERMISSION_EVENT, onChange);
  window.addEventListener("focus", onChange);
  return () => { window.removeEventListener(PERMISSION_EVENT, onChange); window.removeEventListener("focus", onChange); };
};
export const useAlertPermission = () => useSyncExternalStore(subscribePermission, alertPermission, () => "default" as const);

/** Safari on an iPhone or iPad only allows alerts once the site is on the home screen. */
export const needsHomeScreen = () =>
  alertPermission() === "unsupported" && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));

/** The server sends the alerts of this browser, so the open page must not show them a second time. */
let fromServer = false;

/**
 * Signs this browser up for alerts that arrive when OLIVED is closed (public/sw.js shows them). False when the browser
 * or the server cannot: the alerts then only show while the Studio is open in a tab.
 */
export async function connectDevice(): Promise<boolean> {
  fromServer = false;
  if (alertPermission() !== "granted" || !("serviceWorker" in navigator) || !("PushManager" in window)) return false;
  try {
    const { key } = (await (await fetch("/api/studio/notifications/push", { cache: "no-store" })).json()) as { key?: string | null };
    if (!key) return false;
    await navigator.serviceWorker.register("/sw.js");
    const { pushManager } = await navigator.serviceWorker.ready;
    const subscribe = () => pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    // An address made for other keys of the server is of no use any more.
    const address = await subscribe().catch(async () => {
      await (await pushManager.getSubscription())?.unsubscribe();
      return subscribe();
    });
    const { endpoint, keys } = address.toJSON();
    fromServer = (await postJson("/notifications/push", { endpoint, keys })).ok;
  } catch {
    // No connection to the browser's own service: the open page shows the alerts.
  }
  return fromServer;
}

/** Turns the alerts of this browser on or off. The browser's question must come straight from a click. */
export async function setAlerts(on: boolean) {
  if (on) {
    const state = alertPermission() === "default" ? await Notification.requestPermission() : alertPermission();
    window.dispatchEvent(new Event(PERMISSION_EVENT));
    setPreferences({ desktopAlerts: state === "granted" });
    if (state === "granted") await connectDevice();
    return;
  }
  setPreferences({ desktopAlerts: false });
  fromServer = false;
  await postJson("/notifications/push/off");
  const worker = await navigator.serviceWorker?.getRegistration().catch(() => undefined);
  await (await worker?.pushManager?.getSubscription())?.unsubscribe().catch(() => false);
}

/** "Try it": the whole way through the server when it sends the alerts, so the test is a real one. */
export async function tryAlert(title: string, body: string) {
  if (fromServer) {
    const result = await postJson<{ sent: number }>("/notifications/push/test", { title, body });
    if (result.ok && result.data.sent) return;
  }
  showAlert(title, body);
}

/** News found by the open page: shown here only when the server does not send it, and nobody is looking. */
export function alertFromPage(title: string, body?: string | null, link?: string | null) {
  if (!fromServer && getPreferences().desktopAlerts && document.visibilityState === "hidden") showAlert(title, body, link);
}

/** A system alert (outside the page). Clicking it brings the Studio forward and opens the link. */
function showAlert(title: string, body?: string | null, link?: string | null) {
  if (alertPermission() !== "granted") return;
  try {
    const alert = new Notification(title, { body: body ?? undefined, icon: "/icons/icon-192.png", tag: link ?? title });
    alert.onclick = () => {
      window.focus();
      if (link) window.location.assign(link);
      alert.close();
    };
  } catch {
    // Some mobile browsers only allow alerts from a service worker: the bell still shows the news.
  }
}

/** Two short soft notes, made in the browser (no sound file to load). */
export function playChime() {
  try {
    const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context) return;
    const audio = new Context();
    [660, 880].forEach((frequency, index) => {
      const start = audio.currentTime + index * .14;
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.type = "sine";
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0, start);
      volume.gain.linearRampToValueAtTime(.12, start + .02);
      volume.gain.exponentialRampToValueAtTime(.0001, start + .32);
      tone.connect(volume).connect(audio.destination);
      tone.start(start);
      tone.stop(start + .34);
    });
    setTimeout(() => void audio.close(), 900);
  } catch {
    // No sound: nothing else to do.
  }
}
