import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Login | Shri Hari Enterprises",
  description:
    "Sign in to your Shri Hari Enterprises trade or client account.",
};

export default function LoginPage() {
  return <LoginForm />;
}
