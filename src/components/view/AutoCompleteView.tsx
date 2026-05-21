import React from "react";
import { AutoComplete } from "antd";

type OPTIONS = {
  value: string;
};

type PROPS = {
  options: OPTIONS[];
  placeHolder?: string;
  onChange?: (param: string) => void;
};
const AutoCompleteView: React.FC<PROPS> = ({
  placeHolder,
  options,
  onChange,
}) => (
  <AutoComplete
    style={{ width: "auto" }}
    options={options?.filter(
      (item, index, arr) =>
        index === arr.findIndex((obj) => obj?.value === item?.value),
    )}
    placeholder={placeHolder}
    showSearch={{
      filterOption: (inputValue, option) =>
        option!.value.toUpperCase().includes(inputValue.toUpperCase()),
    }}
    onChange={(value) => onChange && onChange(value)}
  />
);

export default AutoCompleteView;
