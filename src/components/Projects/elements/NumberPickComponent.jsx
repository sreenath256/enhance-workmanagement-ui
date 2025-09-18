import { useEffect, useRef, useState } from "react";
import { BiPlus } from "react-icons/bi";
import {
  permittedHeadersAtom,
  projectHeadersAtom,
} from "../../../recoil/atoms/projectAtoms";
import { Slider, Typography, Box } from "@mui/material";
import { useRecoilValue } from "recoil";

export const NumberPickComponent = ({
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
  const [position, setPosition] = useState("bottom"); // 'top' or 'bottom'
  const dropdownRef = useRef(null);
  const popupRef = useRef(null);
  const headers = useRecoilValue(projectHeadersAtom);
  const buttonWidth = headers.find(
    (header) => header.key === headerType
  )?.width;
  const permittedHeaders = useRecoilValue(permittedHeadersAtom);

  const isNotAllowed = permittedHeaders?.some(
    (head) => head.key === headerType
  );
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

  useEffect(() => {
    setCurrentOption(currentValue);
    setCurrentColor(
      valueGroup?.length
        ? valueGroup.find((single) => single.option === currentValue)?.color
        : ""
    );
  }, [currentValue]);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Check available space and set position
  useEffect(() => {
    if (isOpen && dropdownRef.current && popupRef.current) {
      const dropdownRect = dropdownRef.current.getBoundingClientRect();
      const popupHeight = popupRef.current.offsetHeight;
      
      // Check if there's enough space at the bottom
      const spaceBelow = window.innerHeight - dropdownRect.bottom;
      const spaceAbove = dropdownRect.top;
      
      // Set position based on available space
      if (spaceBelow >= popupHeight || spaceBelow >= spaceAbove) {
        setPosition("bottom");
      } else {
        setPosition("top");
      }
    }
  }, [isOpen]);

  const openOptionModal = () => {
    addOptionModalToggle(headerType);
  };

  const changeOption = (option) => {
    setCurrentOption(option.option);
    setCurrentColor(option.color);
    setIsOpen(false); // Close the dropdown after selection
    updateSubTaskOption(headerType, option.option);
  };

  const handleSliderChange = (event, newValue) => {
    setCurrentOption(newValue.toString());
    updateSubTaskOption(headerType, newValue);
  };

  const getPriorityColor = (priority) => {
    if (priority <= 2) return "#cd0000"; // Bright Red (Danger)
    if (priority <= 4) return "#ff4000"; // Orange (High Warning)
    if (priority <= 6) return "#d6cf02"; // Yellow (Neutral)
    if (priority <= 8) return "#b3dd4b"; // Lime Green (Low Warning)
    if (priority <= 10) return "#d6cf02";

    switch (priority.toLowerCase()) {
      case "critical":
        return "#cd0000 ";
      case "high":
        return "#ff4000 ";
      case "normal":
        return "#28c900 ";
      case "medium":
        return "#d6cf02 ";
      default:
        return "#d6cf02 ";
    }
  };

  return (
    <td
      onClick={toggleDropdown}
      ref={dropdownRef}
      style={{ backgroundColor: getPriorityColor(currentOption) }}
      className={`${classes} relative cursor-pointer capitalize text-white text-nowrap text-center w-36`}
    >
      {currentOption}
      {isOpen && (
        <div
          ref={popupRef}
          className={`z-20 absolute ${
            false ? "top-full" : "bottom-full"
          } left-0 p-2 rounded bg-white text-black shadow-xl border w-36 md:w-96`}
        >
          <div className="text-center w-full cursor-pointer text-sm flex justify-center items-center flex-col md:flex-row gap-2 flex-wrap">
            <Box sx={{ padding: 2, textAlign: "center", width: "100%" }}>
              <Typography variant="body2">Priority: {currentOption}</Typography>
              <Slider
                value={Number(currentOption)}
                onChange={handleSliderChange}
                step={1}
                min={1}
                max={10}
                valueLabelDisplay="auto"
                aria-labelledby="priority-slider"
                disabled={!isAccess}
                sx={{ width: "100%", margin: "" }}
                marks={[
                  { value: 1, label: "1" },
                  { value: 2, label: "2" },
                  { value: 3, label: "3" },
                  { value: 4, label: "4" },
                  { value: 5, label: "5" },
                  { value: 6, label: "6" },
                  { value: 7, label: "7" },
                  { value: 8, label: "8" },
                  { value: 9, label: "9" },
                  { value: 10, label: "10" },
                ]}
              />
            </Box>
          </div>
        </div>
      )}
    </td>
  );
};