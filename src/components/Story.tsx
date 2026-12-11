"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ASSUME, encode, hourLabel, inr, num, persona, savings, type RideYear } from "@/lib/ride";

gsap.registerPlugin(useGSAP);

const DURATION = 5.5; // seconds per card, like Instagram Stories
const BLR_DELHI_KM = 2150; // approximate road distance, for the "that's like..." line

type Card = { key: string; glow: string; glow2: string; body: React.ReactNode };

function cards(r: RideYear): Card[] {
  const s = savings(r.km);
  const p = persona(r);
  return [
    {
      key: "intro",
      glow: "#c6f432",
      glow2: "#2dd4bf",
      body: (
        <>
          <p data-anim className="text-sm tracking-[0.2em] text-lime uppercase">Ride Wrapped</p>
          <h2 data-anim className="mt-3 text-5xl leading-[1.02] font-bold">2026,<br />ridden.</h2>
          <p data-anim className="mt-5 text-lg text-mist">{r.name}, here&apos;s your year on two electric wheels.</p>
        </>
      ),
    },
    {
      key: "km",
      glow: "#38bdf8",
      glow2: "#c6f432",
      body: (
        <>
          <p data-anim className="text-lg text-mist">This year you rode</p>
          <p data-anim className="mt-2 text-7xl font-bold tabular-nums">
            <span data-count={r.km} data-fmt="num">0</span>
            <span className="ml-2 text-3xl text-lime">km</span>
          </p>
          <p data-anim className="mt-5 text-lg">
            That&apos;s about <b className="text-lime">{(r.km / BLR_DELHI_KM).toFixed(1)}×</b> Bengaluru to Delhi, across <b>{num(r.rides)}</b> rides.
          </p>
        </>
      ),
    },
    {
      key: "money",
      glow: "#facc15",
      glow2: "#22c55e",
      body: (
        <>
          <p data-anim className="text-lg text-mist">Petrol money you kept</p>
          <p data-anim className="mt-2 text-7xl font-bold tabular-nums text-lime">
            <span data-count={Math.round(s.rupees)} data-fmt="inr">₹0</span>
          </p>
          <p data-anim className="mt-5 text-lg">
            <b>{num(s.litres)} litres</b> you never had to buy.
          </p>
          <p data-anim className="mt-6 text-xs text-mist">
            Estimate: petrol ₹{ASSUME.petrolPerLitre}/L, a {ASSUME.scooterKmPerLitre} km/L scooter, charging ₹{ASSUME.evCostPerKm}/km.
          </p>
        </>
      ),
    },
    {
      key: "co2",
      glow: "#2dd4bf",
      glow2: "#38bdf8",
      body: (
        <>
          <p data-anim className="text-lg text-mist">Tailpipe CO₂ you didn&apos;t make</p>
          <p data-anim className="mt-2 text-7xl font-bold tabular-nums">
            <span data-count={Math.round(s.co2)} data-fmt="num">0</span>
            <span className="ml-2 text-3xl text-lime">kg</span>
          </p>
          <p data-anim className="mt-5 text-lg">Quieter mornings for everyone on your street.</p>
          <p data-anim className="mt-6 text-xs text-mist">Estimate: {ASSUME.co2PerLitre} kg CO₂ per litre of petrol burned.</p>
        </>
      ),
    },
    {
      key: "longest",
      glow: "#f472b6",
      glow2: "#c6f432",
      body: (
        <>
          <p data-anim className="text-lg text-mist">Your longest ride</p>
          <p data-anim className="mt-2 text-7xl font-bold tabular-nums">
            <span data-count={r.longestKm} data-fmt="num">0</span>
            <span className="ml-2 text-3xl text-lime">km</span>
          </p>
          <p data-anim className="mt-5 text-2xl font-semibold">to {r.longestTo}.</p>
          <p data-anim className="mt-2 text-lg text-mist">One charge, no fuel stop, all smiles.</p>
        </>
      ),
    },
    {
      key: "habits",
      glow: "#a78bfa",
      glow2: "#38bdf8",
      body: (
        <>
          <p data-anim className="text-lg text-mist">Your favourite mode</p>
          <p data-anim className="mt-1 text-6xl font-bold text-lime">{r.topMode}</p>
          <p data-anim className="mt-2 text-lg">
            <span data-count={r.topModeShare} data-fmt="num">0</span>% of your kilometres.
          </p>
          <div data-anim className="my-8 h-px bg-line" />
          <p data-anim className="text-lg text-mist">You ride most at</p>
          <p data-anim className="mt-1 text-6xl font-bold">{hourLabel(r.topHour)}</p>
        </>
      ),
    },
    {
      key: "persona",
      glow: "#c6f432",
      glow2: "#f472b6",
      body: (
        <>
          <p data-anim className="text-lg text-mist">{r.name}, you&apos;re a</p>
          <h2 data-anim className="mt-2 text-5xl leading-[1.02] font-bold text-lime">{p.title}</h2>
          <p data-anim className="mt-5 text-lg">{p.line}</p>
        </>
      ),
    },
  ];
}

