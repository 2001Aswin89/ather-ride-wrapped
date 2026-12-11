import { ImageResponse } from "next/og";
import { SAMPLE, decode, inr, num, persona, savings } from "@/lib/ride";

/*
  The share card, drawn on the server from the stats in the link:
    /api/card?c=<code>          1080 x 1920, for Instagram / WhatsApp Stories ("Save card")
    /api/card?c=<code>&f=wide   1200 x 630, the link preview shown in WhatsApp and on social
*/
export async function GET(request: Request) {
  const url = new URL(request.url);
  const r = decode(url.searchParams.get("c") ?? "") ?? SAMPLE;
  const wide = url.searchParams.get("f") === "wide";
  const s = savings(r.km);
  const p = persona(r);
  const W = wide ? 1200 : 1080;
  const H = wide ? 630 : 1920;
  const k = wide ? 0.62 : 1; // type scale

  const stat = (value: string, label: string) => (
    <div style={{ display: "flex", flexDirection: "column", marginRight: 56 * k, marginBottom: 40 * k }}>
      <div style={{ display: "flex", fontSize: 88 * k, fontWeight: 700, color: "#fff", lineHeight: 1 }}>{value}</div>
      <div style={{ display: "flex", fontSize: 30 * k, color: "#9aa7b4", marginTop: 10 * k }}>{label}</div>
    </div>
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: wide ? "center" : "space-between",
          padding: wide ? "56px 72px" : "120px 96px",
          background: "radial-gradient(circle at 85% 0%, rgba(198,244,50,0.35), transparent 55%), radial-gradient(circle at 0% 100%, rgba(45,212,191,0.28), transparent 55%), #0b0f14",
          color: "#fff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 30 * k, letterSpacing: 6, color: "#c6f432", textTransform: "uppercase" }}>Ride Wrapped 2026</div>
          <div style={{ display: "flex", fontSize: 56 * k, marginTop: 28 * k, color: "#9aa7b4" }}>{`${r.name} is a`}</div>
          <div style={{ display: "flex", fontSize: 120 * k, fontWeight: 700, color: "#c6f432", lineHeight: 1.02, marginTop: 8 * k }}>{p.title}</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", marginTop: wide ? 40 : 0 }}>
          {stat(`${num(r.km)} km`, "ridden this year")}
          {stat(inr(s.rupees), "saved on petrol")}
          {stat(`${num(s.co2)} kg`, "tailpipe CO₂ avoided")}
          {wide ? null : stat(`${num(r.longestKm)} km`, `longest ride, to ${r.longestTo}`)}
        </div>
        {wide ? null : (
          <div style={{ display: "flex", flexDirection: "column", fontSize: 34, color: "#9aa7b4" }}>
            <div style={{ display: "flex", color: "#fff", fontSize: 40 }}>What would you save?</div>
            <div style={{ display: "flex", marginTop: 10 }}>Tap the link to find out and book a test ride.</div>
            <div style={{ display: "flex", marginTop: 40, fontSize: 24 }}>Concept prototype · estimates</div>
          </div>
        )}
      </div>
    ),
    { width: W, height: H, headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
  );
}
