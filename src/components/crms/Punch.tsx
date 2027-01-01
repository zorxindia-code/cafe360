"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { punchAction } from "@/app/crms/actions";

type State = { tone: "ok" | "err" | "warn"; text: string } | null;

/**
 * Check in and out. Location is asked for only when a button is pressed: one fresh, high-accuracy
 * reading, sent once. The server measures the distance and sets the time. Browser location can be
 * faked with special tools, so this is a reasonable check, not proof.
 */
export default function Punch({ canIn, canOut }: { canIn: boolean; canOut: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"in" | "out" | null>(null);
  const [msg, setMsg] = useState<State>(null);

  function locate(): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
      if (!("geolocation" in navigator)) return reject(new Error("This browser cannot share its location. Use a phone or a browser with location."));
      navigator.geolocation.getCurrentPosition(resolve, (e) => reject(new Error(
        e.code === e.PERMISSION_DENIED ? "Location access is blocked. Allow location for this site in your browser or phone settings, then try again."
          : e.code === e.TIMEOUT ? "Getting your location took too long. Move near a window or outside and try again."
          : "Your location could not be found. Turn on location services and try again.")), { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
    });
  }

  async function go(kind: "in" | "out") {
    setBusy(kind);
    setMsg({ tone: "warn", text: "Getting your location…" });
    try {
      const p = await locate();
      const r = await punchAction(kind, { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy, takenAt: p.timestamp, sentAt: Date.now() });
      setMsg({ tone: r.ok ? "ok" : "err", text: `${r.ok ? "Location verified. " : ""}${r.message}` });
      if (r.ok) router.refresh();
    } catch (e) {
      setMsg({ tone: "err", text: e instanceof Error ? e.message : "Something went wrong. Please try again." });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <div className="cr-punch">
        <button className="cr-btn cr-btn-big" type="button" disabled={!canIn || !!busy} onClick={() => go("in")}>{busy === "in" ? "Checking…" : "Check In"}</button>
        <button className="cr-btn cr-btn-big cr-btn-line" type="button" disabled={!canOut || !!busy} onClick={() => go("out")}>{busy === "out" ? "Checking…" : "Check Out"}</button>
      </div>
      <p className={msg ? `cr-msg cr-msg-${msg.tone}` : "cr-muted"} role="status" aria-live="polite">
        {msg ? msg.text : "Your location is checked only when you press Check In or Check Out."}
      </p>
    </div>
  );
}
