"use client";

import { useId, useState } from "react";
import {
  ChartFrame,
  MARGIN,
  PLOT_BOTTOM,
  scaleY,
  YAxis,
} from "@/components/chart";
import { addMonths, formatDate, formatMonth, isValidDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { axisTicks, dailyTotals, type DayTotals } from "@/lib/progress";
import type { TransactionInput } from "@/lib/transaction-form";

type DepositsChartProps = {
  /** Da mais recente para a mais antiga. */
  transactions: TransactionInput[];
  today: string;
};

function describeDay(day: DayTotals): string {
  const date = formatDate(day.date);
  const withdrawn =
    day.withdrawnCents > 0 ? formatMoney(day.withdrawnCents) : undefined;

  if (day.deposits === 0) {
    return withdrawn
      ? `Em ${date} você não depositou e retirou ${withdrawn}.`
      : `Nenhum depósito em ${date}.`;
  }
  const times = day.deposits > 1 ? `, em ${day.deposits} aportes` : "";
  const deposited = `Em ${date} você depositou ${formatMoney(day.depositedCents)}${times}`;
  return withdrawn ? `${deposited}, e retirou ${withdrawn}.` : `${deposited}.`;
}

export function DepositsChart({ transactions, today }: DepositsChartProps) {
  const inputId = useId();
  const [picked, setPicked] = useState<string>();
  const [hoveredIndex, setHoveredIndex] = useState<number>();

  // Até a pessoa escolher um dia, mostra o do depósito mais recente.
  const selected =
    picked ??
    transactions.find(({ type }) => type === "deposit")?.date ??
    today;
  const month = selected.slice(0, 7);
  const days = dailyTotals(transactions, month);
  const selectedIndex = Number(selected.slice(8)) - 1;
  const totalCents = days.reduce((sum, day) => sum + day.depositedCents, 0);
  const ticks = axisTicks(Math.max(...days.map((day) => day.depositedCents)));
  const max = ticks[ticks.length - 1];

  function goToMonth(amount: number) {
    const target = addMonths(month, amount);
    const firstDeposit = dailyTotals(transactions, target).find(
      (day) => day.deposits > 0,
    );
    setHoveredIndex(undefined);
    setPicked(firstDeposit?.date ?? `${target}-01`);
  }

  const monthButton =
    "btn size-11 rounded-md border border-control text-lg hover:border-brand hover:text-brand disabled:opacity-40";

  return (
    <section aria-labelledby="deposits-title" className="min-w-0">
      <h2 id="deposits-title" className="text-lg font-semibold">
        Depósitos por dia
      </h2>
      <div className="mt-3 flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label="Mês anterior"
          disabled={month <= "2000-01"}
          onClick={() => goToMonth(-1)}
          className={monthButton}
        >
          ‹
        </button>
        <p aria-live="polite" className="text-center text-sm">
          <span className="font-medium">{formatMonth(month)}</span>
          <br />
          <span className="text-muted">Total: {formatMoney(totalCents)}</span>
        </p>
        <button
          type="button"
          aria-label="Próximo mês"
          disabled={month >= today.slice(0, 7)}
          onClick={() => goToMonth(1)}
          className={monthButton}
        >
          ›
        </button>
      </div>
      <div className="mt-4">
        <ChartFrame
          label={`Depósitos em ${formatMonth(month)}. ${
            days
              .filter((day) => day.deposits > 0)
              .map((day) => describeDay(day))
              .join(" ") || "Nenhum depósito no mês."
          }`}
        >
          {(width) => {
            const band = (width - MARGIN.left - MARGIN.right) / days.length;
            const barWidth = Math.min(24, Math.max(3, band - 2));
            // Mais larga que a coluna, para o dia escolhido se destacar.
            const markWidth = Math.max(band, barWidth + 10);
            return (
              <>
                {[selectedIndex, hoveredIndex].map(
                  (index, position) =>
                    index !== undefined && (
                      <rect
                        key={position}
                        x={MARGIN.left + (index + 0.5) * band - markWidth / 2}
                        y={MARGIN.top}
                        width={markWidth}
                        height={PLOT_BOTTOM - MARGIN.top}
                        className={position === 0 ? "fill-line" : "fill-surface"}
                      />
                    ),
                )}
                <YAxis ticks={ticks} min={0} max={max} width={width} />
                {days.map((day, index) => {
                  const center = MARGIN.left + (index + 0.5) * band;
                  const top = scaleY(day.depositedCents, 0, max);
                  const height = PLOT_BOTTOM - top;
                  const radius = Math.min(4, barWidth / 2, height);
                  const left = center - barWidth / 2;
                  const number = index + 1;
                  return (
                    <g key={day.date}>
                      {height > 0 && (
                        <path
                          d={`M${left},${PLOT_BOTTOM}V${top + radius}q0,${-radius} ${radius},${-radius}h${barWidth - 2 * radius}q${radius},0 ${radius},${radius}V${PLOT_BOTTOM}Z`}
                          className="origin-bottom animate-grow-y fill-brand [transform-box:fill-box]"
                        />
                      )}
                      {(number === 1 || number % 5 === 0) && (
                        <text
                          x={center}
                          y={PLOT_BOTTOM + 20}
                          textAnchor="middle"
                          className="fill-muted"
                        >
                          {number}
                        </text>
                      )}
                      <rect
                        x={center - band / 2}
                        y={0}
                        width={band}
                        height={PLOT_BOTTOM + MARGIN.bottom}
                        fill="transparent"
                        className={day.date <= today ? "cursor-pointer" : ""}
                        onPointerEnter={() => setHoveredIndex(index)}
                        onPointerLeave={() => setHoveredIndex(undefined)}
                        onClick={() => {
                          if (day.date <= today) setPicked(day.date);
                        }}
                      />
                    </g>
                  );
                })}
              </>
            );
          }}
        </ChartFrame>
      </div>
      <div className="mt-4 flex flex-wrap items-end gap-x-5 gap-y-3">
        <div>
          <label htmlFor={inputId} className="text-sm font-medium">
            Consultar um dia
          </label>
          <input
            id={inputId}
            type="date"
            min="2000-01-01"
            max={today}
            value={selected}
            onChange={(event) => {
              const { value } = event.target;
              if (isValidDate(value) && value >= "2000-01-01" && value <= today) {
                setPicked(value);
              }
            }}
            className="mt-1 block h-11 rounded-md border border-control bg-white px-3"
          />
        </div>
        <p aria-live="polite" className="min-w-48 flex-1 pb-2">
          {describeDay(days[hoveredIndex ?? selectedIndex])}
        </p>
      </div>
    </section>
  );
}
