import React, { useEffect, useRef, useState } from "react";
import PunchInButton from "../components/Button/PunchInButton";
import PunchOutButton from "../components/Button/PunchOutButton";
import baseURL from "../api/baseURL";
import Loader from "../components/Loader/Loader";
import { toast } from "react-toastify";
import { userDataAtom } from "../recoil/atoms/userAtoms";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import AttendanceSummary from "../components/Attendance/AttendanceSummary";
import PendingButton from "../components/Button/PendingButton";
import MyAttendance from "../pages/MyAttendance";
import { liveUpdationAttendanceAtom } from "../recoil/atoms/liveUpdationAtoms";
import { io } from "socket.io-client";
import { configKeys } from "../api/config";

const UserAttendance = () => {
  const [location, setLocation] = useState(null);
  const [buttonLoading, setButtonLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [isPunchedIn, setIsPunchedIn] = useState("");
  const [isPunchedOut, setIsPunchedOut] = useState(false);
  const [flag, setFlag] = useState(false);

  const [user, setUser] = useRecoilState(userDataAtom);

  const setLiveUpdationAttendanceHeader = useSetRecoilState(liveUpdationAttendanceAtom);


  const socket = useRef(null);


  const liveUpdationAttendance = useRecoilValue(
    liveUpdationAttendanceAtom
  );

  useEffect(() => {
    socket.current = io(configKeys.SOCKET_URL);

    return () => {
      if (socket.current) {
        socket.current.disconnect();
      }
    };
  }, []);



  useEffect(() => {
    if (socket.current && liveUpdationAttendance.data) {
      console.log("data from socket", liveUpdationAttendance)
      socket.current.emit(
        "attendance-updation",
        liveUpdationAttendance
      );
    }
  }, [liveUpdationAttendance]);


  // Fixed: Define reload as a function instead of a constant assignment
  const reload = () => setFlag((prev) => !prev);

  const checkTodayPunchInStatus = async () => {
    try {
      const res = await baseURL.post("/attendance/checkTodayPunchInStatus");

      setIsPunchedIn(res.data.isPunchedIn);
    } catch (error) {
      console.error("Error checking punch-in status:", error);
    }
  };

  const checkTodayPunchOutStatus = async () => {
    try {
      const res = await baseURL.post("/attendance/checkTodayPunchOutStatus");

      // Fixed: Check res.data.status instead of res.status
      setIsPunchedOut(res.data.isPunchedOut);
    } catch (error) {
      console.error("Error checking punch-out status:", error);
    }
  };

  useEffect(() => {
    const checkStatus = async () => {
      setPageLoading(true);
      await Promise.all([
        checkTodayPunchInStatus(),
        checkTodayPunchOutStatus(),
      ]);
      setPageLoading(false);
    };

    checkStatus();
  }, [flag]); // Added flag to dependency array to trigger refresh

  const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by your browser"));
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          reject(error);
        },
        { enableHighAccuracy: true }
      );
    });
  };

  const handlePunchIn = async () => {
    setButtonLoading(true);
    try {
      const currentLocation = await getCurrentLocation();
      const location = { latitude: "11.256866737745847", longitude: "75.77631641095306" }


      const punchInResponse = await baseURL.post(
        "/attendance/punchInUser",
        currentLocation
      );


     
      setLiveUpdationAttendanceHeader({ type: "punchIn", data: punchInResponse.data.punchInRecord })

      setLocation(currentLocation);
      if (punchInResponse.data.message) {
        toast.success(punchInResponse.data.message);


      }




      reload(); // Call the reload function instead of directly setting state
    } catch (err) {
      toast.error(err.response.data.error);
      console.error("Error during punch-in:", err);
    } finally {
      setButtonLoading(false);
    }
  };

  const handlePunchOut = async () => {
    setButtonLoading(true);
    try {
      const currentLocation = await getCurrentLocation();
      const location = { latitude: "11.256866737745847", longitude: "75.77631641095306" }


      const punchOutResponse = await baseURL.post(
        "/attendance/punchOutUser",
        currentLocation
      );
      setLiveUpdationAttendanceHeader({ type: "punchOut", data: punchOutResponse.data.punchOutRecord })


      setLocation(currentLocation);
      if (punchOutResponse.data.message) {
        toast.success(punchOutResponse.data.message);
      }

      reload(); // Call the reload function instead of directly setting state
    } catch (err) {
      toast.error(err.response.data.error);
      console.error("Error during punch-out:", err);
    } finally {
      setButtonLoading(false);
    }
  };

  if (pageLoading) {
    return <Loader />;
  }

  return (
    <div className=" w-full h-[calc(100vh)]  overflow-x-hidden overflow-y-hidden">
      {/* <AttendanceSummary /> */}
      <MyAttendance />

      {isPunchedIn === false ? (
        <div
          className="w-full fixed inset-x-0 bottom-20 mx-auto flex justify-center z-50"
          onClick={handlePunchIn}
        >
          <PunchInButton buttonLoading={buttonLoading} />
        </div>
      ) : /* Then check if punch in is pending */
        isPunchedIn === "pending" ? (
          <div
            className="w-full fixed inset-x-0 bottom-24 mx-auto flex justify-center z-50"
            onClick={handlePunchOut}
          >
            <PendingButton />
          </div>
        ) : /* If punched in (true), check punch out status */
          isPunchedIn === "true" ? (
            /* If not punched out, show punch out button */
            isPunchedOut === false ? (
              <div
                className="w-full fixed inset-x-0 bottom-24 mx-auto flex justify-center z-50"
                onClick={handlePunchOut}
              >
                <PunchOutButton buttonLoading={buttonLoading} />
              </div>
            ) : /* If punch out is pending */
              isPunchedOut === "pending" ? (
                <div
                  className="w-full fixed inset-x-0 bottom-24 mx-auto flex justify-center z-50"
                  onClick={handlePunchOut}
                >
                  <PendingButton />
                </div>
              ) : /* If successfully punched out */
                isPunchedOut === true ? null : null
          ) : null}
    </div>
  );
};

export default UserAttendance;
