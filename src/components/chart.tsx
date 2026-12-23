"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { formatMoneyShort } from "@/lib/money";

export const CHART_HEIGHT = 220;
export const MARGIN = { top: 12, right: 8, bottom: 28, left: 76 };
export const PLOT_BOTTOM = CHART_HEIGHT - MARGIN.bottom;

/** Converte um valor na posição vertical dentro do gráfico. */
export function scaleY(value: number, min: number, max: number): number {
  const height = PLOT_BOTTOM - MARGIN.top;
  return PLOT_BOTTOM - ((value - min) / (max - min)) * height;
}

type ChartFrameProps = {
  /** Resumo dos dados para leitores de tela. */
  label: string;
  children: (width: number) => ReactNode;
  tooltip?: { x: number; content: ReactNode };
};

/** Área do gráfico, que acompanha a largura da tela sem distorcer o texto. */
export function ChartFrame({ label, children, tooltip }: ChartFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry.contentRect.width)),
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.3 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-seen={seen}
      className="relative"
      style={{ height: CHART_HEIGHT }}
    >
      {width > 0 && (
        <svg
          role="img"
          aria-label={label}
          width={width}
          height={CHART_HEIGHT}
          className="block text-xs"
        >
          {children(width)}
        </svg>
      )}
      {tooltip && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-md bg-foreground px-3 py-2 text-center text-xs whitespace-nowrap text-white"
          style={{ left: Math.min(Math.max(tooltip.x, 72), width - 72) }}
        >
          {tooltip.content}
        </div>
      )}
    </div>
  );
}

type YAxisProps = { ticks: number[]; min: number; max: number; width: number };

export function YAxis({ ticks, min, max, width }: YAxisProps) {
  return ticks.map((tick) => {
    const y = scaleY(tick, min, max);
    return (
      <g key={tick}>
        <line
          x1={MARGIN.left}
          x2={width - MARGIN.right}
          y1={y}
          y2={y}
          className={tick === 0 ? "stroke-control" : "stroke-line"}
        />
        <text
          x={MARGIN.left - 8}
          y={y}
          dy="0.32em"
          textAnchor="end"
          className="fill-muted"
        >
          {formatMoneyShort(tick)}
        </text>
      </g>
    );
  });
}
