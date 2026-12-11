/*
  A national-highway milestone stone, the kind that lines every Indian highway: a white stone with a
  rounded top, the cap painted yellow, the place and distance lettered in black.
  Here the cap carries the year and the stone carries the rider's name and kilometres.
  Everything is sized in em, so `size` (the stone's width in px) scales the whole stone.
*/
export function Milestone({
  year = "2026",
  name,
  km,
  size = 220,
  outlined = false,
  className = "",
}: {
  year?: string;
  name: string;
  km: React.ReactNode;
  size?: number;
  outlined?: boolean; // on a light page the white stone needs an edge
  className?: string;
}) {
  return (
    <div
      data-stone
      className={`relative flex flex-col overflow-hidden text-asphalt ${className}`}
      style={{
        fontSize: size / 10,
        width: "10em",
        height: "13em",
        borderRadius: "5em 5em 0.4em 0.4em",
        background: "#fbfaf6",
        boxShadow: outlined ? "0 0 0 0.12em var(--color-asphalt)" : undefined,
      }}
    >
      <div className="flex items-end justify-center bg-cap" style={{ height: "4.6em", paddingBottom: "0.55em" }}>
        <span className="font-sign" style={{ fontSize: "1.9em", fontWeight: 700, lineHeight: 1 }}>{year}</span>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center" style={{ paddingBottom: "1.2em" }}>
        <span className="font-sans" style={{ fontSize: "1.25em", fontWeight: 700, lineHeight: 1.1 }}>{name}</span>
        <span className="sign tabular-nums" style={{ fontSize: "3.3em", marginTop: "0.12em" }}>{km}</span>
        <span className="font-sign" style={{ fontSize: "1.35em", fontWeight: 600, lineHeight: 1, marginTop: "0.1em" }}>km</span>
      </div>
      {/* the painted base band most milestones have */}
      <div style={{ height: "1.1em", background: "#c9c8c1" }} />
    </div>
  );
}

/* A tiny flat milestone, for the app icon on the notification. */
export function MilestoneIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="7" fill="#2f3133" />
      <path d="M9 27V15a7 7 0 0 1 14 0v12z" fill="#fbfaf6" />
      <path d="M9 15a7 7 0 0 1 14 0v2H9z" fill="#f4b400" />
    </svg>
  );
}
