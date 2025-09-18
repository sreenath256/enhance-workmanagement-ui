import "./App.css";
import { ScrollToTop } from "react-router-scroll-to-top";
// import { motion } from "framer-motion";
import { lazy, Suspense, useEffect, useState } from "react";
import { createBrowserRouter, RouterProvider, Outlet, useNavigate, useLocation } from "react-router-dom";
import { Sidebar, Topbar } from "./components";
import { tokenAtom, userDataAtom } from "./recoil/atoms/userAtoms";
import { useRecoilState, useRecoilValue } from "recoil";
import { configKeys } from "./api/config";
import { fetchActiveBanner } from "./api/apiConnections/userConnections";
import { activeBannerAtom } from "./recoil/atoms/settingsAtom";
import AttendanceDashboard from "./pages/AttendanceDashboard";
import Loader from "./components/Loader/Loader";
import IndivitualAttendance from "./pages/IndivitualAttendance";
import ForgotPassword from "./pages/ForgotPassword";
import Bottombar from "./components/Navigation/Bottombar";
import baseURL from "./api/baseURL";
import PunchInRequiredPopup from "./components/Attendance/PunchInRequiredPopup";
import 'react-loading-skeleton/dist/skeleton.css'

// const AttendanceDashBoard = lazy(() => import("./pages/AttendanceDashboard"));
const ClientWorks = lazy(() => import("./pages/ClientWorks"));
const Clients = lazy(() => import("./pages/Clients"));
const Home = lazy(() => import("./pages/Home"));
const MyWorks = lazy(() => import("./pages/MyWorks"));
const TodaysWork = lazy(() => import("./pages/TodaysWork"));
const Work = lazy(() => import("./pages/Work"));
const Profile = lazy(() => import("./pages/Profile"));
const Settings = lazy(() => import("./pages/Settings"));
const SignInSignUp = lazy(() => import("./pages/SignInSignUp"));
const Projects = lazy(() => import("./pages/Projects"));
const UserPermissions = lazy(() => import("./pages/UserPermissions"));
const Error = lazy(() => import("./pages/ErrorPage"));
const AllReminders = lazy(() => import("./pages/AllReminders"));
const Reminders = lazy(() => import("./pages/Reminders"));
const Billing = lazy(() => import("./components/Billings/BillindList"));
const ClientsCalendar = lazy(() => import("./pages/CalendarPage"));
const AdPerformance = lazy(() => import("./pages/AdPerformance"));


const Layout = () => {
  const [activeBanner, setActiveBanner] = useRecoilState(activeBannerAtom);
  const [punchInStatus, setPunchInStatus] = useState({
    loading: true,
    isPunchedIn: false
  });
  const [isWorkingHours, setIsWorkingHours] = useState(false);
  const location = useLocation();
  const userRole = "user"; // Replace with your actual role check
  const user = useRecoilValue(userDataAtom);

  const getActiveBanner = async () => {
    const response = await fetchActiveBanner();
    if (response?.status) {
      setActiveBanner(response.data);
    }
  };

  const checkTodayPunchInStatus = async () => {
    try {
      const res = await baseURL.post("/attendance/checkTodayPunchInStatus");
      setPunchInStatus({
        loading: false,
        isPunchedIn: res.data.isPunchedIn
      });
    } catch (error) {
      console.error("Error checking punch-in status:", error);
      setPunchInStatus(prev => ({
        ...prev,
        loading: false
      }));
    }
  };

  const checkWorkingHours = () => {
    const now = new Date();
    const hours = now.getHours();
    // Check if current time is between 9 AM (9) and 6 PM (18)
    setIsWorkingHours(hours >= 9 && hours < 18);
  };

  useEffect(() => {
    getActiveBanner();
    checkWorkingHours(); // Check immediately on mount

    // Set up interval to check every minute (optional)
    const interval = setInterval(checkWorkingHours, 60000);

    return () => clearInterval(interval); // Cleanup interval on unmount
  }, []);

  useEffect(() => {
    if (user && Object.keys(user).length > 0) {
      checkTodayPunchInStatus();
    }
  }, [user]);

  // Only show popup after loading completes and conditions are met
  const shouldShowPunchInPopup =
    !punchInStatus.loading &&
    user.role !== "roleAdmin" &&
    !punchInStatus.isPunchedIn &&
    !location.pathname.startsWith("/profile") &&
    !location.pathname.startsWith("/attendance") &&
    isWorkingHours;

  return (
    <>
      <ScrollToTop />
      {/* <img
        src={activeBanner.bannerURL}
        className="absolute -z-10 h-[calc(100vh-0.5rem)] md:h-[calc(100vh-0.5rem)] w-full object-cover opacity-100"
      /> */}
      <Topbar />
      <div className="flex  ">
        <div className="hidden lg:flex bg-gradient-to-b from-white to-[#ffffffcd]">
          <Sidebar />
        </div>

        {shouldShowPunchInPopup && (
          <PunchInRequiredPopup
            onRefresh={checkTodayPunchInStatus}
          />
        )}

        <div className="block lg:hidden z-[999]">
          <Bottombar />
        </div>

        <Outlet />
      </div>
    </>
  );
};



