import { useId, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";

export interface TabItem {
  key: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: readonly TabItem[];
  selectedKey?: string;
  defaultSelectedKey?: string;
  onChange?: (key: string) => void;
}

export function Tabs({ items, selectedKey, defaultSelectedKey, onChange, dir = "ltr", className, ...props }: TabsProps) {
  const generatedId = useId();
  const firstEnabledKey = items.find((item) => !item.disabled)?.key;
  const [internalKey, setInternalKey] = useState(
    defaultSelectedKey && items.some((item) => item.key === defaultSelectedKey && !item.disabled)
      ? defaultSelectedKey
      : firstEnabledKey,
  );
  const activeKey = selectedKey && items.some((item) => item.key === selectedKey && !item.disabled)
    ? selectedKey
    : internalKey;
  const baseId = `ynds-tabs-${generatedId.replace(/:/gu, "")}`;

  const select = (key: string) => {
    if (selectedKey === undefined) setInternalKey(key);
    onChange?.(key);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const enabled = items.map((item, itemIndex) => ({ item, itemIndex })).filter(({ item }) => !item.disabled);
    const current = enabled.findIndex(({ itemIndex }) => itemIndex === index);
    if (current < 0 || enabled.length === 0) return;
    let next = current;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = enabled.length - 1;
    else if (event.key === "ArrowRight") next = (current + (dir === "rtl" ? -1 : 1) + enabled.length) % enabled.length;
    else if (event.key === "ArrowLeft") next = (current + (dir === "rtl" ? 1 : -1) + enabled.length) % enabled.length;
    else return;
    event.preventDefault();
    const target = enabled[next];
    select(target.item.key);
    document.getElementById(`${baseId}-tab-${target.itemIndex}`)?.focus();
  };

  return (
    <div {...props} dir={dir} className={["ynds-tabs", className].filter(Boolean).join(" ")}>
      <div role="tablist" aria-orientation="horizontal" className="ynds-tabs__list">
        {items.map((item, index) => (
          <button key={item.key} id={`${baseId}-tab-${index}`} type="button" role="tab"
            aria-selected={item.key === activeKey} aria-controls={`${baseId}-panel-${index}`}
            tabIndex={item.key === activeKey ? 0 : -1} disabled={item.disabled}
            onClick={() => select(item.key)} onKeyDown={(event) => handleKeyDown(event, index)}>
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item, index) => (
        <div key={item.key} id={`${baseId}-panel-${index}`} role="tabpanel"
          aria-labelledby={`${baseId}-tab-${index}`} hidden={item.key !== activeKey}
          className="ynds-tabs__panel">
          {item.content}
        </div>
      ))}
    </div>
  );
}
