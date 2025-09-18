import React, { useEffect, useState } from "react";
import {
  FaUser,
  FaClock,
  FaMapMarkerAlt,
  FaCheckCircle,
  FaCircle,
} from "react-icons/fa";
import AttendanceSummary from "../components/Attendance/AttendanceSummary";
import baseURL from "../api/baseURL";
import TodaysAttendanceTable from "../components/Table/TodaysAttendanceTable";
import Requests from "../components/Request/Requests";
import Loader from "../components/Loader/Loader";

const AdminDashboard = () => {

  // Sample data - replace this with your actual data

  return (
    <div className=" w-full  px-2  mx-auto overflow-y-auto   rounded-lg shadow-lg">
      

      {/* <AttendanceSummary /> */}

      <TodaysAttendanceTable  />
    </div>
  );
};

export default AdminDashboard;
