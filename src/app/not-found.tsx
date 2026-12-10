import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center px-6 text-center">
      <div className="max-w-sm">
        <p className="text-sm tracking-[0.2em] text-lime uppercase">Ride Wrapped 2026</p>
        <h1 className="mt-3 text-3xl font-bold">This Wrapped didn&apos;t make it</h1>
        <p className="mt-3 text-mist">The link looks cut short. Ask your friend to share it again, or see what an Ather would save you.</p>
        <Link href="/" className="mt-6 inline-block rounded-full bg-lime px-6 py-3 font-semibold text-night">
          See Ride Wrapped
        </Link>
      </div>
    </main>
  );
}
