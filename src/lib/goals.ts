import type { GoalInput } from "./goal-form.ts";
import { ensureSession, getSupabase } from "./supabase.ts";

export type Goal = GoalInput & { id: string; savedCents: number };

const COLUMNS =
  "id, name, target_amount, deadline, transactions(type, amount)";

/** Código do Postgres para um id que não está no formato esperado. */
const INVALID_ID = "22P02";

type GoalRow = {
  id: string;
  name: string;
  target_amount: number;
  deadline: string;
  transactions: { type: "deposit" | "withdrawal"; amount: number }[];
};

function toCents(amount: number): number {
  return Math.round(amount * 100);
}

function toGoal(row: GoalRow): Goal {
  return {
    id: row.id,
    name: row.name,
    targetCents: toCents(row.target_amount),
    deadline: row.deadline,
    savedCents: row.transactions.reduce(
      (total, { type, amount }) =>
        total + (type === "deposit" ? toCents(amount) : -toCents(amount)),
      0,
    ),
  };
}

async function hasSession(): Promise<boolean> {
  const { data, error } = await getSupabase().auth.getSession();
  if (error) throw error;
  return data.session !== null;
}

/** Lista as metas da pessoa. Quem ainda não tem sessão não tem metas. */
export async function listGoals(): Promise<Goal[]> {
  if (!(await hasSession())) return [];

  const { data, error } = await getSupabase()
    .from("goals")
    .select(COLUMNS)
    .order("created_at", { ascending: false })
    .overrideTypes<GoalRow[], { merge: false }>();
  if (error) throw error;
  return data.map(toGoal);
}

/** Busca uma meta. Retorna null se ela não existe ou é de outra pessoa. */
export async function getGoal(id: string): Promise<Goal | null> {
  if (!(await hasSession())) return null;

  const { data, error } = await getSupabase()
    .from("goals")
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle()
    .overrideTypes<GoalRow, { merge: false }>();
  if (error?.code === INVALID_ID) return null;
  if (error) throw error;
  return data && toGoal(data);
}

/** Salva a meta e retorna o id dela. */
export async function createGoal(input: GoalInput): Promise<string> {
  await ensureSession();
  const { data, error } = await getSupabase()
    .from("goals")
    .insert({
      name: input.name,
      target_amount: input.targetCents / 100,
      deadline: input.deadline,
    })
    .select("id")
    .single()
    .overrideTypes<{ id: string }, { merge: false }>();
  if (error) throw error;
  return data.id;
}
