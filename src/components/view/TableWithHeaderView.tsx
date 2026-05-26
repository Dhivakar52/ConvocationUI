import React from "react";
import { Table, type TableProps } from "antd";
import { COLOR } from "../../utils/colors";
import InputField from "../field/InputField";
import SearchIcon from "../../assets/icons/SearchIcon";
import { Styles } from "../../utils/styles";
import PopoverField from "../field/PopoverField";
import type { ConvoLog, DataType } from "../../constants/commonTypes";
import type { ManipulatedStudentData } from "../../admin_screens/AdminStudentInfo";

const TableWithHeaderView: React.FC<{
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: TableProps<DataType | ConvoLog | ManipulatedStudentData>["dataSource"];
  columns: TableProps<DataType>["columns"];
  search?: string;
  setSearch?: React.Dispatch<React.SetStateAction<string>>;
  popOverOpen?: boolean;
  setPopoverOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  onSelectClick?: (value: string) => void;
  loading?: boolean;
  title?: string;
  FilterOptions?: string[];
  popoverDisplay?: boolean;
}> = ({
  data,
  columns,
  search,
  setSearch,
  popOverOpen,
  setPopoverOpen,
  onSelectClick,
  loading,
  title,
  FilterOptions,
  popoverDisplay = true,
}) => {
  return (
    <Table<DataType>
      loading={loading}
      columns={columns}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      dataSource={data as TableProps<any>["dataSource"]}
      pagination={{
        pageSizeOptions: ["5", "10", "20"],
        showSizeChanger: true,
      }}
      title={() => (
        <section className="flex items-center justify-between">
          <span className="text-[17px] text-gray-600 font-semibold">
            {title}
          </span>{" "}
          <div className="flex items-center justify-center gap-2">
            <InputField
              iconVisible={true}
              className={` ${Styles.input} h-[30px] w-[250px]`}
              placeholder="Search"
              iconPosition="left"
              type="text"
              showPassword={false}
              value={search}
              onChange={(e) => setSearch && setSearch(e.target.value)}
              icon={
                <>
                  <SearchIcon color={COLOR.textGray} />
                </>
              }
            />
            {popoverDisplay && (
              <PopoverField
                popOverOpen={popOverOpen}
                setPopoverOpen={setPopoverOpen}
                content={
                  <>
                    {FilterOptions?.map((p) => (
                      <p
                        onClick={() => onSelectClick && onSelectClick(p)}
                        className="hover:bg-blue-900 hover:text-white py-2 rounded-md p-2 cursor-pointer"
                      >
                        {p}
                      </p>
                    ))}
                  </>
                }
              />
            )}
          </div>
        </section>
      )}
      styles={{
        body: { row: { backgroundColor: COLOR.white } },
        header: { row: { backgroundColor: COLOR.tHeader } },
      }}
      className="custom-table"
    />
  );
};

export default TableWithHeaderView;
