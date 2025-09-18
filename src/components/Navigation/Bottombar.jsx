import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useRecoilState } from "recoil";
import { userDataAtom } from "../../recoil/atoms/userAtoms";
import {
  TbLayoutDashboard,
  TbAlertTriangleFilled,
  TbDots
} from "react-icons/tb";
import {
  BsPersonWorkspace,
} from "react-icons/bs";
import {
  MdOutlineToday,
  MdOutlinePeopleOutline,
} from "react-icons/md";
import { IoFingerPrint } from "react-icons/io5";
import { FaRegCalendarAlt } from "react-icons/fa";
import { HiOutlineSpeakerphone } from "react-icons/hi";


const navItems = [
  { path: "/", icon: TbLayoutDashboard, label: "Home", permission: null },
  { path: "/my-works", icon: BsPersonWorkspace, label: "My Work", permission: null },
  { path: "/today-works", icon: MdOutlineToday, label: "Today's Works", permission: "todays-tasks" },
  { path: "/attendance", icon: IoFingerPrint, label: "Attendance", permission: null },
  { path: "/billing", icon: TbAlertTriangleFilled, label: "Billings", permission: "billing" },
  { path: "/clients-works", icon: MdOutlinePeopleOutline, label: "Clients", permission: null },
  { path: "/calendar", icon: FaRegCalendarAlt, label: "Calendar", permission: "billing" },
  { path: "/ad-performance", icon: HiOutlineSpeakerphone, label: "Ad Performance", permission: "billing" },
];

const Bottombar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [user] = useRecoilState(userDataAtom);
  const [permissions, setPermissions] = useState({});
  const [showMore, setShowMore] = useState(false);
  const moreRef = useRef(null);

  const hasPermission = (permissionKey) => {
    if (!permissionKey) return true;
    if (user?.role === "roleAdmin") return true;
    return user?.permissions?.some(p => p.allowedPermissions.includes(permissionKey));
  };

  useEffect(() => {
    const initialPermissions = {};
    navItems.forEach(item => {
      if (item.permission) {
        initialPermissions[item.permission] = hasPermission(item.permission);
      }
    });
    setPermissions(initialPermissions);
  }, [user]);

  const handleNavigation = (path) => {
    navigate(path);
    setShowMore(false);
  };

  const NavButton = ({ item }) => {
    const isActive = pathname === item.path;
    const isAllowed = !item.permission || permissions[item.permission];
    if (!isAllowed) return null;

    return (
      <button
        onClick={() => handleNavigation(item.path)}
        className={`flex flex-col items-center text-xs transition-colors duration-200 ${isActive ? "text-maingreenhvr" : "text-gray-600"
          }`}
        aria-label={item.label}
      >
        <item.icon size={24} className="mb-1" />
      </button>
    );
  };

  const visibleItems = navItems.slice(0, 4);
  const moreItems = navItems.slice(4);

  // 🔻 Close "More" menu on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (moreRef.current && !moreRef.current.contains(event.target)) {
        setShowMore(false);
      }
    };

    if (showMore) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showMore]);

  return (
    <>
      <div className="fixed bottom-3 w-11/12 left-[50%] -translate-x-[50%] shadow-lg rounded-2xl bg-white border-t px-2 flex justify-around py-2 z-50">
        {visibleItems.map((item) => (
          <NavButton key={item.path} item={item} />
        ))}

        {/* Wrap button + menu in one div with the same ref */}
        <div ref={moreRef} className="relative">
          <button
            onClick={() => setShowMore((prev) => !prev)}
            className="flex flex-col items-center text-xs text-gray-600"
          >
            <TbDots size={24} className="mb-1" />
          </button>

          {showMore && (
            <div className="absolute bottom-12 -left-24 -translate-x-1/2 bg-white border shadow-lg rounded-xl px-4 py-3 z-50">
              <div className="flex gap-6">
                {moreItems.map((item) => {
                  const isAllowed = !item.permission || permissions[item.permission];
                  if (!isAllowed) return null;
                  return (
                    <button
                      key={item.path}
                      onClick={() => handleNavigation(item.path)}
                      className={`flex flex-col items-center text-xs ${pathname === item.path
                        ? "text-maingreenhvr"
                        : "text-gray-600"
                        }`}
                    >
                      <item.icon size={24} className="mb-1" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

    </>
  );
};

export default Bottombar;
