import React, { useState, useEffect, useRef } from "react";
import { useRecoilState } from "recoil";
import { useNavigate, useLocation } from "react-router-dom";
import {
  MdOutlinePeopleOutline,
  MdOutlineToday,
} from "react-icons/md";
import {
  TbAlertTriangleFilled,
  TbLayoutDashboard,
} from "react-icons/tb";
import { BsPersonWorkspace } from "react-icons/bs";
import { FaRegCalendarAlt, FaChevronDown, FaChevronUp, FaTasks } from "react-icons/fa";
import { IoFingerPrint } from "react-icons/io5";

import { getAllProjects } from "../../api/apiConnections/projectConnections";
import { allProjectsAtom, currentProjectNameAtom } from "../../recoil/atoms/projectAtoms";
import { userDataAtom } from "../../recoil/atoms/userAtoms";
import { HiOutlineSpeakerphone } from "react-icons/hi";


const menuItems = [
  { path: "/", icon: TbLayoutDashboard, label: "Dashboard" },
  { path: "/my-works", icon: BsPersonWorkspace, label: "My Works" },
  {
    path: "/today-works",
    icon: MdOutlineToday,
    label: "Today Works",
    permission: "todays-tasks"
  },
  { path: "/clients-works", icon: MdOutlinePeopleOutline, label: "Clients" },
  { path: "/attendance", icon: IoFingerPrint, label: "Attendance" },
  { path: "/projects", icon: FaTasks, label: "Projects" },
  {
    path: "/billing",
    icon: TbAlertTriangleFilled,
    label: "Billings",
    permission: "billing"
  },
  {
    path: "/calendar",
    icon: FaRegCalendarAlt,
    label: "Calendar",
    permission: "billing"
  },
  {
    path: "/ad-performance",
    icon: HiOutlineSpeakerphone  ,
    label: "Ad Performance",
    permission: "billing"
  },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [showProjectsDropdown, setShowProjectsDropdown] = useState(false);
  const [projects, setProjects] = useRecoilState(allProjectsAtom);
  const [projectName, setProjectName] = useRecoilState(currentProjectNameAtom);
  const [user] = useRecoilState(userDataAtom);
  const [hoveredItem, setHoveredItem] = useState(null);
  const dropdownRef = useRef(null);
  const projectsButtonRef = useRef(null);

  const hasPermission = (permissionKey) => {
    if (user?.role === "roleAdmin") return true;
    return user?.permissions?.some(permission =>
      permission.allowedPermissions.includes(permissionKey)
    );
  };

  const fetchProjects = async () => {
    const response = await getAllProjects();
    if (response?.status) {
      setProjects(response.data);
    }
  };

  const handleNavigation = (path, data = {}) => {
    if (path === "/projects") {
      setProjectName(data.name);
      navigate(path, { state: { id: data._id, name: data.name } });
    } else {
      setProjectName("");
      navigate(path);
    }
    setShowProjectsDropdown(false);
  };

  const toggleProjectsDropdown = async () => {
    if (!showProjectsDropdown && projects.length === 0) {
      await fetchProjects();
    }
    setShowProjectsDropdown(!showProjectsDropdown);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if click is outside both dropdown and projects button
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        projectsButtonRef.current && !projectsButtonRef.current.contains(event.target)) {
        setShowProjectsDropdown(false);
      }
    };

    // Add when dropdown is open
    if (showProjectsDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showProjectsDropdown]);

  const MenuItem = ({ item }) => {
    const isActive = pathname === item.path;
    const hasPerm = !item.permission || hasPermission(item.permission);

    return (
      <div
        className="relative flex flex-col items-center"
        onMouseEnter={() => setHoveredItem(item.path)}
        onMouseLeave={() => setHoveredItem(null)}
        ref={item.path === "/projects" ? projectsButtonRef : null}
      >
        <div
          onClick={() => {
            if (item.path === "/projects") {
              toggleProjectsDropdown();
            } else if (hasPerm) {
              handleNavigation(item.path);
            }
          }}
          className={`
            flex gap-2 items-center p-2 rounded-md cursor-pointer
            transition-all duration-200 ease-in-out
            ${isActive ? "text-black bg-maingreen" : ""}
            ${!hasPerm ? "grayscale cursor-not-allowed opacity-50" : ""}
          `}
        >
          <item.icon size={25} className="flex-shrink-0 " />
          {item.path === "/projects" && (
            showProjectsDropdown ? <FaChevronUp size={12} className="mt-1" /> : <FaChevronDown size={12} className="mt-1" />
          )}
        </div>

        {/* Hover tooltip */}
        {hoveredItem === item.path && (
          <div className="absolute bottom-full mb-2 px-2 py-1 text-xs bg-gray-800 text-white rounded whitespace-nowrap">
            {item.label}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      {/* Projects dropdown (opens upward) */}
      {showProjectsDropdown && projects.length > 0 && (
        <div className="flex justify-center" ref={dropdownRef}>
          <div className="bg-white shadow-lg border-b border-gray-200 max-h-60 w-full max-w-md overflow-y-auto mb-1 rounded-md">
            {projects.map(project => (
              <div
                key={project._id}
                className={`
                  py-2 px-6 text-sm hover:bg-gray-100 cursor-pointer
                  transition-colors duration-150 capitalize
                  ${projectName === project.name ? "text-black font-medium bg-gray-200" : ""}
                `}
                onClick={() => handleNavigation("/projects", project)}
              >
                {project.name}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main navigation bar */}
      <div className="flex justify-center rounded-2xl mb-5 w-full max-w-2xl mx-auto bg-white shadow-lg border-t border-gray-200">
        <nav className="w-full">
          <ul className="flex justify-around items-center px-2 py-2">
            {menuItems.map(item => (
              (!item.permission || hasPermission(item.permission)) && (
                <li key={item.path} className="flex-1 flex justify-center">
                  <MenuItem item={item} />
                </li>
              )))}
          </ul>
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;