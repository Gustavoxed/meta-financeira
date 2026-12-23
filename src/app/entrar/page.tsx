import type { Metadata } from "next";
import { AccountForm } from "@/components/account-form";

export const metadata: Metadata = {
  title: "Entrar | Meta Financeira",
};

export default function SignInPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-10">
      <AccountForm mode="sign-in" />
    </main>
  );
}
