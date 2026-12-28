import { forwardRef, type SelectHTMLAttributes } from "react";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, invalid = false, "aria-invalid": ariaInvalid, ...props },
  ref,
) {
  return (
    <select
      {...props}
      ref={ref}
      className={["ynds-select", invalid && "ynds-select--invalid", className].filter(Boolean).join(" ")}
      aria-invalid={invalid || ariaInvalid || undefined}
    />
  );
});
