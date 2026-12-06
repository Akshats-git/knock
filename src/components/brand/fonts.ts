import { Archivo, Caveat, Yellowtail } from "next/font/google";

/** Brand faces used across the site: a wide heavy grotesk for headlines, a hand for margin notes, a brush script for the footer mark. */
export const wide = Archivo({ variable: "--font-wide", subsets: ["latin"], axes: ["wdth"], display: "swap" });
export const hand = Caveat({ variable: "--font-hand", subsets: ["latin"], display: "swap" });
export const script = Yellowtail({ variable: "--font-script", subsets: ["latin"], weight: "400", display: "swap" });

export const landingFonts = `${wide.variable} ${hand.variable} ${script.variable}`;
