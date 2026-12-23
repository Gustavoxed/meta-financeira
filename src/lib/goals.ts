import type { GoalInput } from "./goal-form.ts";
import { ensureSession, getSupabase } from "./supabase.ts";

export type Goal = GoalInput & { id: string };

const COLUMNS = "id, name, target_amount, deadline";

type GoalRow = {
  id: string;
  name: string;
  target_amount: number;
  deadline: string;
};

function toGoal(row: GoalRow): Goal {
  return {
    id: row.id,
    name: row.name,
    targetCents: Math.round(row.target_amount * 100),
    deadline: row.deadline,
  };
}

/** Lista as metas da pessoa. Quem ainda não tem sessão não tem metas. */
export async function listGoals(): Promise<Goal[]> {
  const supabase = getSupabase();
  const { data: auth, error: authError } = await supabase.auth.getSession();
  if (authError) throw authError;
  if (!auth.session) return [];

  const { data, error } = await supabase
    .from("goals")
    .select(COLUMNS)
    .order("created_at", { ascending: false })
    .overrideTypes<GoalRow[], { merge: false }>();
  if (error) throw error;
  return data.map(toGoal);
}

export async function createGoal(input: GoalInput): Promise<Goal> {
  await ensureSession();
  const { data, error } = await getSupabase()
    .from("goals")
    .insert({
      name: input.name,
      target_amount: input.targetCents / 100,
      deadline: input.deadline,
    })
    .select(COLUMNS)
    .single()
    .overrideTypes<GoalRow, { merge: false }>();
  if (error) throw error;
  return toGoal(data);
}
