/** Static paper crane: first paint, and the fallback when 3D is off. */
export default function PaperBird({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 140" role="img" aria-label="Oiseau en papier">
      <polygon points="96,92 132,14 142,90" fill="var(--fold-3)" />
      <polygon points="58,96 92,22 108,93" fill="var(--fold-1)" />
      <polygon points="52,96 150,94 132,110 74,110" fill="var(--fold-2)" />
      <polygon points="136,96 176,38 152,102" fill="var(--fold-1)" />
      <polygon points="176,38 190,52 172,46" fill="var(--fold-3)" />
      <polygon points="64,100 18,58 78,108" fill="var(--fold-2)" />
    </svg>
  );
}
