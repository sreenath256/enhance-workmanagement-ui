import { Avatar } from "@mui/material";
import moment from "moment";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { BiDotsVerticalRounded } from "react-icons/bi";
import { CiFileOn } from "react-icons/ci";
import { MdContentCopy } from "react-icons/md";
import { MdCheck } from "react-icons/md"; // Add the "copied" icon
import { toast } from "react-toastify";
import { useRecoilValue } from "recoil";
import { userDataAtom } from "../../recoil/atoms/userAtoms";
import { FaLongArrowAltRight } from "react-icons/fa";
import { IoIosArrowRoundForward, IoMdArrowDropright } from "react-icons/io";



export const SingleChat = ({
  index,
  chatCount,
  singleMessage,
  userId,
  chatRef,
  downloadFile,
  removeChatConfirmation,
}) => {
  const editExpired =
    moment(singleMessage.createdAt).unix() <= moment().unix() - 600;

  const [openSingleChatOption, setOpenSingleChatOption] = useState(false);
  const [isCopied, setIsCopied] = useState(false); // State for copy icon
  const dropdownRef = useRef(null);
  const user = useRecoilValue(userDataAtom);

  const singleChatOptionHandler = useCallback(() => {
    setOpenSingleChatOption((prev) => !prev);
  }, []);

  const downLoadAFile = useCallback(() => {
    singleChatOptionHandler();
    downloadFile(singleMessage.url, singleMessage.message);
  }, [
    singleChatOptionHandler,
    downloadFile,
    singleMessage.url,
    singleMessage.message,
  ]);

  const handleClickOutside = useCallback((event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setOpenSingleChatOption(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [handleClickOutside]);

  const removeHandler = () => {
    removeChatConfirmation(singleMessage);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(singleMessage.message);
    setIsCopied(true); // Set copied state
    setTimeout(() => setIsCopied(false), 5000); // Reset after 5 seconds
  };

  function convertToLinks(text) {
    const urlRegex = /(https?:\/\/[^\s]+)/g;

    // Split the text by URLs
    const parts = text?.split(urlRegex).map((part, index) => {
      if (urlRegex.test(part)) {
        // Render links
        return (
          <a
            key={index}
            className="text-blue-800 hover:underline"
            href={part}
            target="_blank"
            rel="noopener noreferrer"
          >
            {part}
          </a>
        );
      }

      // Handle `</br>` and convert it to actual line breaks
      const lineParts = part.split("</br>").map((line, lineIndex) => (
        <React.Fragment key={`${index}-${lineIndex}`}>
          {line}
          {lineIndex < part.split("</br>").length - 1 && <br />}
        </React.Fragment>
      ));

      return lineParts;
    });

    return parts;
  }


  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "working on it":
        return "bg-[#ff8400] text-white";
      case "rework":
        return "bg-[#9e01b8] text-white";
      case "finalizing":
        return "bg-[#0d9f00] text-white";
      case "waiting for content":
        return "bg-[#007fc7] text-white";
      case "done":
        return "bg-[#7add2c] text-white";
      case "content done":
        return "bg-[#04e09e] text-white";
      case "waiting approval":
        return "bg-[#ff0090] text-white";
      case "not started":
        return "bg-[#dadada] text-white";
      default:
        return "bg-gray-400 text-white";
    }
  };

  const getPriorityColor = (priority) => {
    if (priority <= 2) return "bg-[#cd0000] text-white";
    if (priority <= 4) return "bg-[#ff4000] text-white";
    if (priority <= 6) return "bg-[#d6cf02] text-white";
    if (priority <= 8) return "bg-[#b3dd4b] text-white";
    if (priority <= 10) return "bg-[#d6cf02] text-white";

    switch (priority.toLowerCase()) {
      case "critical":
        return "bg-[#cd0000] text-white";
      case "high":
        return "bg-[#ff4000] text-white";
      case "normal":
        return "bg-[#28c900] text-white";
      case "medium":
        return "bg-[#d6cf02] text-white";
    }
  };

  return (
    <div
      ref={index === chatCount ? chatRef : null}
      className={` mb-2 p-1.5 space-y-1 pt-3 rounded-xl w-10/12 relative  ${userId === singleMessage.sender
        ? "self-end  bg-white "
        : "self-start  bg-[white] "
        }`}
    >

 
      <div className="flex justify-between gap-1 pb-1 items-center">
        <div className="flex pl-2 ">
          <img
            src={
              userId === singleMessage.sender
                ? user.profilePhotoURL ?? "/avatar-icon.jpg"
                : singleMessage.profilePhotoURL ?? "/avatar-icon.jpg"
            }
            sx={{
              width: 40,
              height: 40,
              mr: 1,
              bgcolor: "#128C7E",
              fontSize: "12px",
            }}
            varient="square"
            className="w-12 rounded-2xl"
          />
          <div className=" flex flex-col justify-around">
            <p className="px-2 text-black font-medium  max-w-36 whitespace-nowrap overflow-hidden overflow-ellipsis capitalize">
              {singleMessage.user}
            </p>
            <p
              className={`text-xs text-gray-500 px-2 ${userId === singleMessage.sender ? "text-right" : "text-right"
                }`}
            >
              {moment(singleMessage.createdAt).startOf("seconds").fromNow()}
            </p>
          </div>
        </div>
        <div className="relative">
          <BiDotsVerticalRounded
            onClick={singleChatOptionHandler}
            className="cursor-pointer w-5 h-5 text-gray-800"
          />

          {openSingleChatOption && (
            <div
              ref={dropdownRef}
              className="absolute top-4 right-1 bg-white flex flex-col justify-center items-center border z-10 p-1 shadow-lg rounded max-w-52"
            >
              <div className="w-full cursor-pointer">
                {!singleMessage.type ? (
                  userId === singleMessage.sender && (
                    <div>
                      {!editExpired && (
                        <p className="p-1 px-2 text-sm hover:bg-gray-200 rounded">
                          Edit
                        </p>
                      )}
                      <p
                        onClick={removeHandler}
                        className="p-1 px-2 text-sm hover:bg-gray-200 rounded"
                      >
                        Delete
                      </p>
                    </div>
                  )
                ) : (
                  <>
                    {userId === singleMessage.sender && (
                      <p
                        onClick={removeHandler}
                        className="p-1 px-2 text-sm hover:bg-gray-200 rounded"
                      >
                        Delete
                      </p>
                    )}

                    <p
                      onClick={downLoadAFile}
                      className="p-1 px-2 text-sm hover:bg-gray-200 rounded"
                    >
                      Download
                    </p>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      {singleMessage.type ? (
        singleMessage.type === "image" ? (
          <img
            className="max-w-48 sm:max-w-96 max-h-96 rounded-lg"
            src={singleMessage.url}
            alt="Image"
          />
        ) : (
          <div className="text-center w-full cursor-default">
            <CiFileOn className="w-8 h-8 mx-auto" />
            <p className="text-black px-2 text-wrap break-words max-w-48 sm:max-w-96">
              {singleMessage.message}
            </p>
          </div>
        )
      ) : singleMessage.typeOfChat === "status_update" ? (
        <div className="flex gap-2 p-3 items-center">
          <div className={`p-1 px-2 rounded-md capitalize ${getStatusColor(singleMessage.from)}`}>
            {singleMessage.from}
          </div>
          <IoIosArrowRoundForward size={30} />
          <div className={`p-1 px-2 rounded-md capitalize ${getStatusColor(singleMessage.to)}`}>
            {singleMessage.to}
          </div>
        </div>
      ) : singleMessage.typeOfChat === "priority_update" ? (
        <div className="flex gap-2 p-3">
          <div className={`p-1 px-2 rounded-md capitalize ${getPriorityColor(singleMessage.from)}`}>
            {singleMessage.from}
          </div>
          <IoIosArrowRoundForward size={30} />
          <div className={`p-1 px-2 rounded-md capitalize ${getPriorityColor(singleMessage.to)}`}>
            {singleMessage.to}
          </div>
        </div>
      ) : singleMessage.typeOfChat === "client_update" ? (
        <div>
          <p className="text-gray-800 px-2 text-wrap break-words max-w-48 sm:max-w-96">
            {convertToLinks(singleMessage.message)}
          </p>
          {singleMessage.from ? (
            <div className="flex gap-2 p-2">
              <div className="bg-gray-500 text-white p-1 px-2 rounded-md capitalize">
                {singleMessage.from || "Not Assigned"}
              </div>
              <IoIosArrowRoundForward size={30} />
              <div className="bg-gray-500 text-white p-1 px-2 rounded-md capitalize">
                {singleMessage.to}
              </div>
            </div>
          ) : (
            <div className="bg-gray-500 text-white ml-2 p-1 px-2 rounded-md capitalize max-w-32">
              {singleMessage.to}
            </div>
          )}
        </div>
      ) : (
        <div className="relative ">
          <p className="text-gray-800 px-2 text-wrap break-words max-w-48 sm:max-w-96">
            {convertToLinks(singleMessage.message)}
          </p>
        </div>
      )}

    </div>
  );
};
