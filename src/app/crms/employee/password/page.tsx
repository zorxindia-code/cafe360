import type { Metadata } from "next";
import PasswordPage from "@/components/crms/PasswordPage";

export const metadata: Metadata = { title: "Change password" };

export default function Page() {
  return <PasswordPage role="employee" />;
}
