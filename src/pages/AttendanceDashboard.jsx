import React, { useState, useEffect } from "react";
import { useRecoilState } from "recoil";
import { userDataAtom } from "../recoil/atoms/userAtoms";
import { configKeys } from "../api/config";
import AdminDashboard from "./AdminDashboard";
import UserAttendance from "./UserAttendance";
import Loader from "../components/Loader/Loader";
import { Tabs, Tab } from "../components/Attendance/Tab"; // Assuming you have a Tabs component

const AttendanceDashboard = () => {
  const [user] = useRecoilState(userDataAtom);
  const [hasDashboardAccess, setHasDashboardAccess] = useState(false);
  const [activeTab, setActiveTab] = useState("attendance");
  const [loading, setLoading] = useState(true);

  function checkDashboardAccess(user) {
    if (user?.role === "roleAdmin") {
      return true;
    }
    return user?.permissions?.some((permission) =>
      permission.allowedPermissions.includes("attendance-dashboard")
    );
  }

  useEffect(() => {
    if (user) {
      const hasAccess = checkDashboardAccess(user);
      setHasDashboardAccess(hasAccess);
      // Default to dashboard if user has access, otherwise show attendance
      setActiveTab(hasAccess ? "dashboard" : "attendance");
      setLoading(false);
    }
  }, [user]);

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="pt-16   pb-2 lg:px-0 w-full h-[calc(100vh)] overflow-x-hidden overflow-y-hidden ">
      {/* Show tabs only if user has dashboard access */}
      {hasDashboardAccess && user.role !== configKeys.ADMIN_ROLE && (
        <div className="mt-4">
          <Tabs>
            <Tab
              className="rounded-l-full"
              isActive={activeTab === "attendance"}
              onClick={() => setActiveTab("attendance")}
            >
              My Attendance
            </Tab>
            <Tab
              className="rounded-r-full"
              isActive={activeTab === "dashboard"}
              onClick={() => setActiveTab("dashboard")}
            >
              Attendance Dashboard
            </Tab>
          </Tabs>
        </div>
      )}

      {/* Render content based on selected tab or user role */}
      {
        user._id ? (
          activeTab === "dashboard" || user.role === configKeys.ADMIN_ROLE ? (
            <AdminDashboard />
          ) : (
            <UserAttendance />
          )) :
          <div className="flex justify-center items-center h-full">
            <h1 className="text-xl font-semibold text-gray-700"> Please wait</h1>
          </div>
      }
    </div>
  );
};

export default AttendanceDashboard;