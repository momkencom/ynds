import { forwardRef, type InputHTMLAttributes } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, invalid = false, type = "text", "aria-invalid": ariaInvalid, ...props },
  ref,
) {
  return (
    <input
      {...props}
      ref={ref}
      type={type}
      className={["ynds-input", invalid && "ynds-input--invalid", className].filter(Boolean).join(" ")}
      aria-invalid={invalid || ariaInvalid || undefined}
    />
  );
});