function App() {
  const token = useRecoilValue(tokenAtom);
  const user = useRecoilValue(userDataAtom);

  // const navigate = useNavigate();

  const [todaysTasksPermission, setTodaysTasksPermission] = useState(false);

  function checkTodaysTasksPermission(user) {
    if (user?.role === "roleAdmin") {
      return true;
    }
    return user?.permissions?.some((permission) =>
      permission.allowedPermissions.includes("todays-tasks")
    );
  }



  // useEffect(() => {
  //   console.log("User data from App.jsx", user);
  //   if (!user || Object.keys(user).length === 0) {
  //     localStorage.removeItem('token');
  //     // Use window.location instead of navigate
  //   }
  // }, [user]);


  useEffect(() => {

    setTodaysTasksPermission(checkTodaysTasksPermission(user));
  }, []);

  const router = createBrowserRouter([
    {
      path: "/",
      element: token && <Layout />,
      children: [
        {
          path: "/forgot-password",
          element: (
            <Suspense fallback={<Loader />}>
              <ForgotPassword />
            </Suspense>
          ),
        },
        {
          path: "/",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? <Home /> : <SignInSignUp />}
            </Suspense>
          ),
        },
        // {
        //   path: "/my-works",
        //   element: (
        //     <Suspense fallback={<Loader />}>
        //       {token ? <MyWorks /> : <SignInSignUp />}
        //     </Suspense>
        //   ),
        // },
        {
          path: "/clients",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? <Clients /> : <SignInSignUp />}
            </Suspense>
          ),
        },
        {
          path: "/attendance",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? <AttendanceDashboard /> : <SignInSignUp />}
            </Suspense>
          ),
        },
        {
          path: "/reminder",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? <AllReminders /> : <SignInSignUp />}
            </Suspense>
          ),
        },
        {
          path: "/billing",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? <Billing /> : <SignInSignUp />}
            </Suspense>
          ),
        },
        {
          path: "/reminders",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? <Reminders /> : <SignInSignUp />}
            </Suspense>
          ),
        },
        {
          path: "/attendance/:id",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? <IndivitualAttendance /> : <SignInSignUp />}
            </Suspense>
          ),
        },
        {
          path: "/clients-works",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? <ClientWorks /> : <SignInSignUp />}
            </Suspense>
          ),
        },
        {
          path: "/my-works",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? <Work /> : <SignInSignUp />}
            </Suspense>
          ),
        },
        {
          path: "/today-works",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? <TodaysWork /> : <SignInSignUp />}
            </Suspense>
          ),
        },

        {
          path: "/calendar",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? <ClientsCalendar /> : <SignInSignUp />}
            </Suspense>
          ),
        },
        {
          path: "/ad-performance",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? <AdPerformance /> : <SignInSignUp />}
            </Suspense>
          ),
        },

        {
          path: "/projects",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? <Projects /> : <SignInSignUp />}
            </Suspense>
          ),
        },
        {
          path: "/profile",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? <Profile /> : <SignInSignUp />}
            </Suspense>
          ),
        },
        {
          path: "/settings",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? <Settings /> : <SignInSignUp />}
            </Suspense>
          ),
        },
        {
          path: "/permissions",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? (
                user.role === configKeys.ADMIN_ROLE ? (
                  <UserPermissions />
                ) : (
                  <p className="grid place-content-center w-full h-screen">
                    Unauthorized access
                  </p>
                )
              ) : (
                <SignInSignUp />
              )}
            </Suspense>
          ),
        },
        {
          path: "*",
          element: (
            <Suspense fallback={<Loader />}>
              {token ? <Error /> : <SignInSignUp />}
            </Suspense>
          ),
        },
      ],
    },
  ]);

  return (
    <>
      <RouterProvider router={router} />
    </>
  );
}

export default App;
