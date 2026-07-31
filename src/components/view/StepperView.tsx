import React from "react";
import { COLOR } from "../../utils/colors";
import { NavLink } from "react-router-dom";

interface StepperViewProps {
  tags?: { tag: string; path: string }[];
  className?: string;
  tagStyle?: string;
  icon?: (color: string | undefined) => React.ReactNode;
  selectedTag?: number;
  onChange?: (tag: number) => void;
  onLogout?: () => void;
}

const StepperView: React.FC<StepperViewProps> = ({
  tags,
  className,
  tagStyle,
  icon,
  onLogout,
}) => {
  return (
    <div className={className}>
      {tags &&
        tags.length > 0 &&
        tags.map((tagItem, i) => (
          <NavLink
            to={""}
            end
            style={{ display: "none" }}
            className={({ isActive }) => {
              const baseClasses = `flex justify-center items-center gap-4 cursor-pointer text-gray-400 ${tagStyle || ""}`;
              const baseClassesActive = `flex justify-center items-center gap-4 cursor-pointer ${tagStyle || ""}`;
              if (isActive) {
                return `${baseClassesActive} text-black`; // Active: use red, add tagStyle
              }

              return baseClasses; // Inactive: base + tagStyle
            }}
            key={i}
          >
            {({ isActive }) => (
              <>
                <span>{tagItem.tag}</span>
                {icon && (
                  <span>{icon(isActive ? COLOR.black : COLOR.textGray)}</span>
                )}
              </>
            )}
          </NavLink>
        ))}

      <h6
        className="ml-auto  text-gray-400 cursor-pointer text-md hover:text-gray-700"
        onClick={onLogout}
      >
        {"SignOut"}
      </h6>
    </div>
  );
};

export default StepperView;
