import { getSupabase } from "./supabase.ts";
import type { TransactionInput } from "./transaction-form.ts";

export type Transaction = TransactionInput & {
  id: string;
  /** Momento em que foi registrada, definido pelo banco. */
  recordedAt: string;
};

/** O banco recusou a operação porque o saldo da meta ficaria negativo. */
export class NegativeBalanceError extends Error {}

/** Código do Postgres para uma regra de validação violada. */
const CHECK_VIOLATION = "23514";

function toError(error: { code: string; message: string }): Error {
  return error.code === CHECK_VIOLATION
    ? new NegativeBalanceError(error.message)
    : new Error(error.message);
}

export async function createTransaction(
  goalId: string,
  input: TransactionInput,
): Promise<void> {
  const { error } = await getSupabase().from("transactions").insert({
    goal_id: goalId,
    type: input.type,
    amount: input.cents / 100,
    occurred_on: input.date,
  });
  if (error) throw toError(error);
}

export async function deleteTransaction(id: string): Promise<void> {
  const { error } = await getSupabase()
    .from("transactions")
    .delete()
    .eq("id", id);
  if (error) throw toError(error);
}
