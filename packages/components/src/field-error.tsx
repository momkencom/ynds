import type { HTMLAttributes } from "react";

export interface FieldErrorProps extends HTMLAttributes<HTMLParagraphElement> {
  children: React.ReactNode;
}

export function FieldError({ className, children, ...props }: FieldErrorProps) {
  return (
    <p {...props} className={["ynds-field-error", className].filter(Boolean).join(" ")} role="alert">
      {children}
    </p>
  );
}
