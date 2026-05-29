import EnrollmentLineChart from "../components/view/EnrollmentLineChart";

const AdminDashboard = () => {
  return (
    <div className="w-[90%] h-full flex flex-col justify-between items-center gap-4 mx-auto mt-2 bg-silver-bg">
      <section className="h-[30%] w-full flex gap-4 my-2">
        <section className="w-full h-full bg-white rounded-lg flex flex-col justify-center items-center px-4 py-3">
          <h1 className="text-[20px] text-[#00458F]">7,980</h1>
          <p className="text-[16px] text-gray-500">Total Student Enrolled</p>
        </section>
        <section className="w-full h-full bg-white rounded-lg flex flex-col justify-center items-center px-4 py-3">
          <h1 className="text-[20px] text-[#136E0D]">7,980</h1>
          <p className="text-[16px] text-gray-500">Issued Credentials</p>
        </section>
        <section className="w-full h-full bg-white rounded-lg flex flex-col justify-center items-center px-4 py-3">
          <h1 className="text-[20px] text-[#99600E]">3,200</h1>
          <p className="text-[16px] text-gray-500">Active Tokens</p>
        </section>
        <section className="w-full h-full bg-white rounded-lg flex flex-col justify-center items-center px-4 py-3">
          <h1 className="text-[20px] text-[#E43816]">200</h1>
          <p className="text-[16px] text-gray-500">Revoked Credentials</p>
        </section>
      </section>
      <section className="h-[70%] w-full bg-white rounded-[10px] p-4 flex flex-col justify-center  gap-4">
        <h1 className="text-left ml-2">Student Enrollment Trends</h1>
        <EnrollmentLineChart />
      </section>
    </div>
  );
};

export default AdminDashboard;
