"use client";

import { useEffect } from "react";

/** Raio inicial, em pixels, do círculo desenhado por ".btn::after". */
const RADIUS = 20;

/** Onda que parte do ponto tocado em qualquer elemento com a classe "btn". */
export function ClickEffect() {
  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLElement>(".btn");
      if (!button || button.matches(":disabled")) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const box = button.getBoundingClientRect();
      button.style.setProperty("--x", `${event.clientX - box.left}px`);
      button.style.setProperty("--y", `${event.clientY - box.top}px`);
      const scale = Math.hypot(box.width, box.height) / RADIUS;
      button.animate(
        [
          { transform: "scale(0)", opacity: 0.4 },
          { transform: `scale(${scale})`, opacity: 0 },
        ],
        { duration: 550, easing: "ease-out", pseudoElement: "::after" },
      );
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);
  return null;
}
