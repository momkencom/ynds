import { useId, type ReactNode } from "react";

export interface DrawerProps {
  open: boolean;
  title: ReactNode;
  children: ReactNode;
  onClose: () => void;
  side?: "start" | "end";
  closeLabel?: string;
}

export function Drawer({ open, title, children, onClose, side = "end", closeLabel = "Close panel" }: DrawerProps) {
  const titleId = useId();
  if (!open) return null;

  return (
    <div className="ynds-drawer-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <aside role="dialog" aria-modal="true" aria-labelledby={titleId}
        className={["ynds-drawer", `ynds-drawer--${side}`].join(" ")}>
        <header className="ynds-drawer__header">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="ynds-drawer__close" aria-label={closeLabel} onClick={onClose}>×</button>
        </header>
        <div className="ynds-drawer__content">{children}</div>
      </aside>
    </div>
  );
}
