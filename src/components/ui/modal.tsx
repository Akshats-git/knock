"use client";

import { useEffect, useRef } from "react";
import { clsx } from "clsx";

export function Modal({ label, onClose, children, className }: {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const previous = document.documentElement.style.overflow;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.documentElement.style.overflow = previous;
    };
  }, []);
  return (
    <dialog ref={ref} aria-label={label}
      className={clsx("fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-ink backdrop:bg-ink/30 backdrop:backdrop-blur-[2px] open:flex", className)}
      onCancel={e => { e.preventDefault(); onClose(); }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      {children}
    </dialog>
  );
}
