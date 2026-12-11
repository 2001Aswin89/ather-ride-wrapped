# Ride Wrapped 2026: a concept for Ather

**The idea:** every Ather owner gets their year as a story they want to share, and every share ends with a friend working out their own savings and booking a test ride.

A rough working prototype for RIOO's Round 2 (Q2). Sample data, not affiliated with Ather Energy.

## How it works (user's side)

1. The owner gets a notification: "Your 2026 Ride Wrapped is ready."
2. They tap through six cards: kilometres, petrol money saved, CO₂ avoided, longest ride, favourite mode and riding hour.
3. They get a rider persona from their habits (e.g. Sunrise Commuter, Warp Chaser).
4. One tap shares a card to Instagram or WhatsApp, with a link.
5. A friend opens the link, sets their daily ride, sees their yearly savings and books a test ride.

## Run it

`npm install` and `npm run dev`, then open http://localhost:3000 (best in a phone-sized window). On a laptop, "Try other ride data" changes the sample.

## Stack

Next.js 16 (App Router) on Vercel · GSAP for the story motion · `next/og` draws the share cards on the server (`/api/card`, 1080×1920 story and 1200×630 link preview) · the share link carries the stats, so the prototype needs no database. In production: an Ather app deep link with a signed token for real ride data, Supabase for referral tracking, GA4 for opens, shares and test-ride clicks.

## Look

"Milestones": the year told in the language of Indian roads. Flat fields of asphalt, road-paint white, highway-sign green, signboard blue and the yellow cap of a highway milestone, which is also the hero of the kilometre card and the share image. Type is Khand (Indian Type Foundry) for numbers and headlines and Mukta (Ek Type) for text, both self-hosted (SIL OFL) and both with a real ₹ glyph.

## Build estimate

About 10 working days for one developer: 2 for the data endpoint and signed links with Ather's app team, 4 for the story and share cards, 2 for the friend page and the test-ride handoff to Ather's booking system, 2 for analytics, load testing and polish. The rough version here took about a day.

## What Ather gets

Free reach at year-end, when feeds are full of Wrapped posts; a test-ride lead behind every share; and a funnel to measure per city: shares → link opens → test rides booked.

## Estimates used

Petrol ₹111/L (Bengaluru, Dec 2026), a 45 km/L petrol scooter, home charging ₹0.25/km, 2.31 kg CO₂ per litre of petrol. Shown in the UI and editable on the friend's calculator.
