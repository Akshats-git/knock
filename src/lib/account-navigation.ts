"use client";

export const ACCOUNT_CHANGE_KEY = "knock:account-change";

export function finishAccountChange(href: string) {
  try { localStorage.setItem(ACCOUNT_CHANGE_KEY, crypto.randomUUID()); } catch {}
  window.location.replace(href);
}
