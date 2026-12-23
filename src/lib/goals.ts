import { today } from "./dates.ts";
import type { GoalInput } from "./goal-form.ts";
import { getSupabase } from "./supabase.ts";
import type { TransactionType } from "./transaction-form.ts";
import type { Transaction } from "./transactions.ts";
import { currentVisitId, markVisitConverted } from "./visits.ts";

export type Goal = GoalInput & {
  id: string;
  /** Dia em que a meta foi criada, no formato AAAA-MM-DD. */
  createdOn: string;
  savedCents: number;
  /** Da mais recente para a mais antiga. */
  transactions: Transaction[];
};

/** Código do Postgres para um id que não está no formato esperado. */
const INVALID_ID = "22P02";

type GoalRow = {
  id: string;
  name: string;
  target_amount: number;
  deadline: string;
  created_at: string;
  transactions: {
    id: string;
    type: TransactionType;
    amount: number;
    occurred_on: string;
    created_at: string;
  }[];
};

function toCents(amount: number): number {
  return Math.round(amount * 100);
}

function toGoal(row: GoalRow): Goal {
  const transactions = row.transactions.map((transaction) => ({
    id: transaction.id,
    type: transaction.type,
    cents: toCents(transaction.amount),
    date: transaction.occurred_on,
    recordedAt: transaction.created_at,
  }));
  return {
    id: row.id,
    name: row.name,
    targetCents: toCents(row.target_amount),
    deadline: row.deadline,
    createdOn: today(new Date(row.created_at)),
    savedCents: transactions.reduce(
      (total, { type, cents }) => total + (type === "deposit" ? cents : -cents),
      0,
    ),
    transactions,
  };
}

function selectGoals() {
  const newestFirst = { referencedTable: "transactions", ascending: false };
  return getSupabase()
    .from("goals")
    .select(
      "id, name, target_amount, deadline, created_at, transactions(id, type, amount, occurred_on, created_at)",
    )
    .order("occurred_on", newestFirst)
    .order("created_at", newestFirst);
}

async function hasSession(): Promise<boolean> {
  const { data, error } = await getSupabase().auth.getSession();
  if (error) throw error;
  return data.session !== null;
}

/** Lista as metas da pessoa. Quem ainda não tem sessão não tem metas. */
export async function listGoals(): Promise<Goal[]> {
  if (!(await hasSession())) return [];

  const { data, error } = await selectGoals()
    .order("created_at", { ascending: false })
    .overrideTypes<GoalRow[], { merge: false }>();
  if (error) throw error;
  return data.map(toGoal);
}

/** Busca uma meta. Retorna null se ela não existe ou é de outra pessoa. */
export async function getGoal(id: string): Promise<Goal | null> {
  if (!(await hasSession())) return null;

  const { data, error } = await selectGoals()
    .eq("id", id)
    .maybeSingle()
    .overrideTypes<GoalRow, { merge: false }>();
  if (error?.code === INVALID_ID) return null;
  if (error) throw error;
  return data && toGoal(data);
}

/** Salva a meta e retorna o id dela. O banco recusa quem não tem sessão. */
export async function createGoal(input: GoalInput): Promise<string> {
  const { data, error } = await getSupabase()
    .from("goals")
    .insert({
      name: input.name,
      target_amount: input.targetCents / 100,
      deadline: input.deadline,
      visit_id: await currentVisitId(),
    })
    .select("id")
    .single()
    .overrideTypes<{ id: string }, { merge: false }>();
  if (error) throw error;
  markVisitConverted();
  return data.id;
}

/** Altera a meta. As movimentações dela continuam iguais. */
export async function updateGoal(id: string, input: GoalInput): Promise<void> {
  // `single` transforma em erro o caso de nenhuma meta ter sido alterada.
  const { error } = await getSupabase()
    .from("goals")
    .update({
      name: input.name,
      target_amount: input.targetCents / 100,
      deadline: input.deadline,
    })
    .eq("id", id)
    .select("id")
    .single();
  if (error) throw error;
}

/** Exclui a meta. O banco exclui junto as movimentações dela. */
export async function deleteGoal(id: string): Promise<void> {
  const { error } = await getSupabase().from("goals").delete().eq("id", id);
  if (error) throw error;
}
