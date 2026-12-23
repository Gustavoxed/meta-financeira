import { calculatePlan, fullMonthsBetween } from "./plan.ts";

export type Pace =
  | { status: "on-track" }
  | { status: "ahead"; differenceCents: number }
  | { status: "behind"; differenceCents: number; expectedCents: number };

type PaceInput = {
  targetCents: number;
  savedCents: number;
  /** Datas no formato AAAA-MM-DD. */
  createdOn: string;
  deadline: string;
  today: string;
};

/**
 * Compara o valor guardado com parcelas mensais iguais, da criação da meta até
 * o prazo. A parcela do mês atual pode ser guardada a qualquer momento: só há
 * atraso quando um mês termina sem o valor planejado.
 * Retorna null quando a comparação não se aplica: meta atingida, prazo vencido
 * ou duração menor que um mês.
 */
export function calculatePace(input: PaceInput): Pace | null {
  const { targetCents, savedCents, createdOn, deadline, today } = input;
  if (savedCents >= targetCents || deadline < today) return null;

  const original = calculatePlan({
    targetCents,
    savedCents: 0,
    deadline,
    today: createdOn,
  });
  if (original.status !== "active") return null;

  const plannedAfter = (months: number) =>
    Math.min(targetCents, original.monthlyCents * months);
  const completed = Math.max(0, fullMonthsBetween(createdOn, today));

  const expectedCents = plannedAfter(completed);
  if (savedCents < expectedCents) {
    return {
      status: "behind",
      differenceCents: expectedCents - savedCents,
      expectedCents,
    };
  }

  const endOfMonthCents = plannedAfter(completed + 1);
  if (savedCents > endOfMonthCents) {
    return { status: "ahead", differenceCents: savedCents - endOfMonthCents };
  }
  return { status: "on-track" };
}
