import React, { useState } from "react";
import { Drawer } from "antd";
import type { DrawerProps } from "antd";
import type { DataType } from "../../constants/commonTypes";
import type { ManipulatedStudentData } from "../../admin_screens/AdminStudentInfo";

const SideDrawer: React.FC<{
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  selectedData: DataType | ManipulatedStudentData;
  header: React.ReactNode;
  content: React.ReactNode;
}> = ({ open, setOpen, selectedData, header, content }) => {
  const [placement] = useState<DrawerProps["placement"]>("right");

  const onClose = () => {
    setOpen(false);
  };
  console.log(selectedData);
  return (
    <>
      <Drawer
        styles={{ header: { display: "none" } }}
        placement={placement}
        size={500}
        onClose={onClose}
        open={open}
      >
        <section>{header}</section>
        <section>{content}</section>
      </Drawer>
    </>
  );
};

export default SideDrawer;
