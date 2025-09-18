import React from "react";
import DotLoader from "react-spinners/DotLoader";
import { LogoLoader } from "../../assets";

const Loader = () => {
  return (
    <div className="w-full flex justify-center items-center h-screen bg-opacity-10 bg-black">
      <img src={LogoLoader} alt="" />
      {/* <DotLoader size={70} color="#AFFE00" /> */}
    </div>
  );
};

export default Loader;
