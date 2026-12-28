import { useEffect, type HTMLAttributes, type ReactNode } from "react";

export interface ToastProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  duration?: number;
  onDismiss?: () => void;
  assertive?: boolean;
}

export function Toast({ children, duration, onDismiss, assertive = false, className, ...props }: ToastProps) {
  useEffect(() => {
    if (!duration || duration <= 0 || !onDismiss) return;
    const timer = window.setTimeout(onDismiss, duration);
    return () => window.clearTimeout(timer);
  }, [duration, onDismiss]);

  return (
    <div {...props} role={assertive ? "alert" : "status"} aria-live={assertive ? "assertive" : "polite"}
      className={["ynds-toast", className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
}
