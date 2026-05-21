import { DatePicker } from "antd";
// import { CalendarIcon } from "../../assets/icons";
// import InputField from "../field/InputField";
import dayjs from "dayjs";
import moment from "moment";

const PageHeaderView = ({
  title,
  description,
  onChange,
}: {
  title: string;
  description: string;
  onChange?: (date: string) => void;
}) => {
  const dateFormat = "DD-MM-YYYY";
  // const weekFormat = 'MM/DD';
  // const monthFormat = 'YYYY/MM'
  return (
    <section className="flex justify-between items-center mb-2">
      <div className="flex flex-col justify-center items-left">
        <h1 className="text-xl md:text-[18px] font-semibold text-gray-800 ">
          {title}
        </h1>
        <p className="text-md font-thin text-gray-800 mb-3">{description}</p>
      </div>

      {/* <InputField
        icon={<CalendarIcon />}
        iconPosition="right"
        className="bg-white pl-5 pt-2 pb-2 pr-14 rounded-md  w-48 border border-silver-500 focus:outline-none"
        iconVisible={true}
        showPassword={false}
        value={"17 Mar - 21 Mar"}
        disabled={true}
      /> */}
      <DatePicker
        defaultValue={dayjs(moment().format("YYYY-MM-DD"))}
        format={dateFormat}
        onChange={(date) => {
          const mDate = date?.format(dateFormat);
          const formatDate = moment(mDate, dateFormat).format("YYYY-MM-DD");
          // eslint-disable-next-line @typescript-eslint/no-unused-expressions
          onChange && onChange(formatDate ?? "");
        }}
      />
    </section>
  );
};

export default PageHeaderView;
