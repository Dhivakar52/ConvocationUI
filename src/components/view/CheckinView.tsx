import PageHeaderView from "./PageHeaderView";
import { BlueCalenderIcon, DotIcon, LongArrowIcon } from "../../assets/icons";

const CheckinView = () => {
  const Card_view = () => (
    <div
      className="bg-white rounded-xl mb-4"
      style={{ border: "1px solid #E5E7EB" }}
    >
      <section className="flex justify-between items-center mb-4 border-b p-4  border-gray-300 pb-4">
        <div className="flex justify-center items-center gap-2 text-[#00458F]">
          <BlueCalenderIcon /> <span className="mt-1">23 Mar, 2026</span>
        </div>
        <div>
          Total: <span className="text-[#00458F]">4h 10m</span>
        </div>
      </section>
      <section className="p-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="flex justify-between mb-2 bg-blue-200 items-center p-2 rounded-lg mx-2"
          >
            <span className="flex items-center gap-2">
              <DotIcon color="#4D9D65" />
              <h6>09:00 AM (Room 202)</h6>
            </span>
            <LongArrowIcon />
            <span className="flex items-center gap-2">
              <DotIcon color="#D44A00" />
              <h6>10:00 AM (Room 203)</h6>
            </span>
          </div>
        ))}
      </section>
    </div>
  );

  return (
    <div className={` max-h-fit min-h-fit rounded-lg  mb-20 p-8`}>
      <PageHeaderView
        title="Device Check-In History"
        description="Track all device check-in and check-out records"
      />

      {/* card section start */}
      <Card_view />
      {/* card section end */}
    </div>
  );
};

export default CheckinView;
