import { Modal } from "antd";
import { AlertTriangle, Loader2 } from "lucide-react";

export interface DeleteConfirmationDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  itemName?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDeleting?: boolean;
}

export function DeleteConfirmationDialog({
  isOpen,
  onOpenChange,
  onConfirm,
  title = "Delete Confirmation",
  description = "Are you sure you want to delete this record?",
  itemName,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  isDeleting = false,
}: DeleteConfirmationDialogProps) {
  return (
    <Modal
      open={isOpen}
      onCancel={() => {
        if (!isDeleting) onOpenChange(false);
      }}
      footer={null}
      centered
      closable={!isDeleting}
      maskClosable={!isDeleting}
      width={440}
    >
      <div className="flex items-start gap-4 pt-1">
        <div className="w-10 h-10 rounded-full bg-red-50 border border-red-100 flex items-center justify-center shrink-0 text-red-600">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="m-0 text-base font-semibold text-slate-900">{title}</h3>
          <p className="mt-1.5 mb-0 text-sm text-slate-500">
            {description}
            {itemName ? ` "${itemName}"` : ""}
          </p>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-2.5">
        <button
          type="button"
          disabled={isDeleting}
          onClick={() => onOpenChange(false)}
          className="px-4 py-2 text-sm border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          disabled={isDeleting}
          onClick={onConfirm}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium disabled:opacity-50 cursor-pointer"
        >
          {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export default DeleteConfirmationDialog;
