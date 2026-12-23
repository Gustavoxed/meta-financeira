import type { CampaignTotals, ConversionTotals } from "./conversion.ts";
import { getSupabase } from "./supabase.ts";
import { nextVisit, parseUtm, type Visit } from "./utm.ts";

const STORAGE_KEY = "meta-financeira:visita";

let pendingVisit: Promise<void> | undefined;

// O navegador pode bloquear o armazenamento. Nesse caso a visita não é medida,
// mas o site continua funcionando.
function readVisit(): Visit | null {
  try {
    const visit = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return typeof visit?.id === "string" && visit.utm ? visit : null;
  } catch {
    return null;
  }
}

function saveVisit(visit: Visit): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(visit));
    return true;
  } catch {
    return false;
  }
}

async function trackVisit(search: string): Promise<void> {
  const { visit, isNew } = nextVisit({
    previous: readVisit(),
    utm: parseUtm(search),
    now: Date.now(),
    newId: () => crypto.randomUUID(),
  });

  // Guarda antes de enviar: recarregar durante o envio não conta duas vezes.
  if (!saveVisit(visit) || !isNew) return;
  const { error } = await getSupabase()
    .from("visits")
    .insert({ id: visit.id, ...visit.utm });
  if (error) console.warn("Não foi possível registrar a visita.");
}

/** Registra a visita à página inicial, com a origem do link. */
export function registerVisit(search: string): Promise<void> {
  pendingVisit ??= trackVisit(search).finally(() => {
    pendingVisit = undefined;
  });
  return pendingVisit;
}

/** Espera o registro em andamento, para a contagem incluir a visita atual. */
async function waitForVisit(): Promise<void> {
  await pendingVisit?.catch(() => undefined);
}

/** Id da visita que trouxe a pessoa, se houver. */
export async function currentVisitId(): Promise<string | null> {
  await waitForVisit();
  return readVisit()?.id ?? null;
}

/** Depois da primeira meta, uma nova visita deixa de herdar a origem. */
export function markVisitConverted(): void {
  const visit = readVisit();
  if (visit) saveVisit({ ...visit, converted: true });
}

/** Total de visitas e de visitas que viraram meta. */
export async function getVisitTotals(): Promise<ConversionTotals> {
  await waitForVisit();
  const { data, error } = await getSupabase().rpc("visit_totals").single();
  if (error) throw error;
  return data as ConversionTotals;
}

/** Código do Postgres para falta de permissão. */
const FORBIDDEN = "42501";

/**
 * Totais por origem, da que tem mais visitas para a que tem menos.
 * Retorna null se a pessoa não é admin.
 */
export async function getCampaignTotals(): Promise<CampaignTotals[] | null> {
  await waitForVisit();
  const { data, error } = await getSupabase().rpc("campaign_totals");
  if (error?.code === FORBIDDEN) return null;
  if (error) throw error;
  return data as CampaignTotals[];
}
