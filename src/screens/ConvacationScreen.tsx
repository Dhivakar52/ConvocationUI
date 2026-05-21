/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
// ConvocationListExample.tsx - Updated with higher accepted count
import React from "react";
import ConvocationListView from "../components/view/ConvocationListView";

const ConvacationScreen: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100 p-8 mb-10">
      <div className="max-w-7xl mx-auto">
        <ConvocationListView className="mb-8" />
      </div>
    </div>
  );
};

export default ConvacationScreen;
