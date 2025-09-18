import React, { useEffect, useRef, useState } from "react";
import { BiPlus } from "react-icons/bi";
import { updateStatus } from "../../api/apiConnections/projectConnections";
import { useSetRecoilState } from "recoil";
import { liveUpdationStatusPriorityAtom } from "../../recoil/atoms/liveUpdationAtoms";
import ClipLoader from "react-spinners/ClipLoader";

const SelectDropDown = ({ userData, subTask, currentValue, valueGroup }) => {
    const [currentOption, setCurrentOption] = useState("");
    const [currentColor, setCurrentColor] = useState("");
    const [isOpen, setIsOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)


    const setLiveUpdationStatusPriority = useSetRecoilState(
        liveUpdationStatusPriorityAtom
    );
    ;

    const dropdownRef = useRef(null); // Reference for dropdown container

    useEffect(() => {
        setCurrentOption(currentValue);
        setCurrentColor(
            valueGroup?.find((single) => single.option === currentValue)?.color || ""
        );
    }, [currentValue, valueGroup]);

    // Event listener for clicks outside the dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen]);

    const toggleDropdown = () => {
        setIsOpen(true);
    };


    const updateSubTaskOption = async (option) => {
        const res = await updateStatus("123", subTask._id, option);
        setLiveUpdationStatusPriority({
            projectId: res.projectId,
            taskId: subTask.taskId,
            subTaskId: subTask._id,
            field: "status",
            value: option,
            notification: {
                ...res.notification,
                assignerName: userData.userName,
                assignerImg: userData.profilePhotoURL,
            },
        });
    }


    const changeOption = async (option) => {
        try {
            setIsLoading(true)
            await updateSubTaskOption(option.option);
            setCurrentOption(option.option);
            setCurrentColor(option.color);
        } catch (err) {
            console.log(err)
        } finally {
            setIsOpen(false); // Close after selection
            setIsLoading(false)

        }
    };

    return (
        <>
            {/* Clickable Cell */}
            <td
                onClick={toggleDropdown}
                style={{ backgroundColor: currentColor }}
                className="border border-blue-gray-200 relative cursor-pointer capitalize text-white text-nowrap text-center w-36"
            >
                {currentOption}
                {isOpen && (
                    <div className="fixed inset-0 z-50 flex items-center cursor-default justify-center bg-black bg-opacity-50">
                        <div
                            ref={dropdownRef} // Attach ref to the dropdown container
                            className="bg-white  p-4 rounded-lg shadow-xl w-96 max-w-full relative"
                        >
                            {/* <button
                                onClick={() => setIsOpen(false)}
                                className="absolute top-2 right-2 text-gray-600 hover:text-black"
                                >
                                ✖
                                </button> */}

                            {/* Options */}
                            <div className="text-center  text-sm flex justify-center items-center flex-col md:flex-row gap-2 flex-wrap">
                                {valueGroup?.map((options, index) => (
                                    <div
                                        onClick={() => changeOption(options)}
                                        style={{ backgroundColor: options.color }}
                                        className="text-white capitalize cursor-pointer hover:bg-opacity-80 rounded min-w-32 px-2 py-1.5"
                                        key={index}
                                    >
                                        {options.option }
                                    </div>
                                ))}
                            </div>
                            {
                                isLoading ?
                                    <div className="absolute w-full h-full flex items-center justify-center bg-gray-600  opacity-50 top-0 left-0">

                                        <ClipLoader />
                                    </div>
                                    : ""
                            }
                        </div>
                    </div>
                )}
            </td>

            {/* Full-Screen Dropdown Modal */}

        </>
    );
};

export default SelectDropDown;
