"use client";

/** Whether this browser can show system alerts, and whether the person allowed them. */
export function alertPermission(): NotificationPermission | "unsupported" {
  return typeof window !== "undefined" && "Notification" in window ? Notification.permission : "unsupported";
}

/** A system alert (outside the page). Clicking it brings the Studio forward and opens the link. */
export function showAlert(title: string, body?: string | null, link?: string | null) {
  if (alertPermission() !== "granted") return;
  try {
    const alert = new Notification(title, { body: body ?? undefined, icon: "/favicon.ico", tag: link ?? title });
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
