// components/Tabs.js
import React from "react";

export const Tabs = ({ children, className = "" }) => {
  return (
    <div className={`flex  w-full justify-center  mb-6 ${className}`}>
      {children}
    </div>
  );
};

export const Tab = ({ 
  children, 
  isActive, 
  onClick,
  className = "",
  activeClassName = "",
  inactiveClassName = ""
}) => {
  const baseClasses = "px-5 py-3 font-medium hover:scale-105  transition-all duration-200 focus:outline-none";
  
  return (
    <button
      className={`${baseClasses} ${className} ${
        isActive
          ? `bg-white border-t border-l border-r border-gray-200 text-blue-600 shadow-sm ${activeClassName}`
          : `bg-gray-100 text-gray-600 hover:bg-gray-200 ${inactiveClassName}`
      }`}
      onClick={onClick}
    >
      {children}
    </button>
  );
};