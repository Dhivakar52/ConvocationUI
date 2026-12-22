import React from "react";
import { FACULTY_DASHBOARD_DATA } from "../../constants/facultyDashboardData";
import DashboardHeader from "./components/DashboardHeader";
import EventPopulation from "./components/EventPopulation";
import FoodCouponMonitoring from "./components/FoodCouponMonitoring";
import OnGroundOperations from "./components/OnGroundOperations";
import RegistrationPayment from "./components/RegistrationPayment";

const FacultyDashboard: React.FC = () => {
  const {
    header,
    eventPopulation,
    registrationAndPayment,
    onGroundOperations,
    foodCouponMonitoring,
  } = FACULTY_DASHBOARD_DATA;

  return (
    <div className="min-h-full w-full overflow-x-hidden bg-silver-bg pb-6 font-dm-sans">
      <div className="flex w-full flex-col gap-6">
        {/* Executive Dashboard Header */}
        <DashboardHeader data={header} />

        {/* Section 1: Event population */}
        <EventPopulation
          section={eventPopulation.section}
          cards={eventPopulation.cards}
        />

        {/* Section 2: Student registration & payment */}
        <RegistrationPayment
          section={registrationAndPayment.section}
          registration={registrationAndPayment.registration}
          payment={registrationAndPayment.payment}
        />

        {/* Section 3: On-ground operations */}
        <OnGroundOperations
          section={onGroundOperations.section}
          graduationKit={onGroundOperations.graduationKit}
          securityGate={onGroundOperations.securityGate}
          auditoriumEntry={onGroundOperations.auditoriumEntry}
        />

        {/* Section 4: Food coupon monitoring */}
        <FoodCouponMonitoring
          section={foodCouponMonitoring.section}
          meals={foodCouponMonitoring.meals}
        />


      </div>
    </div>
  );
};

export default FacultyDashboard;
