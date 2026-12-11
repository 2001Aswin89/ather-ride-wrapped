"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Story } from "./Story";
import { MilestoneIcon } from "./Milestone";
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
    <main className="mx-auto flex min-h-svh max-w-6xl items-start justify-center gap-20 lg:px-10 lg:py-8">
      <aside className="hidden max-w-[32rem] pt-6 pb-10 lg:block">
        <h1 className="sign text-[68px] font-bold">Ride Wrapped 2026</h1>
        <p className="mt-4 text-[17px] text-dust">A campaign concept for Ather, made for RIOO&apos;s Round 2.</p>
        <p className="mt-6 text-[20px] leading-relaxed">
          Every Ather owner gets their year as a story they want to share. Every share ends with a friend working out what they&apos;d save, and booking a test ride.
        </p>

        <h2 className="sign mt-10 text-[32px]">How it works</h2>
        <ol className="mt-4 space-y-3 text-[17px] leading-snug">
          {[
            "The owner gets a notification: their Wrapped is ready.",
            "They tap through six cards made from their own rides.",
            "They get a rider persona from their habits.",
            "They share a card to Instagram or WhatsApp.",
            "A friend opens it, sees what they'd save and books a test ride.",
          ].map((t, i) => (
            <li key={t} className="grid grid-cols-[2rem_1fr] items-baseline">
              <span className="sign text-[26px] text-cap">{i + 1}</span>
              <span>{t}</span>
            </li>
          ))}
        </ol>

        <h2 className="sign mt-10 text-[32px]">What Ather gets</h2>
        <div className="mt-4 space-y-3 text-[17px] leading-snug text-dust">
          <p>
            <b className="font-bold text-paint">Free reach.</b> Owners post it themselves at year-end, when feeds are full of Wrapped stories.
          </p>
          <p>
            <b className="font-bold text-paint">Warm leads.</b> Every share opens a savings calculator with a test-ride button.
          </p>
          <p>
            <b className="font-bold text-paint">Something to measure.</b> Shares, link opens and test rides booked, city by city.
          </p>
        </div>

        <DataPanel data={data} onChange={(d) => { setData(d); setRun((n) => n + 1); setOpen(true); }} />
        <p className="mt-8 text-[14px] text-dust">A prototype with sample data. Not affiliated with Ather Energy.</p>
      </aside>

      {/* the phone: full screen on a phone, a device with a bezel on a laptop */}
      <div className="fixed inset-0 bg-asphalt [container-type:inline-size] lg:sticky lg:top-8 lg:inset-auto lg:h-[min(800px,calc(100svh-64px))] lg:w-[390px] lg:shrink-0 lg:overflow-hidden lg:rounded-[52px] lg:shadow-[0_0_0_10px_#1b1c1d,0_0_0_11px_#4a4d4f]">
        {open ? <Story key={run} data={data} onExit={() => setOpen(false)} /> : <LockScreen name={data.name} onOpen={() => setOpen(true)} />}
      </div>
    </main>
  );
}

function LockScreen({ name, onOpen }: { name: string; onOpen: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.fromTo("[data-note]", { y: -32, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, delay: 0.6, ease: "power3.out" });
    },
    { scope: root },
  );
  // the clock only exists in the browser (the page itself is prerendered)
  const [now, setNow] = useState<Date | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- set once after mount
  useEffect(() => setNow(new Date()), []);
  return (
    <div ref={root} className="relative flex h-full flex-col items-center bg-asphalt px-4 pt-20">
      {/* wallpaper: the centre line of a road running away from you */}
      <div aria-hidden className="absolute top-[440px] bottom-0 left-1/2 w-[6px] -translate-x-1/2 bg-[repeating-linear-gradient(to_bottom,#f2f1ec33_0_44px,transparent_44px_88px)]" />
      <p className="sign relative text-[88px] tabular-nums">
        {now ? now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false }) : "\u00a0"}
      </p>
      <p className="relative mt-2 h-6 text-[17px] text-dust">{now?.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>

      <button data-note onClick={onOpen} className="invisible relative mt-14 w-full rounded-[22px] bg-paint/95 p-4 text-left text-asphalt shadow-[0_10px_30px_#00000055]">
        <span className="flex items-center gap-2 text-[14px] text-slate">
          <MilestoneIcon size={22} />
          <span className="font-medium text-asphalt">Ather</span>
          <span className="ml-auto">now</span>
        </span>
        <span className="mt-2 block text-[17px] leading-snug font-bold">Your 2026 Ride Wrapped is ready</span>
        <span className="block text-[16px] leading-snug">{name}, see how far you rode this year.</span>
      </button>
      <p className="relative mt-4 text-[15px] text-dust">Tap the notification to open it</p>
    </div>
  );
}

function DataPanel({ data, onChange }: { data: RideYear; onChange: (d: RideYear) => void }) {
  const [d, setD] = useState(data);
  const set = <K extends keyof RideYear>(k: K, v: RideYear[K]) => setD({ ...d, [k]: v });
  const field = "mt-1 w-full rounded-md border border-tarmac bg-[#262829] px-2.5 py-1.5 text-[15px] text-paint";
  const numIn = (k: "km" | "rides" | "longestKm" | "topModeShare" | "topHour" | "weekendShare", label: string, max: number) => (
    <label className="text-[14px] text-dust">
      {label}
      <input type="number" min={0} max={max} value={d[k]} onChange={(e) => set(k, Number(e.target.value))} className={field} />
    </label>
  );
  return (
    <details className="mt-10 border-t-2 border-tarmac pt-5">
      <summary className="cursor-pointer text-[17px] font-medium">Try it with other ride data</summary>
      <form
        className="mt-4 grid grid-cols-2 gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          onChange(d);
        }}
      >
        <label className="text-[14px] text-dust">
          Name
          <input value={d.name} maxLength={24} onChange={(e) => set("name", e.target.value)} className={field} />
        </label>
        {numIn("km", "Kilometres", 100000)}
        {numIn("rides", "Rides", 10000)}
        {numIn("longestKm", "Longest ride (km)", 2000)}
        <label className="text-[14px] text-dust">
          Longest ride to
          <input value={d.longestTo} maxLength={32} onChange={(e) => set("longestTo", e.target.value)} className={field} />
        </label>
        <label className="text-[14px] text-dust">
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
        <button className="col-span-2 mt-2 rounded-lg bg-cap py-3 text-[16px] font-medium text-asphalt">Play the story with this data</button>
      </form>
    </details>
  );
}
