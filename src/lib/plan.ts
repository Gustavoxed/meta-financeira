import { toDayNumber } from "./dates.ts";

/** O que falta guardar, dividido pelos dias e pelas semanas até o prazo. */
type ShortPeriods = {
  remainingCents: number;
  days: number;
  dailyCents: number;
  weeks: number;
  weeklyCents: number;
};

export type Plan =
  | { status: "reached" }
  | { status: "overdue"; remainingCents: number }
  | ({ status: "last-month" } & ShortPeriods)
  | ({ status: "active"; months: number; monthlyCents: number } & ShortPeriods);

type PlanInput = {
  targetCents: number;
  savedCents: number;
  /** Data limite no formato AAAA-MM-DD. */
  deadline: string;
  /** Dia de hoje no formato AAAA-MM-DD. */
  today: string;
};

/** Meses completos entre duas datas no formato AAAA-MM-DD. */
export function fullMonthsBetween(start: string, end: string): number {
  const [year, month, day] = start.split("-").map(Number);
  const [endYear, endMonth, endDay] = end.split("-").map(Number);
  const monthsApart = (endYear - year) * 12 + (endMonth - month);
  return endDay < day ? monthsApart - 1 : monthsApart;
}

/** Calcula quanto falta guardar por dia, semana e mês para cumprir o prazo. */
export function calculatePlan(input: PlanInput): Plan {
  const { targetCents, savedCents, deadline, today } = input;

  const remainingCents = targetCents - savedCents;
  if (remainingCents <= 0) return { status: "reached" };
  if (deadline < today) return { status: "overdue", remainingCents };

  // Arredonda para cima: centavos a menos deixariam a meta incompleta no prazo.
  const split = (periods: number) => Math.ceil(remainingCents / periods);

  // No dia do prazo ainda dá tempo de guardar, então resta ao menos um dia.
  const days = Math.max(1, toDayNumber(deadline) - toDayNumber(today));
  const weeks = Math.ceil(days / 7);
  const shortPeriods = {
    remainingCents,
    days,
    dailyCents: split(days),
    weeks,
    weeklyCents: split(weeks),
  };

  const fullMonths = fullMonthsBetween(today, deadline);
  if (fullMonths < 1) return { status: "last-month", ...shortPeriods };

  // Os dias que sobram contam como mais um mês, assim como nas semanas.
  const months = deadline.slice(8) === today.slice(8) ? fullMonths : fullMonths + 1;
  return { status: "active", ...shortPeriods, months, monthlyCents: split(months) };
}