export function Story({ data, onExit }: { data: RideYear; onExit?: () => void }) {
  const list = cards(data);
  const last = list.length - 1;
  const [idx, setIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<gsap.core.Tween | null>(null);
  const held = useRef(false);

  const go = (n: number) => setIdx((i) => Math.max(0, Math.min(last, i + n)));

  // entry animation for the current card + its progress bar (auto-advance)
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      gsap.fromTo(q("[data-card] [data-anim]"), { y: reduce ? 0 : 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.09, ease: "expo.out" });
      gsap.fromTo(q("[data-card]"), { scale: reduce ? 1 : 1.04 }, { scale: 1, duration: 1.2, ease: "expo.out" });
      for (const el of q("[data-count]") as HTMLElement[]) {
        const target = Number(el.dataset.count);
        const fmt = el.dataset.fmt === "inr" ? inr : num;
        const o = { v: 0 };
        gsap.to(o, { v: target, duration: reduce ? 0 : 1.6, delay: 0.2, ease: "power3.out", onUpdate: () => (el.textContent = fmt(o.v)) });
      }
      // progress bars: earlier ones full, later ones empty, current one fills over DURATION
      q("[data-fill]").forEach((f, i) => gsap.set(f, { scaleX: i < idx ? 1 : 0 }));
      bar.current?.kill();
      bar.current = gsap.to(q(`[data-fill="${idx}"]`), {
        scaleX: 1,
        duration: DURATION,
        ease: "none",
        onComplete: () => idx < last && go(1),
      });
      if (idx === last) bar.current.progress(1);
    },
    { scope: root, dependencies: [idx] },
  );

  // keyboard: arrows move, space pauses
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setIdx((i) => Math.min(last, i + 1));
      if (e.key === "ArrowLeft") setIdx((i) => Math.max(0, i - 1));
      if (e.key === " ") {
        e.preventDefault();
        if (bar.current?.paused()) bar.current.resume();
        else bar.current?.pause();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last]);

  // press and hold pauses, like Stories
  const hold = (down: boolean) => {
    held.current = down;
    if (down) bar.current?.pause();
    else if (idx < last) bar.current?.resume();
  };

  const share = async () => {
    const url = `${window.location.origin}/s/${encode(data)}`;
    const p = persona(data);
    const text = `I'm a ${p.title}: ${num(data.km)} km on my Ather in 2026, and ${inr(savings(data.km).rupees)} saved on petrol. What would you save?`;
    try {
      if (navigator.share) await navigator.share({ title: "My 2026 Ride Wrapped", text, url });
      else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setToast("Link copied. Paste it in WhatsApp or your Story.");
      }
    } catch {
      /* the user closed the share sheet */
    }
  };

  const card = list[idx];
  return (
    <div
      ref={root}
      className="relative h-full w-full overflow-hidden select-none"
      onPointerDown={() => hold(true)}
      onPointerUp={() => hold(false)}
      onPointerLeave={() => held.current && hold(false)}
    >
      <div data-card key={card.key} className="card-bg absolute inset-0 flex flex-col justify-center px-8 pt-16 pb-36" style={{ "--glow": card.glow, "--glow2": card.glow2 } as React.CSSProperties}>
        {card.body}
      </div>

      {/* progress bars */}
      <div className="absolute inset-x-0 top-0 z-20 flex gap-1 px-3 pt-3" aria-hidden>
        {list.map((c, i) => (
          <span key={c.key} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
            <span data-fill={i} className="block h-full origin-left scale-x-0 bg-white" />
          </span>
        ))}
      </div>
      <div className="absolute inset-x-0 top-5 z-20 flex items-center justify-between px-4 text-xs text-mist">
        <span>Ride Wrapped · {idx + 1}/{list.length}</span>
        {onExit ? (
          <button onClick={onExit} onPointerDown={(e) => e.stopPropagation()} className="rounded-full px-2 py-1 text-base text-white/80 hover:text-white" aria-label="Close">
            ✕
          </button>
        ) : null}
      </div>

      {/* tap zones: left third goes back, the rest goes forward */}
      {idx < last ? (
        <>
          <button className="absolute inset-y-0 left-0 z-10 w-1/3" aria-label="Previous card" onClick={() => go(-1)} />
          <button className="absolute inset-y-0 right-0 z-10 w-2/3" aria-label="Next card" onClick={() => go(1)} />
        </>
      ) : (
        <div className="absolute inset-x-0 bottom-0 z-20 space-y-3 px-6 pb-8" onPointerDown={(e) => e.stopPropagation()}>
          <button onClick={share} className="w-full rounded-full bg-lime py-3.5 text-base font-semibold text-night active:scale-[0.98]">
            Share my Ride Wrapped
          </button>
          <div className="flex gap-3">
            <a href={`/api/card?c=${encode(data)}`} target="_blank" rel="noreferrer" className="flex-1 rounded-full border border-line py-3 text-center text-sm font-medium">
              Save card
            </a>
            <button onClick={() => setIdx(0)} className="flex-1 rounded-full border border-line py-3 text-sm font-medium">
              Replay
            </button>
          </div>
          <p role="status" className="min-h-4 text-center text-xs text-mist">{toast}</p>
        </div>
      )}
    </div>
  );
}
