const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

export type Utm = Partial<Record<(typeof UTM_KEYS)[number], string>>;

export type Visit = {
  id: string;
  utm: Utm;
  /** Momento do último acesso, em milissegundos. */
  lastSeen: number;
  converted: boolean;
};

/** Limite da coluna no banco. */
const MAX_LENGTH = 200;

/** Depois desse intervalo sem acesso, voltar ao site conta como nova visita. */
const VISIT_DURATION = 30 * 60 * 1000;

/** Lê os parâmetros UTM de um endereço, como "?utm_source=instagram". */
export function parseUtm(search: string): Utm {
  const params = new URLSearchParams(search);
  const utm: Utm = {};
  for (const key of UTM_KEYS) {
    const value = [...(params.get(key)?.trim() ?? "")]
      .slice(0, MAX_LENGTH)
      .join("");
    if (value) utm[key] = value;
  }
  return utm;
}

function sameUtm(a: Utm, b: Utm): boolean {
  return UTM_KEYS.every((key) => a[key] === b[key]);
}

type NextVisitInput = {
  previous: Visit | null;
  utm: Utm;
  now: number;
  newId: () => string;
};

/**
 * Decide se o acesso continua a visita anterior ou começa uma nova.
 * Quem volta sem UTM mantém a última origem até cadastrar uma meta.
 */
export function nextVisit({ previous, utm, now, newId }: NextVisitInput): {
  visit: Visit;
  isNew: boolean;
} {
  const hasUtm = Object.keys(utm).length > 0;
  const changedOrigin =
    hasUtm && previous !== null && !sameUtm(utm, previous.utm);
  const expired =
    previous !== null && now - previous.lastSeen >= VISIT_DURATION;

  if (previous && !changedOrigin && !expired) {
    return { visit: { ...previous, lastSeen: now }, isNew: false };
  }

  const inherited = previous && !previous.converted ? previous.utm : {};
  return {
    visit: {
      id: newId(),
      utm: hasUtm ? utm : inherited,
      lastSeen: now,
      converted: false,
    },
    isNew: true,
  };
}
