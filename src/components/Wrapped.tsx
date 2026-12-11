"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Story } from "./Story";
import { SAMPLE, type RideYear } from "@/lib/ride";

gsap.registerPlugin(useGSAP);

/*
  The prototype's home: a phone-sized stage. Step 1 is the push notification the owner would get,
  step 2 the story. On a laptop a side panel explains the concept and lets you edit the sample data.
*/
export function Wrapped() {
  const [data, setData] = useState<RideYear>(SAMPLE);
  const [open, setOpen] = useState(false);
  const [run, setRun] = useState(0); // bump to restart the story after editing data

  return (
    <main className="mx-auto flex min-h-svh max-w-6xl items-center justify-center gap-16 lg:px-8 lg:py-10">
      <aside className="hidden max-w-sm lg:block">
        <p className="text-sm tracking-[0.2em] text-lime uppercase">Concept for Ather · Q2</p>
        <h1 className="mt-3 text-4xl leading-tight font-bold">Ride Wrapped 2026</h1>
        <p className="mt-4 text-mist">
          Every Ather owner gets their year as a story they want to share. Every share ends with a friend working out their own savings and booking a test ride.
        </p>
        <ol className="mt-6 space-y-2 text-sm text-mist">
          <li><b className="text-white">1.</b> Owner gets a notification: their Wrapped is ready.</li>
          <li><b className="text-white">2.</b> Taps through six cards of their real ride data.</li>
          <li><b className="text-white">3.</b> Gets a rider persona from their habits.</li>
          <li><b className="text-white">4.</b> Shares a card to Instagram or WhatsApp.</li>
          <li><b className="text-white">5.</b> A friend opens it, sees what they&apos;d save, books a test ride.</li>
        </ol>
        <div className="mt-6 rounded-2xl border border-line p-4">
          <p className="text-xs font-medium tracking-[0.15em] text-lime uppercase">What Ather gets</p>
          <ul className="mt-2 space-y-1.5 text-sm text-mist">
            <li><b className="text-white">Free reach:</b> owners post it themselves, at year-end when feeds are full of Wrapped.</li>
            <li><b className="text-white">Warm leads:</b> each share opens a savings calculator with a test-ride button.</li>
            <li><b className="text-white">Measurable:</b> shares → link opens → test rides, per city.</li>
          </ul>
        </div>
        <DataPanel data={data} onChange={(d) => { setData(d); setRun((n) => n + 1); setOpen(true); }} />
        <p className="mt-6 text-xs text-mist">Prototype with sample data. Not affiliated with Ather Energy.</p>
      </aside>

      {/* the phone: full screen on a phone, a framed device on a laptop */}
      <div className="fixed inset-0 bg-night lg:relative lg:inset-auto lg:h-[780px] lg:w-[380px] lg:shrink-0 lg:overflow-hidden lg:rounded-[44px] lg:border lg:border-line lg:shadow-2xl lg:shadow-black/60">
        {open ? <Story key={run} data={data} onExit={() => setOpen(false)} /> : <LockScreen name={data.name} onOpen={() => setOpen(true)} />}
      </div>
    </main>
  );
}

function LockScreen({ name, onOpen }: { name: string; onOpen: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.fromTo("[data-note]", { y: -40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, delay: 0.5, ease: "back.out(1.6)" });
    },
    { scope: root },
  );
  // the clock only exists in the browser (the page itself is prerendered)
  const [now, setNow] = useState<Date | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- set once after mount
  useEffect(() => setNow(new Date()), []);
  return (
    <div ref={root} className="card-bg flex h-full flex-col items-center px-5 pt-20" style={{ "--glow": "#38bdf8", "--glow2": "#c6f432" } as React.CSSProperties}>
      <p className="text-6xl font-light tabular-nums">
        {now ? now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false }) : "\u00a0"}
      </p>
      <p className="mt-1 h-5 text-sm text-mist">{now?.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>

      <button data-note onClick={onOpen} className="invisible mt-12 w-full rounded-3xl bg-white/10 p-4 text-left backdrop-blur-xl transition hover:bg-white/15">
        <span className="flex items-center gap-2 text-xs text-mist">
          <span className="grid size-5 place-items-center rounded-md bg-lime text-[10px] font-bold text-night">A</span>
          ATHER · now
        </span>
        <span className="mt-2 block font-semibold">Your 2026 Ride Wrapped is ready</span>
        <span className="mt-0.5 block text-sm text-white/80">{name}, see how far you went this year. Tap to open.</span>
      </button>
      <p className="mt-auto mb-10 text-xs text-mist">Tap the notification</p>
    </div>
  );
}

function DataPanel({ data, onChange }: { data: RideYear; onChange: (d: RideYear) => void }) {
  const [d, setD] = useState(data);
  const set = <K extends keyof RideYear>(k: K, v: RideYear[K]) => setD({ ...d, [k]: v });
  const field = "mt-1 w-full rounded-lg border border-line bg-panel px-2.5 py-1.5 text-sm";
  const numIn = (k: "km" | "rides" | "longestKm" | "topModeShare" | "topHour" | "weekendShare", label: string, max: number) => (
    <label className="text-xs text-mist">
      {label}
      <input type="number" min={0} max={max} value={d[k]} onChange={(e) => set(k, Number(e.target.value))} className={field} />
    </label>
  );
  return (
    <details className="mt-8 rounded-2xl border border-line bg-panel/60 p-4">
      <summary className="cursor-pointer text-sm font-medium">Try other ride data</summary>
      <form
        className="mt-4 grid grid-cols-2 gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          onChange(d);
        }}
      >
        <label className="text-xs text-mist">
          Name
          <input value={d.name} maxLength={24} onChange={(e) => set("name", e.target.value)} className={field} />
        </label>
        {numIn("km", "Kilometres", 100000)}
        {numIn("rides", "Rides", 10000)}
        {numIn("longestKm", "Longest ride (km)", 2000)}
        <label className="text-xs text-mist">
          Longest ride to
          <input value={d.longestTo} maxLength={32} onChange={(e) => set("longestTo", e.target.value)} className={field} />
        </label>
        <label className="text-xs text-mist">
          Top mode
          <select value={d.topMode} onChange={(e) => set("topMode", e.target.value as RideYear["topMode"])} className={field}>
            {["Eco", "Ride", "Sport", "Warp"].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        {numIn("topModeShare", "% in top mode", 100)}
        {numIn("topHour", "Top hour (0–23)", 23)}
        {numIn("weekendShare", "% on weekends", 100)}
        <button className="col-span-2 mt-1 rounded-full bg-lime py-2 text-sm font-semibold text-night">Play with this data</button>
      </form>
    </details>
  );
}
