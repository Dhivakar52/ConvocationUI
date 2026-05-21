import React from "react";
import SecretComponent from "../view/SecretComponent";

type InputFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  placeholder?: string;
  value?: string;
  onChange?: (
    value: React.ChangeEvent<HTMLInputElement, HTMLInputElement>,
  ) => void;
  containerStyle?: string;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  iconVisible?: boolean;
  iconStyle?: string;
  showPassword?: boolean;
  isPasswordVisible?: boolean;
  onPasswordShow?: () => void;
};

const InputField: React.FC<InputFieldProps> = ({
  containerStyle,
  iconVisible = false,
  icon,
  iconPosition = "left",
  iconStyle,
  isPasswordVisible = false,
  showPassword = true,
  onPasswordShow,
  ...props
}) => {
  return (
    <div
      className={`${containerStyle} flex items-center justify-between relative`}
    >
      <input {...props} type={showPassword ? "password" : props.type} />{" "}
      {iconVisible && (
        <span
          className={`absolute ${iconStyle} ${iconPosition === "left" ? "left-4" : "right-4"}`}
        >
          {icon}
        </span>
      )}
      {isPasswordVisible && (
        <span
          className="absolute right-2 cursor-pointer"
          onClick={onPasswordShow}
        >
          <SecretComponent isShow={showPassword} />
        </span>
      )}
    </div>
  );
};

export default InputField;
