"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

/** The browser's own modal dialog, always in night colours. Escape closes it. */
export function EggDialog({
  onClose,
  className,
  ...props
}: Omit<React.ComponentProps<"dialog">, "onClose"> & { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      data-theme="dark"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={cn(
        "fixed max-h-[calc(100dvh-2.5rem)] overflow-y-auto rounded-control bg-surface p-6 text-ink backdrop:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}
