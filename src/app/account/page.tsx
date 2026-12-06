import type { Metadata } from "next";
import { AccountProfile } from "@/components/auth/AccountProfile";

export const metadata: Metadata = {
  title: "My Account | Shri Hari Enterprises",
  description: "View your Shri Hari Enterprises trade or client session.",
};

export default function AccountPage() {
  return <AccountProfile />;
}
