import { forwardRef, type InputHTMLAttributes } from "react";

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  invalid?: boolean;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { className, checked, invalid = false, role = "switch", "aria-invalid": ariaInvalid, ...props },
  ref,
) {
  return (
    <input
      {...props}
      ref={ref}
      type="checkbox"
      role={role}
      checked={checked}
      className={["ynds-switch", invalid && "ynds-switch--invalid", className].filter(Boolean).join(" ")}
      aria-invalid={invalid || ariaInvalid || undefined}
    />
  );
});
