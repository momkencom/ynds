import { forwardRef, type InputHTMLAttributes } from "react";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  invalid?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { className, invalid = false, "aria-invalid": ariaInvalid, ...props },
  ref,
) {
  return (
    <input
      {...props}
      ref={ref}
      type="checkbox"
      className={["ynds-checkbox", invalid && "ynds-checkbox--invalid", className].filter(Boolean).join(" ")}
      aria-invalid={invalid || ariaInvalid || undefined}
    />
  );
});
