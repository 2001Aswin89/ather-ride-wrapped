import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SAMPLE, decode, inr, num, persona, savings } from "@/lib/ride";

/*
  The share card, drawn on the server from the stats in the link:
    /api/card?c=<code>          1080 x 1920, for Instagram / WhatsApp Stories ("Save the card")
    /api/card?c=<code>&f=wide   1200 x 630, the link preview shown in WhatsApp and on social
  Same look as the story: asphalt, the milestone stone, Khand and Mukta, a yellow strip that asks
  the friend what they'd save.
*/
const font = (f: string) => readFile(join(process.cwd(), "assets/fonts", f));
const fontsP = Promise.all([font("Khand-600.ttf"), font("Khand-700.ttf"), font("Mukta-400.ttf"), font("Mukta-500.ttf")]);

const ASPHALT = "#2f3133";
const PAINT = "#f2f1ec";
const CAP = "#f4b400";
const DUST = "#b9bab4";

/* The milestone stone, in Satori's subset of CSS. w = width in px. */
function Stone({ w, name, km }: { w: number; name: string; km: string }) {
  const u = w / 10;
  return (
    <div style={{ display: "flex", flexDirection: "column", width: w, height: 13 * u, borderRadius: `${5 * u}px ${5 * u}px ${0.4 * u}px ${0.4 * u}px`, background: "#fbfaf6", overflow: "hidden", color: ASPHALT }}>
      <div style={{ display: "flex", height: 4.6 * u, background: CAP, alignItems: "flex-end", justifyContent: "center", paddingBottom: 0.55 * u }}>
        <div style={{ display: "flex", fontFamily: "Khand", fontWeight: 700, fontSize: 1.9 * u, lineHeight: 1 }}>2026</div>
      </div>
      <div style={{ display: "flex", flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: 1.2 * u }}>
        <div style={{ display: "flex", fontFamily: "Mukta", fontWeight: 500, fontSize: 1.25 * u, lineHeight: 1.1 }}>{name}</div>
        <div style={{ display: "flex", fontFamily: "Khand", fontWeight: 600, fontSize: 3.3 * u, lineHeight: 0.86, marginTop: 0.4 * u }}>{km}</div>
        <div style={{ display: "flex", fontFamily: "Khand", fontWeight: 600, fontSize: 1.35 * u, lineHeight: 1, marginTop: 0.15 * u }}>km</div>
      </div>
      <div style={{ display: "flex", height: 1.1 * u, background: "#c9c8c1" }} />
    </div>
  );
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const r = decode(url.searchParams.get("c") ?? "") ?? SAMPLE;
  const wide = url.searchParams.get("f") === "wide";
  const s = savings(r.km);
  const p = persona(r);
  const [k600, k700, m400, m500] = await fontsP;
  const fonts = [
    { name: "Khand", data: k600, weight: 600 as const },
    { name: "Khand", data: k700, weight: 700 as const },
    { name: "Mukta", data: m400, weight: 400 as const },
    { name: "Mukta", data: m500, weight: 500 as const },
  ];

  const stat = (value: string, label: string, size: number) => (
    <div style={{ display: "flex", flexDirection: "column", marginRight: size * 0.6 }}>
      <div style={{ display: "flex", fontFamily: "Khand", fontWeight: 600, fontSize: size, lineHeight: 0.9, color: PAINT }}>{value}</div>
      <div style={{ display: "flex", fontFamily: "Mukta", fontSize: size * 0.34, color: DUST, marginTop: size * 0.12 }}>{label}</div>
    </div>
  );

  const story = (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: ASPHALT, color: PAINT, fontFamily: "Mukta" }}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "110px 96px 0" }}>
        <div style={{ display: "flex", fontSize: 40, fontWeight: 500, color: DUST }}>Ride Wrapped 2026</div>
        <div style={{ display: "flex", marginTop: 90 }}>
          <Stone w={430} name={r.name} km={num(r.km)} />
        </div>
        <div style={{ display: "flex", fontSize: 52, color: DUST, marginTop: 90 }}>{`${r.name} is a`}</div>
        <div style={{ display: "flex", fontFamily: "Khand", fontWeight: 700, fontSize: 190, lineHeight: 0.86, marginTop: 16 }}>{p.title}</div>
        <div style={{ display: "flex", marginTop: 80 }}>
          {stat(inr(s.rupees), "saved on petrol", 110)}
          {stat(`${num(s.co2)} kg`, "less CO2 out of the tailpipe", 110)}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", background: CAP, color: ASPHALT, padding: "56px 96px 72px" }}>
        <div style={{ display: "flex", fontFamily: "Khand", fontWeight: 600, fontSize: 84, lineHeight: 0.95 }}>What would you save?</div>
        <div style={{ display: "flex", fontSize: 38, marginTop: 14 }}>Open the link to work it out and book a test ride.</div>
        <div style={{ display: "flex", fontSize: 26, marginTop: 30 }}>A concept prototype. The savings are estimates.</div>
      </div>
    </div>
  );

  const preview = (
    <div style={{ width: "100%", height: "100%", display: "flex", background: ASPHALT, color: PAINT, fontFamily: "Mukta" }}>
      <div style={{ display: "flex", alignItems: "flex-end", padding: "0 0 0 72px", marginBottom: -48 }}>
        <Stone w={330} name={r.name} km={num(r.km)} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, padding: "0 64px 0 64px" }}>
        <div style={{ display: "flex", fontSize: 30, color: DUST }}>{`${r.name} is a`}</div>
        <div style={{ display: "flex", fontFamily: "Khand", fontWeight: 700, fontSize: 104, lineHeight: 0.88, marginTop: 6 }}>{p.title}</div>
        <div style={{ display: "flex", marginTop: 36 }}>{stat(inr(s.rupees), "saved on petrol", 72)}</div>
        <div style={{ display: "flex", fontFamily: "Khand", fontWeight: 600, fontSize: 44, color: CAP, marginTop: 34 }}>What would you save?</div>
      </div>
    </div>
  );

  return new ImageResponse(wide ? preview : story, {
    width: wide ? 1200 : 1080,
    height: wide ? 630 : 1920,
    fonts,
    headers: { "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
