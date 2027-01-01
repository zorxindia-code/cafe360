import { STATUS_LABEL, STATUS_TONE, type DayStatus } from "@/lib/crms/status";

export function StatusTag({ s }: { s: DayStatus }) {
  const tone = STATUS_TONE[s];
  return <span className={tone ? `cr-tag cr-tag-${tone}` : "cr-tag"}>{STATUS_LABEL[s]}</span>;
}
const LEAVE_TONE = { approved: "ok", pending: "warn", rejected: "bad", cancelled: "" } as const;
export function LeaveTag({ s, label }: { s: keyof typeof LEAVE_TONE; label: string }) {
  return <span className={LEAVE_TONE[s] ? `cr-tag cr-tag-${LEAVE_TONE[s]}` : "cr-tag"}>{label}</span>;
}
