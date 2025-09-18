import { useNavigate } from "react-router-dom";
import { useRecoilValue, useSetRecoilState } from "recoil";
import { currentProjectNameAtom } from "../../recoil/atoms/projectAtoms";
import { BiDotsVerticalRounded } from "react-icons/bi";
import {
  Popover,
  PopoverContent,
  PopoverHandler,
} from "@material-tailwind/react";
import { useState } from "react";
import { userDataAtom } from "../../recoil/atoms/userAtoms";
import { Mainlogo } from "../../assets/";

export const SingleProject = ({ project, projectUpdationHandler, navigatePath }) => {
  const userData = useRecoilValue(userDataAtom);
  const setProjectName = useSetRecoilState(currentProjectNameAtom);
  const [openProjectOption, setOpenProjectOption] = useState(false); // start closed
  const navigate = useNavigate();


  // Handle right-click context menu
  const handleContextMenu = (e) => {
    e.preventDefault(); // Prevent default browser context menu
    // setContextMenuPosition({
    //   x: e.pageX,
    //   y: e.pageY,
    // });
    setOpenProjectOption(true); // Toggle popover
  };

  // Navigate to project page
  const navigation = () => {
    navigate(`${navigatePath}`, {
      state: { id: project._id, name: project.name },
    });
    setProjectName(project.name);
  };

  // Toggle popover
  const projectOpenHandler = () => {
    setOpenProjectOption((prev) => !prev);
  };

  // Handle option clicks
  const optionHandler = (type) => {
    projectUpdationHandler(type, { _id: project._id, name: project.name });
    setOpenProjectOption(false); // close popover
  };

  return (
    <div
      key={project._id}
      className="flex flex-row justify-between p-4 relative border-b border-gray-200 group hover:bg-gray-100 rounded-lg cursor-pointer transition duration-200"
      onClick={navigation} // click on project navigates
      onContextMenu={handleContextMenu} // right click opens options
    >
      {/* Popover for options */}
      <Popover
        open={openProjectOption}
        handler={projectOpenHandler}
        placement="bottom-end"
      >
        <PopoverHandler>
          <button
            className="outline-none absolute z-[9] right-2"
            onClick={(e) => {
              e.stopPropagation();
              projectOpenHandler();
            }}
            onMouseDown={(e) => {
              e.stopPropagation(); // Add this
            }}
          >
            {/* <BiDotsVerticalRounded className="w-5 h-5" /> */}
          </button>
        </PopoverHandler>

        <PopoverContent
          className="rounded p-1 flex flex-col gap-1"
          onClick={(e) => e.stopPropagation()} // prevent parent click
        >
          <p
            onClick={() => optionHandler("edit")}
            className="hover:bg-blue-gray-50 text-black px-2 py-1 cursor-pointer rounded transition duration-200"
          >
            Edit
          </p>
          <p
            onClick={() => optionHandler("remove")}
            className="hover:bg-blue-gray-50 text-black px-2 py-1 cursor-pointer rounded transition duration-200"
          >
            Remove
          </p>
          <p
            onClick={() => optionHandler("clone")}
            className="hover:bg-blue-gray-50 text-black px-2 py-1 cursor-pointer rounded transition duration-200"
          >
            Clone
          </p>
        </PopoverContent>
      </Popover>

      {/* Project Icon */}
      <div className="flex items-center mb-4">
        <div className="h-12 w-12 p-1 rounded-lg flex justify-center items-center">
          <img src={Mainlogo} alt="logo" className="w-full rounded-lg" />
        </div>
        <div className="ml-3">
          <p className="font-semibold capitalize text-lg text-gray-900">
            {project.name}
          </p>
          <p className="text-sm text-gray-500">
            Total Tasks: {project?.totalTaskCount}
          </p>
          <p className="text-sm text-red-500">
            Pending Tasks: {project?.pendingTaskCount}
          </p>
        </div>
      </div>

      {/* Arrow / Navigation Icon */}
      <div className="mt-auto flex items-center justify-between h-full">
        <button className="text-gray-400 group-hover:text-maingreenhvr">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2"
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 12h14M12 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};
