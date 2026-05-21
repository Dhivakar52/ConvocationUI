import { DownOutlined } from "@ant-design/icons";
import { Dropdown, type MenuProps } from "antd";
import React from "react";
type DropDownProps = {
  items: MenuProps["items"];
  onClick?: MenuProps["onClick"];
  value?: string;
  containerStyle?: string;
  textStyle?: string;
  placeholder?: string;
  disabled?: boolean;
};

const DropdownField: React.FC<DropDownProps> = ({
  items,
  onClick,
  value,
  containerStyle,
  textStyle,
  placeholder,
  disabled,
}) => {
  return (
    <Dropdown
      disabled={disabled}
      menu={{ items: items, onClick: onClick }}
      trigger={["click"]}
    >
      <div className={containerStyle}>
        <span className={textStyle}>{value || placeholder}</span>
        <DownOutlined className="text-gray-400 text-xs" />
      </div>
    </Dropdown>
  );
};

export default DropdownField;
