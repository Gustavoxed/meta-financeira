import { AnimatedMoney } from "@/components/animated-money";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { Plan } from "@/lib/plan";
import { formatPercent, progressPercent } from "@/lib/progress";

type GoalSummary = {
  targetCents: number;
  savedCents: number;
  deadline: string;
};

type PlanHighlightProps = { plan: Plan; goal: GoalSummary };

export function PlanHighlight({ plan, goal }: PlanHighlightProps) {
  const { label, value, detail } = describePlan(plan, goal);
  return (
    <section
      aria-label="Seu plano"
      className="grid gap-8 rounded-lg bg-brand p-6 text-white sm:p-8 md:grid-cols-[3fr_2fr] md:items-end"
    >
      <div>
        <p className="text-on-brand">{label}</p>
        <p className="mt-1 font-display text-4xl font-bold tracking-tight tabular-nums wrap-anywhere sm:text-5xl">
          {typeof value === "number" ? <AnimatedMoney cents={value} /> : value}
        </p>
        <p className="mt-3 max-w-xl text-on-brand">{detail}</p>
      </div>
      <Progress goal={goal} />
    </section>
  );
}

function Progress({ goal }: { goal: GoalSummary }) {
  const percent = progressPercent(goal.savedCents, goal.targetCents);
  const text = formatPercent(goal.savedCents, goal.targetCents);
  return (
    <div>
      <p className="text-on-brand">Você já alcançou</p>
      <p className="mt-1 font-display text-3xl font-bold tracking-tight tabular-nums">
        {text}
      </p>
      <div
        role="progressbar"
        aria-label="Progresso da meta"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${text}: ${formatMoney(goal.savedCents)} de ${formatMoney(goal.targetCents)}`}
        className="mt-3 h-3 overflow-hidden rounded-full bg-black/30"
      >
        <div
          className="h-full origin-left animate-grow-x rounded-full bg-accent transition-[width] duration-600 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function describePlan(plan: Plan, goal: GoalSummary) {
  const deadline = formatDate(goal.deadline);
  switch (plan.status) {
    case "reached":
      return {
        label: "Parabéns",
        value: "Meta atingida",
        detail: `Você guardou ${formatMoney(goal.savedCents)} e alcançou seu objetivo.`,
      };
    case "overdue":
      return {
        label: "O prazo terminou e ainda faltam",
        value: plan.remainingCents,
        detail: `A data limite era ${deadline}. Você pode continuar guardando no seu ritmo.`,
      };
    case "last-month":
      return {
        label: "Falta menos de um mês. Guarde",
        value: plan.remainingCents,
        detail: `É o que falta para alcançar sua meta até ${deadline}.`,
      };
    case "active":
      return {
        label: "Guarde por mês",
        value: plan.monthlyCents,
        detail: `${plan.months === 1 ? "Durante 1 mês" : `Durante ${plan.months} meses`}, para alcançar sua meta até ${deadline}.`,
      };
  }
}
