import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import React, { useRef, useState } from "react";
import { useEffect } from "react";
import { TextField, InputAdornment, IconButton } from "@mui/material";

import { FaCalendarAlt, FaCheckCircle, FaClock, FaUser } from "react-icons/fa";
import { Link } from "react-router-dom";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { FaRegCalendarCheck } from "react-icons/fa"; // Icon for calendar
import dayjs from "dayjs"; // For handling date format
import Loader from "../Loader/Loader";
import baseURL from "../../api/baseURL";
import PacmanLoader from "react-spinners/PacmanLoader";
import Requests from "../Request/Requests";
import { configKeys } from "../../api/config";
import { io } from "socket.io-client";
import { useRecoilValue } from "recoil";
import { liveUpdationAttendanceAtom } from "../../recoil/atoms/liveUpdationAtoms";

const TodaysAttendanceTable = () => {
  const [date, setDate] = useState("");
  const [selectedDate, setSelectedDate] = useState(); // Default to today's date
  const [selectDate, setSelectDate] = useState("");
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [staffData, setStaffData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [punchInRequests, setPunchInRequests] = useState([]);
  const [punchOutRequests, setPunchOutRequests] = useState([]);
  const [refreshRequests, setRefreshRequests] = useState(false);
  const [isViewingToday, setIsViewingToday] = useState(true); // Track if viewing today's data
  const [flag, setFlag] = useState(false);


  const socket = useRef(null);

  // Function to check if a date is today
  const isDateToday = (dateString) => {
    const today = new Date();
    const day = today.getDate();
    const month = today.getMonth();
    const year = today.getFullYear();

    // Create a formatted string for today's date in the same format as our date state
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    const todayFormatted = `${day} ${monthNames[month]} ${year}`;
    const todayFormattedAlt = `${day}-${monthNames[month]}-${year}`;

    // Check if the provided date matches today's date
    return dateString === todayFormatted || dateString === todayFormattedAlt;
  };

  useEffect(() => {
    socket.current = io(configKeys.SOCKET_URL);

    return () => {
      if (socket.current) {
        socket.current.disconnect();
      }
    };
  }, []);

  useEffect(() => {
    if (socket.current) {
      const handleAttendanceUpdated = (data) => {
        // Only update the UI if we're viewing today's data
        if (isViewingToday) {
          if (data.data.status === "true") {
            setStaffData((prevStaffData) =>
              prevStaffData.map((staff) =>
                staff.userId === data.data.userId
                  ? { ...staff, ...data.data } // Merge new data for matching user
                  : staff
              )
            );
          } else if (data.data.status === "pending") {
            setRefreshRequests((prev) => !prev);
          }
        }
      };

      socket.current.on(
        "attendance-updated",
        handleAttendanceUpdated
      );

      return () => {
        socket.current.off(
          "attendance-updated",
          handleAttendanceUpdated
        );
      };
    }
  }, [isViewingToday]); // Add isViewingToday as a dependency

  const fetchTodaysAttendance = async (newDate) => {
    try {
      setIsLoading(true);
      const res = await baseURL.post("/attendance/getTodayAttendance", {
        date: newDate,
      });

      setStaffData(res.data.data.records);

      // Check if the selected date is today
      setIsViewingToday(isDateToday(newDate));
    } catch (err) {
      console.log(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const today = new Date();
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    setSelectDate(dayjs());
    const year = today.getFullYear(); // Get the year
    const monthName = monthNames[today.getMonth()]; // Get month name
    const date = today.getDate(); // Get the date
    const formattedDate = `${date} ${monthName} ${year}`;
    setDate(formattedDate);
    fetchTodaysAttendance(formattedDate);
    setIsViewingToday(true); // Initially we're viewing today's data
  }, []);

  if (isLoading) {
    return <Loader />;
  }

  const formatTime = (timestamp, type) => {
    if (!timestamp) return type === "punch-in" ? "Not Punched In" : "Not Punched Out";
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "present":
        return "bg-maingreen text-black";
      default:
        return "bg-red-600 text-white";
    }
  };

  const formatWorkingHours = (workingHours) => {
    if (workingHours === null) {
      return "-- --";
    }

    const hours = Math.floor(workingHours);
    const minutes = Math.round((workingHours - hours) * 60);
    return `${hours}h ${minutes}m`;
  };

  const handleDateChange = (newDate) => {
    console.log("Date before format", newDate);
    setSelectedDate(newDate);

    // Format the date
    const formattedDate = newDate.format("DD-MMMM-YYYY");
    setDate(formattedDate);

    // Check if selected date is today
    setIsViewingToday(isDateToday(formattedDate));

    setFlag((prev) => !prev);
    fetchTodaysAttendance(formattedDate);
  };

  function getTimeColorClass(punchInTime = "4") {
    const hour = new Date(punchInTime).getHours();
    const minutes = new Date(punchInTime).getMinutes();

    // Check if the time is after 9:15 AM
    if (hour > 9 || (hour === 9 && minutes > 15)) {
      return "text-red-500"; // Red for after 9:15 AM
    } else {
      return "text-green-500"; // Green for before or exactly 9:15 AM
    }
  }

  return (
    <div className="h-[calc(100vh-3.5rem)]  overflow-y-scroll no-scrollbar space-y-4 pb-24 md:pb-20 p-1 ">
      <div className="  p-3 bg-white sticky left-0  rounded-3xl overflow-hidden ">
        <div className="flex items-center gap-2 text-xl  font-semibold text-gray-800   justify-between px-5">
          <LocalizationProvider dateAdapter={AdapterDayjs} >
            <DatePicker
              className="outline-none"
              value={date ? dayjs(date) : null} // Set the current date
              onChange={handleDateChange} // Handle the date change
              renderInput={(params) => <input {...params} />}
            />
          </LocalizationProvider>
          <div className="abs">
            <Requests refreshRequests={refreshRequests} setRefreshRequests={setRefreshRequests} punchInRequests={punchInRequests} setPunchInRequests={setPunchInRequests} punchOutRequests={punchOutRequests} setPunchOutRequests={setPunchOutRequests} setRefresh={setFlag} />
          </div>
        </div>
      </div>
      {/* Conditionally render DatePicker */}

      <table className="w-full bg-white rounded-lg overflow-hidden overflow-x-scroll ">
        <thead className="bg-gray-50 rounded-lg">
          <tr>
            <th className="p-4 text-left font-medium text-gray-500">S. No</th>
            <th className="p-4 text-left font-medium text-gray-500">Name</th>
            <th className="p-4 text-left font-medium text-gray-500">
              Working Mode
            </th>
            <th className="p-4 text-left font-medium text-gray-500">
              Punch In
            </th>
            <th className="p-4 text-left font-medium text-gray-500">
              Punch Out
            </th>
            <th className="p-4 text-left font-medium text-gray-500">
              Active Hours
            </th>
            <th className="p-4 text-left font-medium text-gray-500">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200  ">
          {staffData.map((staff, index) => (
            <tr className={`hover:bg-gray-50 transition-colors  `} key={index}>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {index + 1}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <div className="flex items-center gap-2">
                  <Link
                    to={`${staff.userId}`}
                    className="flex items-center gap-2"
                  >
                    <img
                      src={staff.profilePhotoURL ?? "/avatar-icon.jpg"}
                      className="w-10 h-10 rounded-[50%] text-gray-400"
                    />
                    <span className="font-medium capitalize">
                      {staff.userName}
                    </span>
                  </Link>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {staff?.workingMode}
              </td>

              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <div
                  className={`flex items-center gap-2 ${staff.punchInTime
                    ? getTimeColorClass(staff.punchInTime)
                    : "text-gray-400"
                    }`}
                >
                  <FaClock className="w-4 h-4 " />
                  {formatTime(staff.punchInTime, "punch-in")}
                </div>
              </td>

              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <div
                  className={`flex items-center gap-2 ${staff.punchOutTime
                    ? getTimeColorClass(staff.punchOutTime)
                    : "text-gray-400"
                    }`}
                >
                  <FaClock className="w-4 h-4 " />
                  <span className={""}>{formatTime(staff.punchOutTime, "punch-out")}</span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <div className="flex items-center gap-2">
                  <FaClock className="w-4 h-4 text-gray-400" />
                  {formatWorkingHours(staff.workingHours)}
                </div>
              </td>

              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <div
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm ${getStatusColor(
                    staff.status
                  )}`}
                >
                  <FaCheckCircle className="w-4 h-4" />
                  {staff.status.charAt(0).toUpperCase() + staff.status.slice(1)}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TodaysAttendanceTable;