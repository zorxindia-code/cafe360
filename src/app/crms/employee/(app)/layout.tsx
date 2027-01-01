import Shell from "@/components/crms/Shell";
import { requireUser } from "@/lib/crms/auth";

export default async function EmployeeLayout({ children }: { children: React.ReactNode }) {
  const u = await requireUser("employee");
  return <Shell u={u}>{children}</Shell>;
}
