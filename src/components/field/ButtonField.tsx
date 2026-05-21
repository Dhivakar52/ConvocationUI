import React from "react";
import CircleLoader from "../Loader/CircleLoader";

type ButtonFieldProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  title?: string;
  containerStyle?: string;
  icon?: React.ReactNode;
  iconPosition?: "right" | "left";
  isIconVisible?: boolean;
  iconLeftPosition?: string;
  iconRightPosition?: string;
  isLoader?: boolean;
};

const ButtonField: React.FC<ButtonFieldProps> = ({
  containerStyle,
  title,
  icon,
  iconPosition = "left",
  isIconVisible = false,
  iconLeftPosition = "left-4",
  iconRightPosition = "right-4",
  isLoader = false,
  ...props
}) => {
  return (
    <div className={`${containerStyle} relative flex items-center`}>
      <button {...props}>{title}</button>
      {isIconVisible && (
        <span
          className={` absolute ${iconPosition === "left" ? iconLeftPosition : iconRightPosition}`}
        >
          {icon}
        </span>
      )}
      {isLoader && (
        <CircleLoader
          size="sm"
          className="absolute right-4 self-center"
          color="white"
        />
      )}
    </div>
  );
};

export default ButtonField;
