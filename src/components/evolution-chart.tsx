"use client";

import { useState, type PointerEvent } from "react";
import {
  ChartFrame,
  MARGIN,
  PLOT_BOTTOM,
  scaleY,
  YAxis,
} from "@/components/chart";
import { formatDate, fromDayNumber, toDayNumber } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { axisTicks, balanceByDay, balanceOn } from "@/lib/progress";
import type { TransactionInput } from "@/lib/transaction-form";

type EvolutionChartProps = {
  transactions: TransactionInput[];
  targetCents: number;
  today: string;
};

/** Período mínimo exibido, para um único aporte não ocupar o gráfico inteiro. */
const MIN_DAYS = 30;

export function EvolutionChart(props: EvolutionChartProps) {
  const { transactions, targetCents, today } = props;
  const [hovered, setHovered] = useState<{ day: number; x: number }>();

  const points = balanceByDay(transactions);
  const balances = points.map((point) => point.cents);
  const lastDay = toDayNumber(today);
  const firstDay = Math.min(
    lastDay - MIN_DAYS,
    toDayNumber(points[0]?.date ?? today) - 1,
  );

  const ticks = axisTicks(Math.max(targetCents, ...balances));
  const max = ticks[ticks.length - 1];
  // Uma retirada com data anterior aos aportes pode deixar um dia negativo.
  const min = Math.min(0, ...balances);

  const middleDay = Math.round((firstDay + lastDay) / 2);

  return (
    <section aria-labelledby="evolution-title" className="min-w-0">
      <h2 id="evolution-title" className="text-lg font-semibold">
        Evolução do valor guardado
      </h2>
      <div className="mt-4">
        <ChartFrame
          label={`Valor guardado de ${formatDate(fromDayNumber(firstDay))} a ${formatDate(today)}. Hoje: ${formatMoney(balanceOn(points, today))}. Objetivo: ${formatMoney(targetCents)}.`}
          tooltip={
            hovered && {
              x: hovered.x,
              content: (
                <>
                  {formatDate(fromDayNumber(hovered.day))}
                  <br />
                  <strong>
                    {formatMoney(balanceOn(points, fromDayNumber(hovered.day)))}
                  </strong>
                </>
              ),
            }
          }
        >
          {(width) => {
            const plotWidth = width - MARGIN.left - MARGIN.right;
            const x = (day: number) =>
              MARGIN.left +
              ((day - firstDay) / (lastDay - firstDay)) * plotWidth;
            const y = (cents: number) => scaleY(cents, min, max);

            // Em degraus, porque o saldo só muda nos dias com movimentação.
            let line = `M${x(firstDay)},${y(0)}`;
            for (const point of points) {
              line += `H${x(toDayNumber(point.date))}V${y(point.cents)}`;
            }
            line += `H${x(lastDay)}`;

            const handleMove = (event: PointerEvent<SVGRectElement>) => {
              const left =
                event.currentTarget.ownerSVGElement?.getBoundingClientRect()
                  .left ?? 0;
              const ratio = (event.clientX - left - MARGIN.left) / plotWidth;
              const day = Math.round(firstDay + ratio * (lastDay - firstDay));
              const clamped = Math.min(Math.max(day, firstDay), lastDay);
              setHovered({ day: clamped, x: x(clamped) });
            };

            const dot = hovered?.day ?? lastDay;
            return (
              <>
                <YAxis ticks={ticks} min={min} max={max} width={width} />
                <path
                  d={`${line}V${y(0)}H${x(firstDay)}Z`}
                  className="animate-fade fill-brand/10"
                />
                <line
                  x1={MARGIN.left}
                  x2={width - MARGIN.right}
                  y1={y(targetCents)}
                  y2={y(targetCents)}
                  strokeWidth={1.5}
                  strokeDasharray="6 4"
                  className="stroke-muted"
                />
                <text
                  x={MARGIN.left + 6}
                  y={y(targetCents) + 16}
                  className="fill-foreground font-medium"
                >
                  Objetivo
                </text>
                <path
                  d={line}
                  pathLength={1}
                  fill="none"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  className="animate-draw stroke-brand"
                />
                {hovered && (
                  <line
                    x1={hovered.x}
                    x2={hovered.x}
                    y1={MARGIN.top}
                    y2={PLOT_BOTTOM}
                    className="stroke-control"
                  />
                )}
                <circle
                  cx={x(dot)}
                  cy={y(balanceOn(points, fromDayNumber(dot)))}
                  r={5}
                  strokeWidth={2}
                  className="fill-brand stroke-white"
                />
                {(
                  [
                    [firstDay, "start"],
                    [middleDay, "middle"],
                    [lastDay, "end"],
                  ] as const
                ).map(([day, anchor]) => (
                  <text
                    key={anchor}
                    x={x(day)}
                    y={PLOT_BOTTOM + 20}
                    textAnchor={anchor}
                    className="fill-muted"
                  >
                    {formatDate(fromDayNumber(day))}
                  </text>
                ))}
                <rect
                  x={MARGIN.left}
                  y={0}
                  width={plotWidth}
                  height={PLOT_BOTTOM}
                  fill="transparent"
                  className="touch-pan-y"
                  onPointerMove={handleMove}
                  onPointerDown={handleMove}
                  onPointerLeave={() => setHovered(undefined)}
                />
              </>
            );
          }}
        </ChartFrame>
      </div>
    </section>
  );
}
