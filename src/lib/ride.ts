/*
  RIDE WRAPPED: the data model and the maths.
  In production the ride summary would come from the owner's Ather app account (signed deep link).
  In this prototype it is sample data that the demo panel can edit, carried in the share link itself,
  so no database is needed.
*/

export type RideYear = {
  name: string;
  km: number; // kilometres ridden this year
  rides: number;
  longestKm: number;
  longestTo: string; // where the longest ride went
  topMode: "Eco" | "Ride" | "Sport" | "Warp";
  topModeShare: number; // 0-100, % of km in that mode
  topHour: number; // 0-23, the hour they ride most
  weekendShare: number; // 0-100, % of km on weekends
};

export const SAMPLE: RideYear = {
  name: "Riya",
  km: 4820,
  rides: 612,
  longestKm: 86,
  longestTo: "Nandi Hills",
  topMode: "Warp",
  topModeShare: 34,
  topHour: 8,
  weekendShare: 28,
};

/* Assumptions for the savings estimate. Shown in the UI and editable on the calculator. */
export const ASSUME = {
  petrolPerLitre: 111, // ₹ per litre, Bengaluru, Dec 2026 (about ₹111)
  scooterKmPerLitre: 45, // a typical 110-125cc petrol scooter
  evCostPerKm: 0.25, // ₹ per km charging at home
  co2PerLitre: 2.31, // kg CO₂ from burning one litre of petrol (tailpipe)
};

export function savings(km: number, a = ASSUME) {
  const litres = km / a.scooterKmPerLitre;
  const rupees = litres * a.petrolPerLitre - km * a.evCostPerKm;
  return { litres, rupees: Math.max(0, rupees), co2: litres * a.co2PerLitre };
}

export type Persona = { title: string; line: string };

/** A rider persona from simple, explainable rules. */
export function persona(r: RideYear): Persona {
  if (r.topMode === "Warp" && r.topModeShare >= 30)
    return { title: "Warp Chaser", line: "You don't wait for green lights. You wait for them to turn green faster." };
  if (r.weekendShare >= 40)
    return { title: "Weekend Explorer", line: "Weekdays are errands. Weekends are the reason you ride." };
  if (r.topHour < 10)
    return { title: "Sunrise Commuter", line: "Out before the city wakes up, and home before the traffic does." };
  if (r.topHour >= 19)
    return { title: "Night Glider", line: "Quiet roads, city lights, zero noise. Your favourite hour." };
  return { title: "City Glider", line: "Every day, every errand, no fuel stops. The city is your loop." };
}

export function hourLabel(h: number) {
  const s = h % 12 === 0 ? 12 : h % 12;
  return `${s} ${h < 12 ? "AM" : "PM"}`;
}

export const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
export const num = (n: number) => Math.round(n).toLocaleString("en-IN");

/* The share link carries the stats, base64url-encoded, so the friend's page and the image can be rendered from it. */
export function encode(r: RideYear): string {
  const json = JSON.stringify(r);
  const b64 = typeof window === "undefined" ? Buffer.from(json).toString("base64") : btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decode(code: string): RideYear | null {
  try {
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const json = typeof window === "undefined" ? Buffer.from(b64, "base64").toString("utf8") : decodeURIComponent(escape(atob(b64)));
    const r = JSON.parse(json) as RideYear;
    if (typeof r.name !== "string" || !Number.isFinite(r.km)) return null;
    return {
      ...SAMPLE,
      ...r,
      name: r.name.slice(0, 24),
      km: clamp(r.km, 0, 100000),
      rides: clamp(r.rides, 0, 10000),
      longestKm: clamp(r.longestKm, 0, 2000),
      longestTo: String(r.longestTo ?? "").slice(0, 32),
      topModeShare: clamp(r.topModeShare, 0, 100),
      topHour: clamp(Math.round(r.topHour), 0, 23),
      weekendShare: clamp(r.weekendShare, 0, 100),
      topMode: (["Eco", "Ride", "Sport", "Warp"] as const).includes(r.topMode) ? r.topMode : "Ride",
    };
  } catch {
    return null;
  }
}

const clamp = (n: unknown, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number(n) || 0));
