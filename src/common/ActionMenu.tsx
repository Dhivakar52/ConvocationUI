import { useState, type ReactNode } from "react";
import { Dropdown, type MenuProps } from "antd";
import { Check, Menu, Pencil, SquareChartGantt, Trash2, XCircle } from "lucide-react";

export interface ActionMenuItem<T> {
  label: string;
  icon?: ReactNode;
  onClick: (item: T) => void;
  variant?: "default" | "danger" | "success";
  disabled?: boolean;
}

export interface ActionMenuProps<T> {
  item: T;
  actions?: ActionMenuItem<T>[];
  onView?: (item: T) => void;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  onApprove?: (item: T) => void;
  onReject?: (item: T) => void;
  triggerIcon?: ReactNode;
  align?: "center" | "end" | "start";
  side?: "bottom" | "top" | "left" | "right";
  className?: string;
}

export function ActionMenu<T>({
  item,
  actions,
  onView,
  onEdit,
  onDelete,
  onApprove,
  onReject,
  triggerIcon,
  align = "end",
  side = "bottom",
  className = "",
}: ActionMenuProps<T>) {
  const [open, setOpen] = useState(false);

  const allActions: ActionMenuItem<T>[] = [
    ...(actions || []),
    ...(onView
      ? [
          {
            label: "View",
            icon: <SquareChartGantt className="w-4 h-4 text-[#00458f]" />,
            onClick: onView,
          },
        ]
      : []),
    ...(onEdit
      ? [
          {
            label: "Edit",
            icon: <Pencil className="w-4 h-4 text-slate-600" />,
            onClick: onEdit,
          },
        ]
      : []),
    ...(onApprove
      ? [
          {
            label: "Approve",
            icon: <Check className="w-4 h-4 text-emerald-600" />,
            onClick: onApprove,
            variant: "success" as const,
          },
        ]
      : []),
    ...(onReject
      ? [
          {
            label: "Reject",
            icon: <XCircle className="w-4 h-4 text-rose-600" />,
            onClick: onReject,
            variant: "danger" as const,
          },
        ]
      : []),
    ...(onDelete
      ? [
          {
            label: "Delete",
            icon: <Trash2 className="w-4 h-4 text-rose-600" />,
            onClick: onDelete,
            variant: "danger" as const,
          },
        ]
      : []),
  ];

  if (allActions.length === 0) return null;

  const placementMap: Record<
    string,
    "bottomRight" | "bottomLeft" | "bottom" | "topRight" | "topLeft" | "top"
  > = {
    "bottom-end": "bottomRight",
    "bottom-start": "bottomLeft",
    "bottom-center": "bottom",
    "top-end": "topRight",
    "top-start": "topLeft",
    "top-center": "top",
    "left-end": "topLeft",
    "left-start": "bottomLeft",
    "left-center": "bottomLeft",
    "right-end": "topRight",
    "right-start": "bottomRight",
    "right-center": "bottomRight",
  };

  const menuItems: MenuProps["items"] = allActions.map((action, idx) => ({
    key: String(idx),
    disabled: action.disabled,
    danger: action.variant === "danger",
    label: (
      <span
        className={`flex items-center gap-2 text-xs font-medium py-0.5 ${
          action.variant === "success" ? "text-emerald-700" : ""
        }`.trim()}
      >
        {action.icon && <span className="shrink-0 flex items-center">{action.icon}</span>}
        <span className="whitespace-nowrap">{action.label}</span>
      </span>
    ),
    onClick: (info) => {
      info.domEvent.stopPropagation();
      action.onClick(item);
      setOpen(false);
    },
  }));

  return (
    <Dropdown
      open={open}
      onOpenChange={setOpen}
      trigger={["click"]}
      placement={placementMap[`${side}-${align}`] ?? "bottomRight"}
      menu={{ items: menuItems }}
    >
      <button
        type="button"
        onClick={(e) => e.stopPropagation()}
        className={`w-8 h-8 rounded-lg hover:bg-slate-100 active:bg-slate-200 text-slate-600 transition-colors cursor-pointer inline-flex items-center justify-center border border-transparent hover:border-slate-200 ${className}`.trim()}
        title="Actions"
        aria-label="Actions"
      >
        {triggerIcon || <Menu className="w-4 h-4 text-slate-600 shrink-0" strokeWidth={2} />}
      </button>
    </Dropdown>
  );
}

export default ActionMenu;
