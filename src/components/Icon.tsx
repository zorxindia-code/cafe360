const paths = {
  bite: "M42 30a14 14 0 1 1-13-21 6 6 0 0 0 7 8 6 6 0 0 0 6 8v5Z",
  cup: "M8 18h27v12a11 11 0 0 1-11 11h-5A11 11 0 0 1 8 30V18Zm27 3h4a5 5 0 0 1 0 11h-4M16 6v6M24 6v6",
  ring: "M42 24a18 18 0 1 1-6-13.4M36 4v7h-7",
  bowl: "M4 22h40a20 20 0 0 1-40 0Zm9 0a7 7 0 0 1 13-4 6 6 0 0 1 9 4M16 45h16",
  fork: "M14 5v12a5 5 0 0 0 10 0V5M19 5v38M33 43V5c5 3 6 10 6 18h-6",
  leaf: "M8 40C6 18 18 8 42 6c0 24-10 36-32 32M8 42c4-12 12-20 22-25",
} as const;
export type IconName = keyof typeof paths;
export default function Icon({ name, className }: { name: IconName; className?: string }) {
  return <svg className={className} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" aria-hidden><path d={paths[name]} /></svg>;
}
