export type ConversionTotals = {
  visits: number;
  /** Visitas que geraram uma meta. Cada visita conta no máximo uma vez. */
  conversions: number;
};

export type CampaignTotals = ConversionTotals & {
  source: string | null;
  medium: string | null;
  campaign: string | null;
};

/** Parte das visitas que virou meta, em porcentagem, de 0 a 100. */
export function conversionPercent(totals: ConversionTotals): number {
  return totals.visits === 0 ? 0 : (totals.conversions * 100) / totals.visits;
}

/** Texto da conversão com até uma casa decimal, como "37,5%". */
export function formatConversion(totals: ConversionTotals): string {
  if (totals.visits === 0) return "—";
  const percent = conversionPercent(totals).toLocaleString("pt-BR", {
    maximumFractionDigits: 1,
  });
  return `${percent}%`;
}

/** Resume a conversão em uma frase, como "3 de 8 visitas viraram meta". */
export function describeConversion(totals: ConversionTotals): string {
  const { visits, conversions } = totals;
  if (visits === 0) return "Ainda não há visitas registradas";
  const noun = visits === 1 ? "visita" : "visitas";
  const verb = conversions === 1 ? "virou" : "viraram";
  return conversions === 0
    ? `Nenhuma de ${visits} ${noun} virou meta ainda`
    : `${conversions} de ${visits} ${noun} ${verb} meta`;
}

/** Nome e detalhe da origem, para quem chegou com ou sem link de campanha. */
export function describeOrigin(origin: CampaignTotals): {
  name: string;
  detail: string;
} {
  const { source, medium, campaign } = origin;
  if (!source && !medium && !campaign) {
    return { name: "Acesso direto", detail: "Sem link de campanha" };
  }
  return {
    name: source ?? "Origem não informada",
    detail: [medium, campaign].filter(Boolean).join(", "),
  };
}
