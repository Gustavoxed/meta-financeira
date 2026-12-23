"use client";

import { useEffect } from "react";
import { registerVisit } from "@/lib/visits";

export function VisitTracker() {
  useEffect(() => {
    void registerVisit(window.location.search);
  }, []);
  return null;
}
