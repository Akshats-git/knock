"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** The round postmark that lands on a letter after a test send. */
export function Postmark({ label, date, replay, size = 118, className }: { label: string; date: string; replay: string; size?: number; className?: string }) {
  const reduce = useReducedMotion();
  const d = new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const isPreview = label === "Preview";
  const uid = replay.replace(/[^a-zA-Z0-9]/g, "");
  return (
    <motion.div
      key={replay}
      aria-label={`${label}, ${d}`}
      role="img"
      className={className ?? "pointer-events-none absolute top-2 right-3 z-10 text-postmark sm:top-3 sm:right-6"}
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.7, rotate: -4 }}
      animate={reduce ? { opacity: 0.9 } : { opacity: 0.9, scale: 1, rotate: -14 }}
      transition={reduce ? { duration: 0.2 } : { type: "spring", stiffness: 520, damping: 22, mass: 0.9 }}
    >
      <svg width={size} height={size} viewBox="0 0 140 140" className="mix-blend-multiply dark:mix-blend-screen">
        <defs>
          <path id={`pm-top-${uid}`} d="M 24 70 A 46 46 0 0 1 116 70" />
          <path id={`pm-bottom-${uid}`} d="M 18 70 A 52 52 0 0 0 122 70" />
        </defs>
        <circle cx="70" cy="70" r="64" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle cx="70" cy="70" r="58" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" />
        <text fontSize="13" fontWeight="700" fill="currentColor" letterSpacing="0.6">
          <textPath href={`#pm-top-${uid}`} startOffset="50%" textAnchor="middle">{isPreview ? "Preview, not sent" : label}</textPath>
        </text>
        <text fontSize="10" fill="currentColor" letterSpacing="0.8" dominantBaseline="hanging">
          <textPath href={`#pm-bottom-${uid}`} startOffset="50%" textAnchor="middle">Knock test mode</textPath>
        </text>
        <line x1="22" y1="58" x2="118" y2="58" stroke="currentColor" strokeWidth="1.2" />
        <line x1="22" y1="84" x2="118" y2="84" stroke="currentColor" strokeWidth="1.2" />
        <text x="70" y="76" fontSize="14" fontWeight="700" textAnchor="middle" fill="currentColor">{d}</text>
      </svg>
    </motion.div>
  );
}
