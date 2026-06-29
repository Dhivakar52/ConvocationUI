import React from "react";
import { Chart } from "react-google-charts";

const data = [
  ["Month", "Enrollment"],
  ["Jan", 3600],
  ["Feb", 4000],
  ["Mar", 4700],
  ["Apr", 5400],
  ["May", 6700],
  ["Jun", 7600],
  ["Jul", 8700],
  ["Aug", 9500],
  ["Sept", 10000],
  ["Oct", 10000],
  ["Nov", 10750],
  ["Dec", 11800],
];

const options = {
  legend: "none",
  curveType: "function",
  pointSize: 7,
  lineWidth: 2,
  colors: ["#1F5BFF"],
  areaOpacity: 0.22,
  baselineColor: "#9AA5B8",

  hAxis: {
    textStyle: {
      color: "#697386",
      fontSize: 16,
    },
    gridlines: {
      color: "transparent",
    },
    baselineColor: "transparent",
  },

  vAxis: {
    minValue: 0,
    maxValue: 15000,
    ticks: [0, 3000, 6000, 9000, 12000, 15000],
    textStyle: {
      color: "#697386",
      fontSize: 16,
    },
    gridlines: {
      color: "#9AA5B8",
      count: 6,
    },
    minorGridlines: {
      color: "transparent",
    },
    baselineColor: "#9AA5B8",
  },

  backgroundColor: "#fff",
  chartArea: {
    left: 60,
    right: 10,
    top: 10,
    bottom: 50,
    width: "100%",
    height: "100%",
  },
  focusTarget: "category",
};

const EnrollmentLineChart: React.FC = () => {
  return (
    <Chart
      chartType="AreaChart"
      width="100%"
      height="100%"
      style={{ height: "100%", minHeight: "390px" }}
      data={data}
      options={options}
      loader={<div>Loading chart...</div>}
    />
  );
};

export default EnrollmentLineChart;
