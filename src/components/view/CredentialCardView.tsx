import moment from "moment";
import React from "react";

type CredentialProps = {
  name: string;
  familyName: string;
  studentId: string;
  program: string;
  issueDate: string;
  academicYear: string;
  gender: string;
  dob: string;
  address: string;
  city: string;
  campus: string;
  degree: string;
  regNo: string;
  graduationType: string;
  image: string | undefined;
};

const CredentialCardView: React.FC<CredentialProps> = ({
  name,
  familyName,
  studentId,
  program,
  issueDate,
  academicYear,
  gender,
  dob,
  address,
  city,
  campus,
  degree,
  regNo,
  graduationType,
  image,
}) => {
  return (
    <div className="w-[95%] ml-6    p-4">
      {/* Header */}

      {/* Card */}
      <div className="bg-white rounded-xl  p-4">
        {/* Top Section */}
        <div className="flex items-center gap-3 border-b border-gray-300 pb-3 mb-3">
          <div className="bg-blue-500 text-white text-xs px-2 py-1 rounded">
            mdoc
          </div>
          <div>
            <p className="font-semibold text-sm">SRM Student ID Credential</p>
            <p className="text-xs text-gray-500">
              {moment(issueDate).format("DD-MM-YYYY")}
            </p>
          </div>
        </div>

        {/* Image + Basic Info */}
        <div className="flex mb-4 gap-6">
          <img
            src={`data:image/jpeg;base64,${image}`}
            alt="profile"
            className="w-30 h-30 object-cover rounded-lg border"
          />

          <section className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-3 w-full">
            <div>
              <p className="text-gray-500 text-sm">Given name</p>
              <p className="font-medium">{name}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">Family name</p>
              <p className="font-medium">{familyName}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">Student id</p>
              <p className="font-medium">{studentId}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">Program</p>
              <p>{program}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">Issue date</p>
              {moment(issueDate).format("DD-MM-YYYY")}
            </div>

            <div>
              <p className="text-gray-500 text-sm">Academic year</p>
              <p>{academicYear}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">Gender</p>
              <p>{gender}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">Date of birth</p>
              <p>{moment(dob).format("DD-MM-YYYY")}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Degree</p>
              <p>{degree}</p>
            </div>
            <div className="col-span-2 md:col-span-3 my-2">
              <p className="text-gray-500 text-sm">Address</p>
              <p>{address}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">City</p>
              <p>{city}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">Campus</p>
              <p>{campus}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">Registration no</p>
              <p>{regNo}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">Graduation type</p>
              <p>{graduationType}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default CredentialCardView;
