"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Milestone } from "./Milestone";
import { ASSUME, encode, hourLabel, inr, num, persona, savings, type RideYear } from "@/lib/ride";

gsap.registerPlugin(useGSAP);

const DURATION = 5.5; // seconds per card, like Instagram Stories
const BLR_DELHI_KM = 2150; // approximate road distance, for the "that's like..." line

/* Each card is one flat field of colour, like a painted sign. `quiet` is the muted text colour on that field. */
const FIELDS = {
  cap: "bg-cap text-asphalt [--quiet:#4a3a00]",
  asphalt: "bg-asphalt text-paint [--quiet:var(--color-dust)]",
  sign: "bg-sign text-paint [--quiet:#cfe3d8]",
  board: "bg-board text-paint [--quiet:#d3dcf0]",
  paint: "bg-paint text-asphalt [--quiet:var(--color-slate)]",
} as const;

type Card = { key: string; field: keyof typeof FIELDS; body: React.ReactNode };

const Co2 = () => (
  <>
    CO<sub className="text-[0.7em]">2</sub>
  </>
);

function cards(r: RideYear): Card[] {
  const s = savings(r.km);
  const p = persona(r);
  const lead = "text-[22px] leading-snug font-medium";
  const note = "mt-6 max-w-[30ch] text-[14px] leading-snug text-(--quiet)";
  return [
    {
      key: "intro",
      field: "cap",
      body: (
        <>
          <h2 className="sign text-[128px] font-bold">
            2026,
            <br />
            ridden.
          </h2>
          <p className="mt-6 max-w-[22ch] text-[22px] leading-snug">{r.name}, this is your year on two electric wheels.</p>
        </>
      ),
    },
    {
      key: "km",
      field: "asphalt",
      body: (
        <>
          <Milestone name={r.name} km={<span data-count={r.km}>0</span>} size={248} />
          <p className="mt-7 max-w-[24ch] text-[20px] leading-snug">
            That&apos;s Bengaluru to Delhi {(r.km / BLR_DELHI_KM).toFixed(1)} times over, in {num(r.rides)} rides.
          </p>
        </>
      ),
    },
    {
      key: "money",
      field: "sign",
      body: (
        <>
          <p className={lead}>Petrol money you kept</p>
          <p className="sign mt-3 text-[104px]">
            <span data-count={Math.round(s.rupees)} data-fmt="inr">₹0</span>
          </p>
          <p className="mt-4 text-[20px] leading-snug">That&apos;s {num(s.litres)} litres you didn&apos;t have to buy.</p>
          <p className={note}>
            Worked out at ₹{ASSUME.petrolPerLitre} a litre for a {ASSUME.scooterKmPerLitre} km/l petrol scooter, minus about {Math.round(ASSUME.evCostPerKm * 100)} paise a kilometre to charge at home.
          </p>
        </>
      ),
    },
    {
      key: "co2",
      field: "board",
      body: (
        <>
          <p className={lead}>
            Tailpipe <Co2 /> you didn&apos;t put out
          </p>
          <p className="sign mt-3 text-[120px]">
            <span data-count={Math.round(s.co2)}>0</span>
            <span className="ml-2 text-[52px]">kg</span>
          </p>
          <p className="mt-4 text-[20px] leading-snug">Quieter mornings on your street, too.</p>
          <p className={note}>
            A litre of petrol burned puts out about {ASSUME.co2PerLitre} kg of <Co2 />.
          </p>
        </>
      ),
    },
    {
      key: "longest",
      field: "asphalt",
      body: (
        <>
          <p className={lead}>Your longest ride</p>
          <p className="sign mt-3 text-[120px]">
            <span data-count={r.longestKm}>0</span>
            <span className="ml-2 text-[52px]">km</span>
          </p>
          <p className="sign mt-3 text-[44px] text-cap">to {r.longestTo}</p>
          <p className="mt-4 text-[20px] leading-snug text-(--quiet)">On one charge, with no fuel stop.</p>
        </>
      ),
    },
    {
      key: "habits",
      field: "paint",
      body: (
        <>
          <p className={lead}>Your favourite mode</p>
          <p className="sign mt-2 text-[96px]">{r.topMode}</p>
          <p className="mt-2 text-[20px]">
            <span data-count={r.topModeShare}>0</span>% of your kilometres
          </p>
          <p className={`${lead} mt-10`}>You ride most at</p>
          <p className="sign mt-2 text-[96px]">{hourLabel(r.topHour)}</p>
        </>
      ),
    },
    {
      key: "persona",
      field: "cap",
      body: (
        <>
          <p className={lead}>{r.name}, you&apos;re a</p>
          <h2 className="sign mt-3 text-[104px] font-bold">{p.title}</h2>
          <p className="mt-5 max-w-[26ch] text-[20px] leading-snug">{p.line}</p>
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
  const prev = useRef(-1);

  const go = (n: number) => setIdx((i) => Math.max(0, Math.min(last, i + n)));

  // one motion per card: it slides in from the side you're heading to. The milestone gets the one
  // bigger moment: it rises out of the road. Numbers count up. Then the progress dash fills.
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const dir = idx >= prev.current ? 1 : -1;
      prev.current = idx;
      if (!reduce) {
        gsap.fromTo(q("[data-content]"), { xPercent: 8 * dir, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out" });
        gsap.fromTo(q("[data-stone]"), { y: 90, scaleY: 0.92, transformOrigin: "50% 100%" }, { y: 0, scaleY: 1, duration: 1, delay: 0.1, ease: "back.out(1.5)" });
      }
      for (const el of q("[data-count]") as HTMLElement[]) {
        const target = Number(el.dataset.count);
        const fmt = el.dataset.fmt === "inr" ? inr : num;
        const o = { v: 0 };
        gsap.to(o, { v: target, duration: reduce ? 0 : 1.4, delay: 0.15, ease: "power3.out", onUpdate: () => (el.textContent = fmt(o.v)) });
      }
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
      /* the share sheet was closed */
    }
  };

  const card = list[idx];
  const isLast = idx === last;
  return (
    <div
      ref={root}
      className={`relative h-full w-full overflow-hidden transition-colors duration-300 select-none ${FIELDS[card.field]}`}
      onPointerDown={() => hold(true)}
      onPointerUp={() => hold(false)}
      onPointerLeave={() => held.current && hold(false)}
    >
      <div data-content key={card.key} className={`absolute inset-0 flex flex-col justify-end px-7 ${isLast ? "pb-48" : "pb-[max(6rem,17svh)]"} pt-20`}>
        {card.body}
      </div>

      {/* progress, painted as lane dashes */}
      <div className="absolute inset-x-0 top-0 z-20 flex gap-2 px-4 pt-4" aria-hidden>
        {list.map((c, i) => (
          <span key={c.key} className="lane">
            <span data-fill={i} className="block h-full origin-left scale-x-0 bg-current" />
          </span>
        ))}
      </div>
      <div className="absolute inset-x-0 top-8 z-20 flex items-center justify-between pr-2 pl-4 text-[15px] font-medium">
        <span>Ride Wrapped 2026</span>
        {onExit ? (
          <button onClick={onExit} onPointerDown={(e) => e.stopPropagation()} className="grid size-10 place-items-center rounded-lg" aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
              <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </button>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">
        Card {idx + 1} of {list.length}
      </p>

      {/* tap zones: left third goes back, the rest goes forward */}
      {!isLast ? (
        <>
          <button className="absolute inset-y-0 left-0 z-10 w-1/3" aria-label="Previous card" onClick={() => go(-1)} />
          <button className="absolute inset-y-0 right-0 z-10 w-2/3" aria-label="Next card" onClick={() => go(1)} />
        </>
      ) : (
        <div className="absolute inset-x-0 bottom-0 z-20 px-7 pb-7" onPointerDown={(e) => e.stopPropagation()}>
          <button onClick={share} className="w-full rounded-lg bg-asphalt py-4 text-[18px] font-medium text-paint active:translate-y-px">
            Share my Ride Wrapped
          </button>
          <div className="mt-2 flex justify-between text-[16px] font-medium">
            <a href={`/api/card?c=${encode(data)}`} target="_blank" rel="noreferrer" className="px-1 py-3 underline decoration-2 underline-offset-4">
              Save the card
            </a>
            <button onClick={() => setIdx(0)} className="px-1 py-3 underline decoration-2 underline-offset-4">
              Watch again
            </button>
          </div>
          <p role="status" className="min-h-5 text-[14px]">
            {toast}
          </p>
        </div>
      )}
    </div>
  );
}
