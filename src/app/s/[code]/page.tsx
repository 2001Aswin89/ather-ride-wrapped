import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { FriendView } from "@/components/FriendView";
import { decode, inr, num, persona, savings } from "@/lib/ride";

/* The page a friend opens from a shared link. The link carries the owner's stats (no database). */
export async function generateMetadata({ params }: PageProps<"/s/[code]">): Promise<Metadata> {
  const { code } = await params;
  const r = decode(code);
  if (!r) return { title: "Ride Wrapped 2026" };
  const title = `${r.name} is a ${persona(r).title} | Ride Wrapped 2026`;
  const description = `${num(r.km)} km on an Ather this year, ${inr(savings(r.km).rupees)} saved on petrol. What would you save?`;
  const image = `/api/card?c=${code}&f=wide`;
  return { title, description, openGraph: { title, description, images: [{ url: image, width: 1200, height: 630 }] }, twitter: { card: "summary_large_image", images: [image] } };
}

async function Shared({ params }: PageProps<"/s/[code]">) {
  const { code } = await params;
  const r = decode(code);
  if (!r) notFound();
  return <FriendView r={r} code={code} />;
}

export default function Page(props: PageProps<"/s/[code]">) {
  return (
    <Suspense fallback={<div className="min-h-svh bg-paint" />}>
      <Shared {...props} />
    </Suspense>
  );
}
