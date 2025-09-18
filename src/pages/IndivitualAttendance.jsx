import React, { useState } from "react";
import { FaUser, FaClock, FaCalendarAlt } from "react-icons/fa";
import { BiTime } from "react-icons/bi";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import baseURL from "../api/baseURL";
import Loader from "../components/Loader/Loader";
import { FaCloudDownloadAlt } from "react-icons/fa";
import { userDataAtom } from "../recoil/atoms/userAtoms";
import { useRecoilState } from "recoil";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";

const IndivitualAttendance = () => {
  const [startDate, setStartDate] = useState(dayjs().startOf("month"));
  const [endDate, setEndDate] = useState(dayjs);
  const [userData, setUserData] = useState();
  const [attendanceData, setAttendanceData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("Select a date range");
  const [data, setData] = useState([]);
  const [user, setUser] = useRecoilState(userDataAtom);

  const { id } = useParams();
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        if (id) {
          const res = await baseURL.get(`/user/getSingleUser/${id}`);

          setUserData(res.data.data);
        } else {
          const res = await baseURL.get(`/user/getSingleUser/${user.id}`);

          setUserData(res.data.data);
        }
      } catch (err) {
        console.log(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      const res = await baseURL.post(
        `/attendance/getUserAttendanceReport/${id}`,
        { startDate, endDate }
      );
      setAttendanceData(res.data);
      setData(res.data.data.records);
      console.log(res.data.data.records);
    } catch (err) {
      console.log(err);
    } finally {
      setIsLoading(false);
      setMessage("No data for this specific date");
    }

    // Replace with your actual API call
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });
  };

  function getTimeColorClass(punchInTime = "4") {
    const hour = new Date(punchInTime).getHours();

    if (hour < 10) {
      return "text-green-500"; // Green for before 10 AM
    } else if (hour < 11) {
      return "text-yellow-500"; // Yellow for before 11 AM
    } else if (hour < 12) {
      return "text-orange-500"; // Orange for before 12 PM
    } else if (hour < 13) {
      return "text-red-400"; // Light red for before 1 PM
    } else if (hour < 14) {
      return "text-red-600"; // More intense red for before 2 PM
    } else {
      return "text-red-800"; // Dark red for 2 PM and later
    }
  }

  const downloadCSV = (csvContent) => {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${userData.userName} attendance report`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToCSV = () => {
    // Prepare CSV header
    const headers = ["Date", "Punch In", "Punch Out", "Working Hours"];
    // Convert data to CSV rows
    const rows = data.map((row) =>
      [
        formatDate(row.date),
        formatDateTime(row.punchInTime),
        formatDateTime(row.punchOutTime),
        row.workingHours ?? "-",
      ].join(",")
    );
    // Combine headers and rows into a single string
    const csvContent = [headers.join(","), ...rows].join("\n");
    // Trigger download
    downloadCSV(csvContent);
  };

  return (
    <div className="mt-16 p-5 w-full h-[calc(100vh-5.5rem)] pb-10 overflow-y-scroll ">
      <div className="max-w-7xl mx-auto ">
        {/* User Profile Section */}
        <div className="flex items-center mb-8 bg-white p-4 rounded-lg shadow">
          <div className="relative">
            <img
              src={userData?.profilePhotoURL ?? "/avatar-icon.jpg"}
              alt="Profile"
              className="w-16 h-16 rounded-full"
            />
            <div className="absolute bottom-0 right-0 bg-green-500 w-4 h-4 rounded-full border-2 border-white"></div>
          </div>
          <div className="ml-4">
            <h2 className="text-2xl font-semibold capitalize text-gray-800">
              {userData?.userName}
            </h2>
            <p className="text-gray-500">Email: {userData?.email}</p>
          </div>
        </div>

        {/* Date Selection Form */}
        <form
          onSubmit={handleSubmit}
          className="mb-8 bg-white p-4 rounded-lg shadow"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="mb-2 text-gray-700 flex items-center">
                <FaCalendarAlt className="mr-2" />
                Start Date
              </label>

              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  value={startDate ? dayjs(startDate) : null} // Set the current date
                  onChange={setStartDate} // Handle the date change
                  renderInput={(params) => <input {...params} />}
                  format="DD-MM-YYYY"
                  
                />
              </LocalizationProvider>
            </div>
            <div className="flex flex-col">
              <label className="mb-2 text-gray-700 flex items-center">
                <FaCalendarAlt className="mr-2" />
                End Date
              </label>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  value={endDate ? dayjs(endDate) : null} // Set the current date
                  onChange={setEndDate} // Handle the date change
                  renderInput={(params) => <input {...params} />}
                  format="DD-MM-YYYY"
                />
              </LocalizationProvider>
            </div>
          </div>
          <button
            type="submit"
            className="mt-4 bg-maingreen text-black px-6 py-2 rounded-md hover:bg-maingreenhvr transition-colors shadow-lg"
          >
            Generate Report
          </button>
        </form>

        {isLoading ? (
          <Loader />
        ) : attendanceData ? (
          <>
            <button
              onClick={exportToCSV}
              className="mb-4 px-6 py-2 gap-3 flex  bg-gradient-to-r bg-maingreen hover:bg-maingreenhvr text-black font-bold rounded-lg shadow-md hover:shadow-lg transform hover:scale-105 transition duration-300 ease-in-out"
            >
              <FaCloudDownloadAlt className="text-2xl" />
              Export to CSV
            </button>

            <div className="bg-white rounded-lg shadow-lg ">
              <div className="">
                <table className="min-w-full ">
                  <thead className="rounded-lg shadow-sm sticky top-0 z-50     ">
                    <tr>
                      <th className="p-4 text-left font-medium text-gray-500">
                        Date
                      </th>
                      <th className="p-4 text-left font-medium text-gray-500">
                        Punch In
                      </th>
                      <th className="p-4 text-left font-medium text-gray-500">
                        Punch Out
                      </th>
                      <th className="p-4 text-left font-medium text-gray-500">
                        Working Hours
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {attendanceData.data.records.map((record, index) => (
                      <tr
                        key={index}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(record.date)}
                        </td>
                        <td
                          className={`px-6 py-4 whitespace-nowrap text-sm text-gray-500 ${
                            record.punchInTime
                              ? getTimeColorClass(record.punchInTime)
                              : "text-gray-400"
                          }`}
                        >
                          {formatDateTime(record.punchInTime)}
                        </td>
                        <td
                          className={`px-6 py-4 whitespace-nowrap text-sm text-gray-500 ${
                            record.punchOutTime
                              ? getTimeColorClass(record.punchOutTime)
                              : "text-gray-400"
                          }`}
                        >
                          {formatDateTime(record.punchOutTime)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {record.workingHours
                            ? `${record.workingHours} hrs`
                            : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div className="flex justify-center items-center">
            <h1 className="text-2xl text-white">{message}</h1>
          </div>
        )}
      </div>
    </div>
  );
};

export default IndivitualAttendance;
