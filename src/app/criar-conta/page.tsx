import type { Metadata } from "next";
import { AccountForm } from "@/components/account-form";

export const metadata: Metadata = {
  title: "Criar conta | Meta Financeira",
};

export default function SignUpPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-10">
      <AccountForm mode="sign-up" />
    </main>
  );
}
