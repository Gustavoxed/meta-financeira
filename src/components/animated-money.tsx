"use client";

import { useEffect, useRef, useState } from "react";
import { formatMoney } from "@/lib/money";

const DURATION = 600;

/** Valor em reais que conta do número anterior até o novo quando muda. */
export function AnimatedMoney({ cents }: { cents: number }) {
  const [shown, setShown] = useState(cents);
  const current = useRef(cents);

  useEffect(() => {
    const from = current.current;
    if (from === cents) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const elapsed = Math.max(0, now - start) / DURATION;
      const progress = reduced ? 1 : Math.min(1, elapsed);
      const eased = 1 - (1 - progress) ** 3;
      current.current = Math.round(from + (cents - from) * eased);
      setShown(current.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [cents]);

  return formatMoney(shown);
}
