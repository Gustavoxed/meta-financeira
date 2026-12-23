import type { Metadata } from "next";
import { GoalsView } from "./goals-view";

export const metadata: Metadata = {
  title: "Minhas metas | Meta Financeira",
};

export default function GoalsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <h1 className="font-display text-3xl font-bold tracking-tight">Minhas metas</h1>
      <GoalsView />
    </main>
  );
}
