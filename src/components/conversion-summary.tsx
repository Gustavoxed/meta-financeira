"use client";

import { describeConversion } from "@/lib/conversion";
import { useLoad } from "@/lib/use-load";
import { getVisitTotals } from "@/lib/visits";

/** Resumo da conversão na página inicial. Some se os números não carregarem. */
export function ConversionSummary() {
  const { state } = useLoad(getVisitTotals);
  if (state.status === "error") return null;

  return (
    <section
      aria-labelledby="conversion-title"
      className="border-t border-line bg-surface"
    >
      <div className="mx-auto max-w-4xl px-6 py-10">
        <h2 id="conversion-title" className="text-muted">
          Quem visita, começa?
        </h2>
        <p className="mt-1 font-display text-2xl font-bold tracking-tight">
          {state.status === "ready"
            ? describeConversion(state.data)
            : "Contando as visitas…"}
        </p>
      </div>
    </section>
  );
}
