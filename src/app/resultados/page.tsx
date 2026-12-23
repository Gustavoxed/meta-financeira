import type { Metadata } from "next";
import { ResultsView } from "./results-view";

export const metadata: Metadata = {
  title: "Resultados | Meta Financeira",
  description: "Quantas visitas ao site viraram meta cadastrada.",
};

export default function ResultsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <h1 className="font-display text-3xl font-bold tracking-tight">
        Resultados
      </h1>
      <p className="mt-2 max-w-xl text-muted">
        Quantas visitas à página inicial viraram meta cadastrada, e de onde elas
        vieram.
      </p>
      <ResultsView />
    </main>
  );
}
