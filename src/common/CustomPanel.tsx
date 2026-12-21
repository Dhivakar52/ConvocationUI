import type { ReactNode } from "react";
import { Button, Drawer } from "antd";
import { Loader2, X } from "lucide-react";
import { COLOR } from "../utils/colors";

export interface CustomPanelProps {
  isOpen: boolean;
  title: string;
  headerTitle?: ReactNode;
  onClose: () => void;
  onCancel?: () => void;
  onSave?: () => void;
  children: ReactNode;
  saveLabel?: string;
  cancelLabel?: string;
  width?: string | number;
  isLoading?: boolean;
  showFooter?: boolean;
  footer?: ReactNode;
  footerExtra?: ReactNode;
  headerExtra?: ReactNode;
  className?: string;
  headerClassName?: string;
  titleClassName?: string;
  disableEscapeClose?: boolean;
}

export const CustomPanel = ({
  isOpen,
  title,
  headerTitle,
  onClose,
  onCancel,
  onSave,
  children,
  saveLabel = "Save",
  cancelLabel = "Cancel",
  width = 480,
  isLoading = false,
  showFooter = true,
  footer,
  footerExtra,
  headerExtra,
  className = "",
  headerClassName = "",
  titleClassName = "",
  disableEscapeClose = false,
}: CustomPanelProps) => {
  const numericWidth =
    typeof width === "number"
      ? width
      : Number.parseInt(width, 10) || 480;

  const renderedFooter =
    showFooter && (footer || onSave || cancelLabel)
      ? footer ?? (
          <div className="flex items-center justify-between gap-3 w-full">
            <div>{footerExtra}</div>
            <div className="flex items-center gap-2">
              {cancelLabel && (
                <Button onClick={onCancel ?? onClose}>{cancelLabel}</Button>
              )}
              {onSave && (
                <Button
                  type="primary"
                  onClick={onSave}
                  disabled={isLoading}
                  style={{ backgroundColor: COLOR.darkBlue, borderColor: COLOR.darkBlue }}
                  className="inline-flex items-center gap-1.5 font-medium"
                >
                  {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {saveLabel}
                </Button>
              )}
            </div>
          </div>
        )
      : undefined;

  return (
    <Drawer
      open={isOpen}
      onClose={onClose}
      placement="right"
      size={numericWidth}
      closable={false}
      keyboard={!disableEscapeClose}
      className={className}
      styles={{
        wrapper: { maxWidth: "100vw" },
        header: {
          padding: "16px 20px",
          backgroundColor: "#f8fafc",
          borderBottom: "1px solid #e2e8f0",
        },
        body: { padding: "20px", color: "#334155" },
        footer: renderedFooter
          ? {
              padding: "12px 20px",
              backgroundColor: "#f8fafc",
              borderTop: "1px solid #e2e8f0",
            }
          : undefined,
      }}
      title={
        <div className={`flex items-center justify-between gap-3 w-full ${headerClassName}`.trim()}>
          {headerTitle ? (
            <div className="min-w-0 flex-1">{headerTitle}</div>
          ) : (
            <h3 className={`m-0 text-base font-semibold text-slate-900 ${titleClassName}`.trim()}>
              {title}
            </h3>
          )}
          <div className="flex items-center gap-2 shrink-0">
            {headerExtra}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 transition-colors cursor-pointer"
              aria-label="Close panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      }
      footer={renderedFooter}
    >
      {children}
    </Drawer>
  );
};

export default CustomPanel;
