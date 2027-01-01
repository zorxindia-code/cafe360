import Shell from "@/components/crms/Shell";
import { requireUser } from "@/lib/crms/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const u = await requireUser("admin");
  return <Shell u={u}>{children}</Shell>;
}
