"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Milestone } from "./Milestone";
import { ASSUME, inr, num, persona, savings, type RideYear } from "@/lib/ride";

gsap.registerPlugin(useGSAP);

const CITIES = ["Bengaluru", "Chennai", "Hyderabad", "Kochi", "Mumbai", "Pune", "Delhi NCR", "Other"];

/*
  The page a friend opens from WhatsApp: a light road-paint page, the owner's milestone at the top,
  the savings calculator on highway-sign green, and the test-ride button in milestone yellow.
*/
export function FriendView({ r, code }: { r: RideYear; code: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [daily, setDaily] = useState(25);
  const [price, setPrice] = useState(ASSUME.petrolPerLitre);
  const [step, setStep] = useState<"calc" | "book" | "done">("calc");
  const [city, setCity] = useState("Bengaluru");
  const theirs = savings(r.km);
  const yours = savings(daily * 365, { ...ASSUME, petrolPerLitre: price });
  const p = persona(r);

  // the page's one moment of motion: the milestone rises into place
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from("[data-stone]", { y: 60, scaleY: 0.92, transformOrigin: "50% 100%", duration: 1, delay: 0.15, ease: "back.out(1.5)" });
    },
    { scope: root },
  );

  return (
    <div className="min-h-svh bg-paint text-asphalt [color-scheme:light]">
      <main ref={root} className="mx-auto max-w-md px-6 pt-10 pb-12">
        <Milestone name={r.name} km={num(r.km)} size={132} outlined />
        <h1 className="sign mt-8 text-[46px] leading-[1.02]">
          {r.name} rode {num(r.km)} km on an Ather this year and kept {inr(theirs.rupees)} of petrol money.
        </h1>
        <p className="mt-4 text-[18px] leading-snug text-slate">
          {r.name} is a <b className="font-bold text-asphalt">{p.title}</b>. {p.line}
        </p>

        <section className="mt-9 rounded-[10px] bg-sign p-6 text-paint">
          <h2 className="sign text-[36px]">What would you save?</h2>
          <label className="mt-5 block text-[17px]">
            You ride <b className="font-bold tabular-nums">{daily} km</b> a day
            <input type="range" min={5} max={80} step={1} value={daily} onChange={(e) => setDaily(Number(e.target.value))} className="mt-3 w-full" />
          </label>
          <p className="mt-6 text-[17px]">In a year you&apos;d keep about</p>
          <p className="sign mt-2 text-[92px] tabular-nums">{inr(yours.rupees)}</p>
          <p className="mt-3 text-[16px] leading-snug text-[#cfe3d8]">
            That&apos;s {inr(yours.rupees / 12)} a month, {num(yours.litres)} litres of petrol you don&apos;t buy and {num(yours.co2)} kg of CO<sub className="text-[0.7em]">2</sub> you don&apos;t put out.
          </p>
          <details className="mt-5 text-[15px] text-[#cfe3d8]">
            <summary className="cursor-pointer text-paint">How this is worked out</summary>
            <p className="mt-2 leading-snug">
              Petrol at ₹
              <input type="number" min={80} max={150} value={price} onChange={(e) => setPrice(Number(e.target.value) || ASSUME.petrolPerLitre)} className="mx-1 w-16 rounded-md bg-paint px-1.5 text-asphalt" aria-label="Petrol price per litre, in rupees" />
              a litre, a {ASSUME.scooterKmPerLitre} km/l petrol scooter, home charging at about {Math.round(ASSUME.evCostPerKm * 100)} paise a kilometre, and {ASSUME.co2PerLitre} kg of CO
              <sub className="text-[0.7em]">2</sub> per litre burned. An estimate, not a quote.
            </p>
          </details>
        </section>

        <section className="mt-10" aria-live="polite">
          {step === "calc" ? (
            <>
              <h2 className="sign text-[36px]">Feel it before you decide</h2>
              <p className="mt-2 text-[17px] text-slate">A free test ride near you takes about 20 minutes.</p>
              <button onClick={() => setStep("book")} className="mt-5 w-full rounded-lg bg-cap py-4 text-[18px] font-medium text-asphalt active:translate-y-px">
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
              <h2 className="sign text-[36px]">Where should we bring it?</h2>
              <label className="mt-4 block text-[16px] text-slate">
                City
                <select value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 w-full rounded-md border-2 border-asphalt bg-white px-3 py-2.5 text-[17px] text-asphalt">
                  {CITIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <button className="mt-5 w-full rounded-lg bg-cap py-4 text-[18px] font-medium text-asphalt">Request my test ride</button>
              <p className="mt-3 text-[14px] text-slate">This is a prototype: nothing you enter is collected or sent.</p>
            </form>
          ) : (
            <>
              <h2 className="sign text-[36px]">Test ride requested</h2>
              <p className="mt-2 text-[17px] leading-snug text-slate">
                In the live campaign, the {city} experience centre would confirm a slot on WhatsApp, and {r.name} would get referral credit when you ride. In this prototype, nothing was sent.
              </p>
            </>
          )}
        </section>

        <div className="mt-10 flex flex-wrap justify-between gap-3 border-t-2 border-asphalt pt-5 text-[16px] font-medium">
          <a href={`/api/card?c=${code}`} target="_blank" rel="noreferrer" className="underline decoration-2 underline-offset-4">
            See {r.name}&apos;s card
          </a>
          <Link href="/" className="underline decoration-2 underline-offset-4">
            Own an Ather? See your Wrapped
          </Link>
        </div>
        <p className="mt-8 text-[14px] text-slate">A concept prototype for a campaign pitch. Not affiliated with Ather Energy.</p>
      </main>
    </div>
  );
}
