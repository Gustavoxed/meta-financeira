import { addMonthsToDate } from "./dates.ts";

/** Acima de 100 anos, a data deixa de ser útil para a pessoa. */
const MAX_MONTHS = 1200;

type SimulationInput = {
  remainingCents: number;
  /** Quanto a pessoa quer guardar por mês. Precisa ser maior que zero. */
  monthlyCents: number;
  /** Dia de hoje no formato AAAA-MM-DD. */
  today: string;
};

export type Simulation = { months: number; date: string };

/**
 * Calcula quando a meta seria alcançada guardando um valor fixo por mês.
 * É a conta inversa de `calculatePlan`. Retorna null se levar mais de 100 anos.
 */
export function simulate(input: SimulationInput): Simulation | null {
  const { remainingCents, monthlyCents, today } = input;
  const months = Math.ceil(remainingCents / monthlyCents);
  if (months > MAX_MONTHS) return null;
  return { months, date: addMonthsToDate(today, months) };
}
