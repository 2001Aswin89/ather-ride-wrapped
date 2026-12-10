"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ASSUME, inr, num, persona, savings, type RideYear } from "@/lib/ride";

gsap.registerPlugin(useGSAP);

const CITIES = ["Bengaluru", "Chennai", "Hyderabad", "Kochi", "Mumbai", "Pune", "Delhi NCR", "Other"];

export function FriendView({ r, code }: { r: RideYear; code: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [daily, setDaily] = useState(25);
  const [price, setPrice] = useState(ASSUME.petrolPerLitre);
  const [step, setStep] = useState<"calc" | "book" | "done">("calc");
  const [city, setCity] = useState("Bengaluru");
  const theirs = savings(r.km);
  const yours = savings(daily * 365, { ...ASSUME, petrolPerLitre: price });
  const p = persona(r);

  useGSAP(
    () => {
      gsap.from("[data-in]", { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: "expo.out" });
    },
    { scope: root },
  );

  return (
    <main ref={root} className="mx-auto max-w-md px-5 py-10">
      <p data-in className="text-sm tracking-[0.2em] text-lime uppercase">Ride Wrapped 2026</p>
      <h1 data-in className="mt-3 text-3xl leading-tight font-bold">
        {r.name} rode <span className="text-lime">{num(r.km)} km</span> on an Ather this year and kept{" "}
        <span className="text-lime">{inr(theirs.rupees)}</span> of petrol money.
      </h1>
      <p data-in className="mt-3 text-mist">
        {r.name} is a <b className="text-white">{p.title}</b>. {p.line}
      </p>

      <section data-in className="card-bg mt-8 rounded-3xl border border-line p-6" style={{ "--glow": "#facc15", "--glow2": "#2dd4bf" } as React.CSSProperties}>
        <h2 className="text-xl font-semibold">What would you save?</h2>
        <label className="mt-5 block text-sm text-mist">
          Your daily ride: <b className="text-white tabular-nums">{daily} km</b>
          <input type="range" min={5} max={80} step={1} value={daily} onChange={(e) => setDaily(Number(e.target.value))} className="mt-3 w-full" />
        </label>
        <div className="mt-6">
          <p className="text-sm text-mist">In a year you&apos;d keep about</p>
          <p className="text-6xl font-bold tabular-nums text-lime">{inr(yours.rupees)}</p>
          <p className="mt-2 text-sm text-mist">
            {inr(yours.rupees / 12)} a month · {num(yours.litres)} litres of petrol · {num(yours.co2)} kg CO₂ not made
          </p>
        </div>
        <details className="mt-4 text-xs text-mist">
          <summary className="cursor-pointer">How this is worked out</summary>
          <p className="mt-2">
            Petrol at{" "}
            <input type="number" min={80} max={150} value={price} onChange={(e) => setPrice(Number(e.target.value) || ASSUME.petrolPerLitre)} className="w-16 rounded border border-line bg-panel px-1 text-white" aria-label="Petrol price per litre" />{" "}
            ₹/L, a {ASSUME.scooterKmPerLitre} km/L petrol scooter, home charging at ₹{ASSUME.evCostPerKm}/km, {ASSUME.co2PerLitre} kg CO₂ per litre. An estimate, not a quote.
          </p>
        </details>
      </section>

      <section data-in className="mt-6 rounded-3xl border border-line bg-panel/60 p-6" aria-live="polite">
        {step === "calc" ? (
          <>
            <h2 className="text-xl font-semibold">Feel it before you decide</h2>
            <p className="mt-1 text-sm text-mist">A free test ride near you, about 20 minutes.</p>
            <button onClick={() => setStep("book")} className="mt-5 w-full rounded-full bg-lime py-3.5 font-semibold text-night active:scale-[0.98]">
              Book a free test ride
            </button>
          </>
        ) : step === "book" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setStep("done");
            }}
          >
            <h2 className="text-xl font-semibold">Where should we bring it?</h2>
            <label className="mt-4 block text-sm text-mist">
              City
              <select value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-night px-3 py-2.5 text-white">
                {CITIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <button className="mt-5 w-full rounded-full bg-lime py-3.5 font-semibold text-night">Request my test ride</button>
            <p className="mt-3 text-xs text-mist">Prototype: no details are collected or sent.</p>
          </form>
        ) : (
          <>
            <h2 className="text-xl font-semibold">You&apos;re on the list</h2>
            <p className="mt-2 text-sm text-mist">
              In the live campaign, the {city} experience centre confirms a slot on WhatsApp, and {r.name} gets referral credit when you ride. (Prototype: nothing was sent.)
            </p>
          </>
        )}
      </section>

      <div data-in className="mt-8 flex items-center justify-between text-sm">
        <a href={`/api/card?c=${code}`} target="_blank" rel="noreferrer" className="text-mist underline-offset-4 hover:text-white hover:underline">
          See {r.name}&apos;s card
        </a>
        <Link href="/" className="text-mist underline-offset-4 hover:text-white hover:underline">
          Own an Ather? See yours →
        </Link>
      </div>
      <p className="mt-10 text-center text-xs text-mist">Concept prototype for a campaign pitch. Not affiliated with Ather Energy.</p>
    </main>
  );
}
