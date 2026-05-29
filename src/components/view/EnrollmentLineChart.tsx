import React from "react";
import { Chart } from "react-google-charts";

const data = [
  ["Month", "Enrollment"],
  ["Jan", 1000],
  ["Feb", 3200],
  ["Mar", 3800],
  ["Apr", 4400],
  ["May", 5200],
  ["Jun", 6000],
  ["Jul", 6600],
  ["Aug", 6600],
  ["Sept", 6900],
  ["Oct", 7000],
  ["Nov", 7000],
  ["Dec", 7000],
];

const options = {
  legend: "none",
  curveType: "function",
  pointSize: 7,
  lineWidth: 2,
  colors: ["#0B4EA2"],

  hAxis: {
    textStyle: {
      fontSize: 12,
    },
    gridlines: {
      color: "#eaeaea",
    },
  },

  vAxis: {
    minValue: 0,
    maxValue: 7000,
    ticks: [0, 1800, 3500, 5000, 7000],
    gridlines: {
      color: "#eaeaea",
    },
  },

  backgroundColor: "#fff",
  chartArea: {
    left: 60,
    right: 20,
    top: 20,
    bottom: 50,
    width: "100%",
    height: "100%",
  },
};

const EnrollmentLineChart: React.FC = () => {
  return (
    <Chart
      chartType="LineChart"
      width="100%"
      style={{ height: "50dvh" }}
      data={data}
      options={options}
      loader={<div>Loading chart...</div>}
    />
  );
};

export default EnrollmentLineChart;
