"use client";

import Link from "next/link";
import { LoadError } from "@/components/load-error";
import {
  conversionPercent,
  describeConversion,
  describeOrigin,
  formatConversion,
  type CampaignTotals,
  type ConversionTotals,
} from "@/lib/conversion";
import { useLoad } from "@/lib/use-load";
import { getCampaignTotals, getVisitTotals } from "@/lib/visits";

function loadResults() {
  return Promise.all([getVisitTotals(), getCampaignTotals()]);
}

export function ResultsView() {
  const { state, retry } = useLoad(loadResults);

  if (state.status === "loading") {
    return (
      <p role="status" className="mt-8 text-muted">
        Carregando os resultados…
      </p>
    );
  }

  if (state.status === "error") {
    return (
      <LoadError
        message="Não foi possível carregar os resultados."
        onRetry={retry}
      />
    );
  }

  const [totals, campaigns] = state.data;
  if (!campaigns) {
    return (
      <div className="mt-8 max-w-xl">
        <p className="font-semibold">Área restrita ao admin</p>
        <p className="mt-1 text-muted">
          Entre com uma conta de admin para ver os resultados por campanha.
        </p>
        <Link
          href="/entrar"
          className="btn mt-5 inline-block rounded-md bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-dark"
        >
          Entrar
        </Link>
      </div>
    );
  }

  return (
    <>
      <Totals totals={totals} />
      {campaigns.length > 0 && <Campaigns campaigns={campaigns} />}
      <p className="mt-6 max-w-2xl text-sm text-muted">
        Cada visita conta uma vez, mesmo que a pessoa cadastre várias metas ou
        recarregue a página. Os números são totais: nenhum dado pessoal é
        exibido.
      </p>
    </>
  );
}

function Totals({ totals }: { totals: ConversionTotals }) {
  return (
    <section
      aria-label="Conversão total"
      className="mt-8 grid gap-8 rounded-lg bg-brand p-6 text-white sm:p-8 md:grid-cols-[3fr_2fr] md:items-end"
    >
      <div>
        <p className="text-on-brand">Conversão</p>
        <p className="mt-1 font-display text-5xl font-bold tracking-tight tabular-nums">
          {formatConversion(totals)}
        </p>
        <p className="mt-3 text-on-brand">{describeConversion(totals)}.</p>
        <div
          aria-hidden="true"
          className="mt-4 h-3 max-w-sm overflow-hidden rounded-full bg-black/30"
        >
          <div
            className="h-full origin-left animate-grow-x rounded-full bg-accent"
            style={{ width: `${conversionPercent(totals)}%` }}
          />
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-6">
        <Figure label="Visitas" value={totals.visits} />
        <Figure label="Viraram meta" value={totals.conversions} />
      </dl>
    </section>
  );
}

function Figure({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-on-brand">{label}</dt>
      <dd className="mt-1 font-display text-3xl font-bold tracking-tight tabular-nums">
        {value.toLocaleString("pt-BR")}
      </dd>
    </div>
  );
}

function Campaigns({ campaigns }: { campaigns: CampaignTotals[] }) {
  const number = "py-3 pl-3 text-right align-top tabular-nums sm:pl-6";
  return (
    <section aria-labelledby="campaigns-title" className="mt-10">
      <h2 id="campaigns-title" className="text-lg font-semibold">
        Por campanha
      </h2>
      <table className="mt-3 w-full">
        <thead>
          <tr className="border-b border-line text-sm text-muted">
            <th scope="col" className="py-2 text-left font-medium">
              Origem
            </th>
            <th scope="col" className="py-2 pl-3 text-right font-medium sm:pl-6">
              Visitas
            </th>
            <th scope="col" className="py-2 pl-3 text-right font-medium sm:pl-6">
              Metas
            </th>
            <th scope="col" className="py-2 pl-3 text-right font-medium sm:pl-6">
              Conversão
            </th>
          </tr>
        </thead>
        <tbody>
          {campaigns.map((item) => {
            const { name, detail } = describeOrigin(item);
            return (
              <tr
                key={JSON.stringify([item.source, item.medium, item.campaign])}
                className="border-b border-line"
              >
                <th
                  scope="row"
                  className="py-3 text-left font-semibold wrap-anywhere"
                >
                  {name}
                  <span className="block text-sm font-normal text-muted">
                    {detail}
                  </span>
                </th>
                <td className={number}>{item.visits.toLocaleString("pt-BR")}</td>
                <td className={number}>
                  {item.conversions.toLocaleString("pt-BR")}
                </td>
                <td className={`${number} font-semibold`}>
                  {formatConversion(item)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {campaigns.length === 20 && (
        <p className="mt-3 text-sm text-muted">
          São exibidas as 20 origens com mais visitas.
        </p>
      )}
    </section>
  );
}
