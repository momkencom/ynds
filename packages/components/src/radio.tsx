import { forwardRef, type InputHTMLAttributes } from "react";

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  invalid?: boolean;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { className, invalid = false, "aria-invalid": ariaInvalid, ...props },
  ref,
) {
  return (
    <input
      {...props}
      ref={ref}
      type="radio"
      className={["ynds-radio", invalid && "ynds-radio--invalid", className].filter(Boolean).join(" ")}
      aria-invalid={invalid || ariaInvalid || undefined}
    />
  );
});
