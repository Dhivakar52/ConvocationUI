/* eslint-disable @typescript-eslint/no-unused-expressions */
import React from "react";
import { Popover } from "antd";
import { Filter } from "lucide-react";

const PopoverField: React.FC<{
  popOverOpen: boolean | undefined;
  setPopoverOpen: React.Dispatch<React.SetStateAction<boolean>> | undefined;
  content: React.ReactNode;
}> = ({ popOverOpen, setPopoverOpen, content }) => {
  const handleOpenChange = (newOpen: boolean) => {
    setPopoverOpen && setPopoverOpen(newOpen);
  };

  return (
    <Popover
      content={
        <span
          onClick={() => {
            setPopoverOpen && setPopoverOpen(false);
          }}
        >
          {content}
        </span>
      }
      title="Filter"
      trigger="click"
      placement="bottomLeft"
      open={popOverOpen}
      onOpenChange={handleOpenChange}
      styles={{ container: { width: "150px" } }}
    >
      <Filter className="text-gray-500" size={24} />
    </Popover>
  );
};

export default PopoverField;
