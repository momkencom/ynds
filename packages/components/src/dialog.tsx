import { forwardRef, useEffect, useImperativeHandle, useRef, type DialogHTMLAttributes } from "react";

export interface DialogProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, "open" | "onClose" | "onCancel"> {
  open: boolean;
  onClose?: () => void;
  onCancel?: () => void;
}

export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(
  { open, onClose, onCancel, className, children, ...props },
  forwardedRef,
) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useImperativeHandle(forwardedRef, () => dialogRef.current as HTMLDialogElement);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      {...props}
      ref={dialogRef}
      className={["ynds-dialog", className].filter(Boolean).join(" ")}
      onCancel={(event) => { event.preventDefault(); onCancel?.(); }}
      onClose={onClose}
    >
      {children}
    </dialog>
  );
});
