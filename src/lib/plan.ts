export type Plan =
  | { status: "reached" }
  | { status: "overdue"; remainingCents: number }
  | { status: "last-month"; remainingCents: number }
  | {
      status: "active";
      remainingCents: number;
      months: number;
      monthlyCents: number;
    };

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

/** Calcula quanto falta guardar por mês para cumprir o prazo da meta. */
export function calculatePlan(input: PlanInput): Plan {
  const { targetCents, savedCents, deadline, today } = input;

  const remainingCents = targetCents - savedCents;
  if (remainingCents <= 0) return { status: "reached" };
  if (deadline < today) return { status: "overdue", remainingCents };

  const fullMonths = fullMonthsBetween(today, deadline);
  if (fullMonths < 1) return { status: "last-month", remainingCents };

  // Os dias que sobram contam como mais um mês, pois ainda dá tempo de guardar.
  const months = deadline.slice(8) === today.slice(8) ? fullMonths : fullMonths + 1;

  // Arredonda para cima: centavos a menos deixariam a meta incompleta no prazo.
  const monthlyCents = Math.ceil(remainingCents / months);
  return { status: "active", remainingCents, months, monthlyCents };
}
