import ButtonField from "../components/field/ButtonField";
import TableView, {
  type TableHeader,
  type TableRow,
} from "../components/view/TableView";

const AdminTokenRegistration = () => {
  const customHeaders: TableHeader[] = [
    { key: "id", label: "Student ID" },
    { key: "name", label: "Full Name" },
    { key: "email", label: "Email Address" },
    { key: "department", label: "Department" },

    {
      key: "view",
      label: "Actions",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      render: (_value: any, _row?: TableRow) => (
        <span className="w-full  h-full flex justify-start">
          <ButtonField
            className="bg-green-500 text-white w-25 h-7.5 rounded-[5px] cursor-pointer"
            title="Regeneration"
          />
        </span>
      ),
    },
  ];
  return (
    <div className="h-full">
      <section className="w-full h-full ">
        <TableView header={customHeaders} />
      </section>
    </div>
  );
};

export default AdminTokenRegistration;
