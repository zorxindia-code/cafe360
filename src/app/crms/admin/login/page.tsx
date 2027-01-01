import type { Metadata } from "next";
import LoginPage from "@/components/crms/LoginPage";

export const metadata: Metadata = { title: "Admin login" };
export default function Page() { return <LoginPage role="admin" />; }
