import { useId, type InputHTMLAttributes } from "react";

export interface ComboboxOption {
  value: string;
  label?: string;
}

export interface ComboboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "list"> {
  options: readonly (string | ComboboxOption)[];
  invalid?: boolean;
}

export function Combobox({ className, options, invalid = false, "aria-invalid": ariaInvalid, ...props }: ComboboxProps) {
  const generatedId = useId();
  const listId = `ynds-combobox-${generatedId.replace(/:/gu, "")}`;

  return (
    <>
      <input
        {...props}
        list={listId}
        className={["ynds-combobox", invalid && "ynds-combobox--invalid", className].filter(Boolean).join(" ")}
        aria-invalid={invalid || ariaInvalid || undefined}
      />
      <datalist id={listId}>
        {options.map((option) => {
          const item = typeof option === "string" ? { value: option, label: option } : option;
          return <option key={item.value} value={item.value} label={item.label} />;
        })}
      </datalist>
    </>
  );
}
