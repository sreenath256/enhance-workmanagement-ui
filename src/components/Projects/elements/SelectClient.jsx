import { useEffect, useRef, useState } from "react";
import { BiPlus } from "react-icons/bi";
import {
  permittedHeadersAtom,
  projectHeadersAtom,
} from "../../../recoil/atoms/projectAtoms";
import { useRecoilValue } from "recoil";
import { useNavigate } from "react-router-dom";

const SelectClient = ({
  currentValue,
  valueGroup,
  updateSubTaskOption,
  headerType,
  classes,
  isAdmin,
  addOptionModalToggle,
  projectPermitted,
}) => {
  const [currentOption, setCurrentOption] = useState("");
  const [currentColor, setCurrentColor] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState("bottom"); // Track position

  const dropdownRef = useRef(null);
  const tdRef = useRef(null);
  const headers = useRecoilValue(projectHeadersAtom);
  const buttonWidth = headers.find(
    (header) => header.key === headerType
  )?.width;
  const permittedHeaders = useRecoilValue(permittedHeadersAtom);

  const isNotAllowed = permittedHeaders?.some((head) => head.key === headerType);
  const navigate = useNavigate();
  const isAccess = isAdmin
    ? true
    : isNotAllowed
      ? projectPermitted?.allowedPermissions?.includes(headerType) ?? false
      : true;

  const toggleDropdown = () => {
    if (isAccess) {
      setIsOpen((previous) => !previous);
    }
  };

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsOpen(false);
    }
  };

  // Adjust dropdown position dynamically
  useEffect(() => {
    if (isOpen && dropdownRef.current && tdRef.current) {
      const dropdownRect = dropdownRef.current.getBoundingClientRect();
      const tdRect = tdRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      // Check space below
      if (tdRect.bottom + dropdownRect.height > viewportHeight) {
        setDropdownPosition("top"); // Show above
      } else {
        setDropdownPosition("bottom"); // Show below
      }
    }
  }, [isOpen]);

  useEffect(() => {
    setCurrentOption(currentValue);
    setCurrentColor(
      valueGroup?.length
        ? valueGroup.find((single) => single.option === currentValue)?.color
        : "#9C2800"
    );
  }, [currentValue]);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const openOptionModal = () => {
    navigate("/settings");
  };

  const changeOption = (option, event) => {
    event.stopPropagation();

    setCurrentOption(option.client);
    setCurrentColor(option.color);
    updateSubTaskOption(headerType, option.client);
    setIsOpen((prev) => !prev);
  };

  return (
    <td
      ref={tdRef}
      onClick={toggleDropdown}
      className={`${classes}  relative cursor-pointer capitalize text-black text-nowrap text-center w-36 hover:!bg-maingreen bg-white   `}
    >
      {currentOption}
      {isOpen && (
        <div
          ref={dropdownRef}
          className={`z-[9999] absolute p-2 rounded bg-white shadow-xl border w-52 md:w-96 ${dropdownPosition === "top" ? "bottom-full -mb-16" : "top-full mt-2"
            }`}
        >
          <div className="text-center cursor-pointer text-sm flex justify-center items-center flex-col md:flex-row gap-2 flex-wrap overflow-y-auto max-h-[300px]">
            {valueGroup?.map((options, index) => (
              <div
                key={index}
                onClick={(event) => changeOption(options, event)}
                className="text-black hover:bg-opacity-80 rounded min-w-32 px-2 py-1.5 bg-maingreen hover:bg-maingreenhvr"
              >
                {options.client}
              </div>
            ))}
          </div>
          <div
            onClick={openOptionModal}
            className="bg-gray-200 hover:bg-gray-300 text-blue-gray-700 rounded px-2 py-1.5 w-fit mx-auto mt-2"
          >
            <BiPlus className="w-4 h-4" />
          </div>
        </div>
      )}
    </td>
  );
};

export default SelectClient;
