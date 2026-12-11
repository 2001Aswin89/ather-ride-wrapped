import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center px-6">
      <h1 className="sign text-[56px] font-bold">This link is cut short</h1>
      <p className="mt-4 text-[18px] leading-snug text-dust">Part of the Ride Wrapped link is missing. Ask your friend to share it again, or work out what an Ather would save you.</p>
      <Link href="/" className="mt-8 rounded-lg bg-cap py-4 text-center text-[18px] font-medium text-asphalt">
        Open Ride Wrapped
      </Link>
    </main>
  );
}
