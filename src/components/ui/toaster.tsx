"use client";

import * as React from "react";
import { Toaster as SonnerToaster, toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Sparkles,
  XCircle,
} from "lucide-react";

export type ToasterProps = React.ComponentProps<typeof SonnerToaster>;

/**
 * Glassmorphic toast host per DESIGN.md §8:
 * bottom-right on desktop (Sonner adapts cleanly on narrow mobile screens),
 * 4s auto-dismiss, icon per tone.
 */
export function Toaster({ ...props }: ToasterProps) {
  return (
    <SonnerToaster
      theme="dark"
      position="bottom-right"
      duration={4000}
      closeButton
      icons={{
        success: (
          <CheckCircle2 className="size-5 text-success" aria-hidden="true" />
        ),
        info: <Info className="size-5 text-cyan-400" aria-hidden="true" />,
        warning: (
          <AlertTriangle className="size-5 text-warning" aria-hidden="true" />
        ),
        error: <XCircle className="size-5 text-danger" aria-hidden="true" />,
        loading: (
          <Sparkles className="size-5 text-gold-500" aria-hidden="true" />
        ),
      }}
      toastOptions={{
        unstyled: false,
        classNames: {
          toast:
            "!rounded-2xl !border !border-white/12 !bg-space-800/90 !text-ink-50 !shadow-glow-sm !backdrop-blur-xl !px-4 !py-3.5",
          title: "!font-heading !text-sm !font-semibold !text-ink-50",
          description: "!text-sm !text-ink-300",
          actionButton:
            "!rounded-lg !bg-gold-500 !text-space-950 !font-semibold hover:!bg-gold-400",
          cancelButton: "!rounded-lg !bg-space-700 !text-ink-300",
          closeButton:
            "!border-white/10 !bg-space-900 !text-ink-300 hover:!text-ink-50",
        },
      }}
      {...props}
    />
  );
}

export { toast };
