import React from "react";
import { AiOutlineClockCircle } from "react-icons/ai";

const PendingButton = () => {
  return (
    <button
      disabled
      className="
        flex items-center justify-center gap-2
        w-full max-w-xs
        px-6 py-3
        rounded-full
        font-medium a-yellow-800
        bg-yellow-100
        cursor-not-allowed
        transition-all duration-200"
    >
      <AiOutlineClockCircle 
        size={20} 
        className="animate-spin duration-1000" 
      />
      Approval Pending
    </button>
  );
};

export default PendingButton;