// import {
//   ResponsiveContainer,
//   LineChart,
//   Line,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   Legend,
//   ReferenceLine,
// } from "recharts";

// const data = [
//   { day: "1", thisMonth: 1830000, lastMonth: 1823000 },
//   { day: "5", thisMonth: 1842000, lastMonth: 1825000 },
//   { day: "10", thisMonth: 1860000, lastMonth: 1828000 },
//   { day: "15", thisMonth: 1890000, lastMonth: 1830000 },
//   { day: "20", thisMonth: 1920000, lastMonth: 1829000 },
//   { day: "25", thisMonth: 1950000, lastMonth: 1826000 },
//   { day: "31", thisMonth: 1972000, lastMonth: 1823000 },
// ];

// function CustomTooltip({ active, payload }) {
//   if (active && payload && payload.length) {
//     return (
//       <div
//         style={{
//           background: "#fff",
//           border: "1px solid #ddd",
//           padding: "8px",
//           borderRadius: "8px",
//           fontSize: "11px",
//         }}
//       >
//         <div>이번 달 : {payload[0].value.toLocaleString()}원</div>
//         <div>지난 달 : {payload[1].value.toLocaleString()}원</div>
//       </div>
//     );
//   }
//   return null;
// }

// export default function ProfitChart() {
//   return (
//     <ResponsiveContainer width="100%" height="100%">
//       <LineChart
//         data={data}
//         margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
//       >
//         <CartesianGrid
//           stroke="#EAEAEA"
//           strokeDasharray="4 4"
//           vertical={false}
//         />

//         <Legend
//           verticalAlign="top"
//           align="right"
//           iconType="circle"
//           wrapperStyle={{ fontSize: 10 }}
//         />

//         <XAxis
//           dataKey="day"
//           axisLine={false}
//           tickLine={false}
//           tick={{ fontSize: 10 }}
//         />

//         <YAxis hide />

//         <Tooltip content={<CustomTooltip />} />

//         <ReferenceLine
//           x="15"
//           stroke="#999"
//           strokeDasharray="4 4"
//         />

//         <Line
//           name="이번 달 평가금액"
//           dataKey="thisMonth"
//           stroke="#4F63FF"
//           strokeWidth={3}
//           dot={false}
//         />

//         <Line
//           name="지난 달 평가금액"
//           dataKey="lastMonth"
//           stroke="#BEBEBE"
//           strokeWidth={2}
//           dot={false}
//         />
//       </LineChart>
//     </ResponsiveContainer>
//   );
// }

export default function ProfitChart() {
  return (
    <div
      style={{
        width: "300px",
        height: "150px",
        background: "red",
        color: "white",
        fontSize: "30px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      TEST
    </div>
  );
}