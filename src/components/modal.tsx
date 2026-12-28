"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

type ModalProps = {
  trigger: ReactNode;
  triggerLabel?: string;
  triggerVariant?: "default" | "outline" | "ghost";
  title: string;
  children: (close: () => void) => ReactNode;
};

export function Modal({
  trigger,
  triggerLabel,
  triggerVariant = "default",
  title,
  children,
}: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const titleId = useId();
  const close = () => setIsOpen(false);

  useEffect(() => {
    const element = dialog.current;
    if (!element || element.open === isOpen) return;
    if (isOpen) element.showModal();
    else element.close();
  }, [isOpen]);

  return (
    <>
      <Button variant={triggerVariant} aria-label={triggerLabel} onClick={() => setIsOpen(true)}>
        {trigger}
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => setIsOpen(false)}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl border bg-card p-6 text-foreground shadow-xl backdrop:bg-ink/50"
      >
        {isOpen && (
          <div className="flex flex-col gap-5">
            <h2 id={titleId} className="text-xl font-semibold">
              {title}
            </h2>
            {children(close)}
          </div>
        )}
      </dialog>
    </>
  );
}
