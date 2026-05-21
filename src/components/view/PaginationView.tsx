import { Pagination, type PaginationProps } from "antd";
import type { ScheduleItem } from "./FacultyTableView";

const PaginationView = ({
  timeTables,
  onShowSizeChange,
}: {
  timeTables?: ScheduleItem[];
  onShowSizeChange?: PaginationProps["onShowSizeChange"];
}) => {
  return (
    <div className="flex justify-center mt-10 mb-20">
      {" "}
      <Pagination
        showSizeChanger
        onShowSizeChange={onShowSizeChange}
        defaultCurrent={3}
        total={timeTables && timeTables.length}
      />
    </div>
  );
};

export default PaginationView;
