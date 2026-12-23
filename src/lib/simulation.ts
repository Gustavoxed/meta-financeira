import { addMonthsToDate, fromDayNumber, toDayNumber } from "./dates.ts";

export type Period = "day" | "week" | "month";

/** Acima de 100 anos, a data deixa de ser útil para a pessoa. */
const MAX_COUNT: Record<Period, number> = { day: 36500, week: 5200, month: 1200 };

type SimulationInput = {
  remainingCents: number;
  /** Quanto a pessoa quer guardar a cada período. Precisa ser maior que zero. */
  amountCents: number;
  period: Period;
  /** Dia de hoje no formato AAAA-MM-DD. */
  today: string;
};

export type Simulation = { count: number; date: string };

/**
 * Calcula quando a meta seria alcançada guardando um valor fixo por
 * dia, semana ou mês.
 * É a conta inversa de `calculatePlan`. Retorna null se levar mais de 100 anos.
 */
export function simulate(input: SimulationInput): Simulation | null {
  const { remainingCents, amountCents, period, today } = input;
  const count = Math.ceil(remainingCents / amountCents);
  if (count > MAX_COUNT[period]) return null;
  return { count, date: addPeriods(today, count, period) };
}

function addPeriods(date: string, count: number, period: Period): string {
  if (period === "month") return addMonthsToDate(date, count);
  return fromDayNumber(toDayNumber(date) + count * (period === "week" ? 7 : 1));
}
