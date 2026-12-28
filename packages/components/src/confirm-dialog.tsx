import type { ReactNode } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";

export interface ConfirmDialogProps {
  open: boolean;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}

export function ConfirmDialog({
  open, title, description, confirmLabel = "Confirm", cancelLabel = "Cancel",
  onConfirm, onCancel, danger = false,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} aria-labelledby="ynds-confirm-title" aria-describedby={description ? "ynds-confirm-description" : undefined} onClose={onCancel} onCancel={onCancel}>
      <div className="ynds-confirm-dialog">
        <h2 id="ynds-confirm-title">{title}</h2>
        {description ? <p id="ynds-confirm-description">{description}</p> : null}
        <div className="ynds-confirm-dialog__actions">
          <Button variant="outline" onClick={onCancel}>{cancelLabel}</Button>
          <Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </Dialog>
  );
}
