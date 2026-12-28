import type { FieldsetHTMLAttributes, ReactNode } from "react";

export interface RadioGroupProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "children"> {
  legend: ReactNode;
  children: ReactNode;
}

export function RadioGroup({ legend, children, className, ...props }: RadioGroupProps) {
  return (
    <fieldset {...props} className={["ynds-radio-group", className].filter(Boolean).join(" ")}>
      <legend className="ynds-radio-group__legend">{legend}</legend>
      {children}
    </fieldset>
  );
}
