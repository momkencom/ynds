import type { HTMLAttributes, ReactNode } from "react";

export type AlertVariant = "info" | "success" | "warning" | "danger";

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  role?: "status" | "alert";
  children: ReactNode;
}

export function Alert({ variant = "info", role = "status", className, children, ...props }: AlertProps) {
  return (
    <div {...props} role={role} className={["ynds-alert", `ynds-alert--${variant}`, className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
}
