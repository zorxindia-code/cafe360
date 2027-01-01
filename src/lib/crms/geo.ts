// Office location and the distance check for attendance. Pure module (no server imports).

/**
 * CAFE360's map pin, the same one the public site uses (src/data/locations.ts). The address's plus
 * code, 47XV+XQ2 (in full 7HQQ47XV+XQ2), decodes to 25.1498875, 55.2943906, 12.5 m from this pin.
 * The Super Admin can change the location and the radius in CRMS settings.
 */
export const DEFAULT_OFFICE = {
  lat: 25.1497789,
  lng: 55.2944217,
  radius: 500,
  /** A reading whose reported accuracy is worse than this is refused as unreliable. */
  maxAccuracy: 100,
  address: "47XV+XQ2, Muscat St, Nadd Al Shiba First, Nad Al Sheba, Dubai, United Arab Emirates",
};
export type Office = typeof DEFAULT_OFFICE;
/** A reading taken longer ago than this (by the phone's own clock) is refused as stale. */
export const MAX_READING_AGE_S = 60;

/** Great-circle distance in metres (Haversine formula, mean Earth radius). */
export function distanceM(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371008.8, rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad, dLng = (lng2 - lng1) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export type Reading = { lat: number; lng: number; accuracy: number; takenAt: number; sentAt: number };
export type Checked = { ok: true; lat: number; lng: number; accuracy: number; distance: number } | { ok: false; message: string; distance?: number };

/** Checks a browser location reading against the office. Runs on the server. */
export function checkReading(raw: unknown, office: Office): Checked {
  const r = (raw ?? {}) as Partial<Record<keyof Reading, unknown>>;
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : NaN);
  const lat = n(r.lat), lng = n(r.lng), accuracy = n(r.accuracy), takenAt = n(r.takenAt), sentAt = n(r.sentAt);
  if (!(lat >= -90 && lat <= 90) || !(lng >= -180 && lng <= 180)) return { ok: false, message: "No location was received. Allow location access and try again." };
  if (!(accuracy > 0)) return { ok: false, message: "The location reading has no accuracy. Try again." };
  // Both times come from the phone's clock, so a wrong phone clock does not matter here
  const age = (sentAt - takenAt) / 1000;
  if (!(age >= -5 && age <= MAX_READING_AGE_S)) return { ok: false, message: "The location reading is out of date. Try again." };
  const distance = Math.round(distanceM(lat, lng, office.lat, office.lng));
  if (accuracy > office.maxAccuracy) return { ok: false, distance, message: `The location is not precise enough (±${Math.round(accuracy)} m; ±${office.maxAccuracy} m or better is needed). Turn on precise location or move near a window, then try again.` };
  if (distance > office.radius) return { ok: false, distance, message: `You are ${distance.toLocaleString("en")} m from the office. Check in and out only work within ${office.radius} m.` };
  return { ok: true, lat, lng, accuracy: Math.round(accuracy), distance };
}
