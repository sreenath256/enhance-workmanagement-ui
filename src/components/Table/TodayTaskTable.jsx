import React, { useEffect, useState, useRef } from "react";
import baseURL from "../../api/baseURL";
import dayjs from "dayjs";
import { getAllStatusOptions, updatePriority } from "../../api/apiConnections/projectConnections";
import { useRecoilValue, useSetRecoilState } from "recoil";
import { liveUpdationStatusPriorityAtom } from "../../recoil/atoms/liveUpdationAtoms";
import { userDataAtom } from "../../recoil/atoms/userAtoms";
import SelectDropDown from "../DropDowns/SelectDropDown";
import Dialog from "@mui/material/Dialog";
import ChatBox from "../Chat/ChatBox";
import { TbAlertSquareRoundedFilled, TbSquareRoundedCheckFilled } from "react-icons/tb";
import { DatePicker, Space } from "antd";
import DueDateCell from "./DueDateCell";




const TodayTaskTable = ({ valueGroup, task, setTask, selectedProject, noUserProject }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [sortedData, setSortedData] = useState([])

  const [chats, setChats] = useState([]);

  const userData = useRecoilValue(userDataAtom);

  const [activePriorityTaskId, setActivePriorityTaskId] = useState(null);
  const [popupPosition, setPopupPosition] = useState({ top: 0, left: 0 });
  const popupRef = useRef(null);
  const cellRef = useRef({});
  const [selectedSubtask, setSelectedSubtask] = useState([])

  const [selectedDate, setSelectedDate] = useState(null);





  const setLiveUpdationStatusPriority = useSetRecoilState(
    liveUpdationStatusPriorityAtom
  );




  const { personId, tasks } = task;




  useEffect(() => {
    try {
      if (Array.isArray(tasks)) {
        const sorted = [...tasks].sort((a, b) => {
          const getPriorityValue = (val) =>
            val === 'normal' ? Infinity : Number(val);

          return getPriorityValue(a.priority) - getPriorityValue(b.priority);
        });

        setSortedData(sorted);
      }
    } catch (err) {
      console.error('Error sorting tasks:', err);
    }
  }, [tasks]);



  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const res = await baseURL.get(`/user/getSingleUser/${personId}`);
        setUser(res.data.data);
      } catch (err) {
        console.log(err);
      } finally {
        setIsLoading(false);
      }
    };



    fetchData();

    // Close popup when clicking outside
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setActivePriorityTaskId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [personId]);

  const handleClose = () => {
    setShowChat(false);
  };


  const getPriorityColor = (priority) => {
    if (priority <= 2) return "bg-[#cd0000] text-white";
    if (priority <= 4) return "bg-[#ff4000] text-white";
    if (priority <= 6) return "bg-[#d6cf02] text-white";
    if (priority <= 8) return "bg-[#b3dd4b] text-white";
    if (priority <= 10) return "bg-[#28c900] text-white";

    switch (priority.toLowerCase()) {
      case "critical":
        return "bg-[#cd0000] text-white";
      case "high":
        return "bg-[#ff4000] text-white";
      case "normal":
        return "bg-[#28c900] text-white";
      case "medium":
        return "bg-[#d6cf02] text-white";
      default:
        return "bg-gray-400 text-white";
    }
  };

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

  const handlePriorityClick = (taskId, event) => {
    event.stopPropagation();
    setActivePriorityTaskId(taskId);
  };

  const handlePriorityChange = async (taskId, newPriority) => {
    try {
      // API call to update the priority
      const res = await updatePriority("123", taskId, newPriority)


      if (res.status) {

        setTask(prevState =>
          prevState.map(person => ({
            ...person,
            tasks: person.tasks?.map(task =>
              task._id === selectedSubtask._id
                ? { ...task, priority: newPriority }  // Update priority
                : task
            )
          }))
        );

        // setTask(prevState => ({
        //   ...prevState,

        //   result: prevState.result.map(person => ({
        //     ...person,
        //     tasks: person.tasks.map(task =>
        //       task._id === taskId ? { ...task, priority: newPriority } : task
        //     )
        //   }))

        // }));



        setLiveUpdationStatusPriority({
          projectId: res.projectId,
          taskId: selectedSubtask.taskId,
          subTaskId: taskId,
          field: "priority",
          value: newPriority,
          notification: {
            ...res.notification,
            assignerName: userData.userName,
            assignerImg: userData.profilePhotoURL,
          },
        });

      }



      // Update the task in the local state (you might want to refetch tasks or update the local state)
      // For demo purposes, just logging and closing the popup
      setActivePriorityTaskId(null);
    } catch (err) {
      console.error("Error updating priority:", err);
    }
  };

  const PrioritySlider = ({ taskId, currentPriority }) => {
    const [sliderValue, setSliderValue] = useState(currentPriority);

    return (
      <>

        {/* Full-screen semi-transparent overlay */}
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 backdrop-blur-sm flex items-center justify-center">
          {/* Popup container */}
          <div
            ref={popupRef}
            className="relative z-50 bg-white shadow-xl rounded-lg p-6 w-96 mx-auto"
            style={{
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
              border: '1px solid #e5e7eb'
            }}
          >
            {/* Close button in top right */}
            <button
              onClick={() => setActivePriorityTaskId(null)}
              className="absolute -top-3 -right-3 bg-white rounded-full p-2 hover:bg-gray-100 shadow-md"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>

            <h3 className="text-gray-800 font-semibold text-center text-xl mb-5">Update Priority</h3>

            <div className="mb-5">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>High</span>
                <span>Low</span>
              </div>

              <div className="relative h-10">
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={sliderValue}
                  onChange={(e) => setSliderValue(parseInt(e.target.value))}
                  className="w-full h-3 mt-3 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  style={{
                    backgroundImage: `linear-gradient(to right, #cd0000 0%, #ff4000 20%, #d6cf02 40%, #b3dd4b 60%, #28c900 80%, #28c900 100%)`
                  }}
                />

                {/* Markers */}
                <div className="flex justify-between w-full absolute -bottom-1 px-0 ">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((val) => (
                    <div
                      key={val}
                      className={`h-3 w-0.5 ${val <= sliderValue ? 'bg-gray-700' : 'bg-gray-300'}`}
                    ></div>
                  ))}
                </div>
              </div>

              <div className="flex justify-center my-5">
                <span className={`px-5 py-2 rounded-full text-lg font-medium capitalize ${getPriorityColor(sliderValue)}`}>
                  {sliderValue}
                </span>
              </div>
            </div>

            <button
              onClick={() => handlePriorityChange(taskId, sliderValue)}
              className="w-full py-3 bg-main hover:bg-[#de5361] text-white rounded-md font-medium transition"
            >
              Save
            </button>
          </div>
        </div>
      </>
    );
  };


  const handleChatOpen = async (taskId, task) => {

    try {
      const res = await baseURL.get(`/chat/getChatMessages/${taskId}/0`);
      setShowChat(true)
      setChats(res.data)
      setSelectedSubtask(task)
    } catch (err) {

    } finally {

    }
  }





  return (
    <>
      {
        showChat &&

        <ChatBox showModal={showChat} chats={chats} selectedSubtask={selectedSubtask} handleClose={handleClose} />
      }

      {tasks?.length !== 0 && (
        <div className="bg-[#ffffffcd] relative rounded-lg shadow-md p-6 h-full mb-5 break-inside-avoid-column">
          <div className="flex items-center mb-4">
            <img
              src={user.profilePhotoURL}
              alt={user.userName}
              className="w-10 h-10 rounded-full mr-3"
            />
            <h1 className="text-xl font-bold capitalize">{user.userName}</h1>
          </div>
          <div className="overflow-auto max-h-screen relative">
            <table className="bg-white min-w-full rounded-lg overflow-y-auto max-h-52 text-sm">
              <thead className="bg-gray-200">
                <tr>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Status
                  </th>

                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Client
                  </th>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Task
                  </th>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Due Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {sortedData?.map((task) => (
                  <tr key={task._id} className="hover:bg-gray-100">
                    <td className={`w-[10px] py-2 whitespace-nowrap capitalize ${getPriorityColor(task.priority)}`}>
                      <div
                        ref={(el) => (cellRef.current[task._id] = el)}
                        className="cursor-pointer px-2 py-1 rounded text-center"
                        onClick={(e) => {
                          setSelectedSubtask(task);
                          handlePriorityClick(task._id, e);
                        }}
                      >
                        {task.priority}
                      </div>
                    </td>
                    <SelectDropDown
                      userData={userData}
                      subTask={task}
                      valueGroup={valueGroup}
                      currentValue={task.status}
                    />

                    <td className="px-2 py-2 text-gray-900 capitalize truncate max-w-[120px]" onClick={() => handleChatOpen(task._id, task)}>
                      {task.client}
                    </td>

                    <td className="px-2 py-2 text-gray-900 capitalize truncate max-w-[150px]" onClick={() => handleChatOpen(task._id, task)}>
                      {task.task}
                    </td>

                    {/* <td className="px-2 py-2 whitespace-nowrap text-gray-900 capitalize" onClick={() => handleChatOpen(task._id, task)}>
                      {task?.dueDate ? dayjs(task.dueDate).format("DD-MMM-YYYY") : null}
                    </td> */}
                    <DueDateCell task={task} />
                  </tr>
                ))}
              </tbody>
            </table>

          </div>
          {activePriorityTaskId && (
            <PrioritySlider
              taskId={activePriorityTaskId}
              currentPriority={tasks.find(t => t._id === activePriorityTaskId)?.priority}
            />
          )}
        </div>
      )}

      {/* <Dialog
        open={showModal}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            height: "80vh",
            maxHeight: "80vh",
            m: 0,
            position: "fixed",
            top: "10%",
            borderRadius: 2,
          },
        }}
      >
        {selectedSubtask && (
          <>
            <AppBar position="relative" color="default" elevation={0}>
              <Toolbar sx={{ backgroundColor: "#f0f2f5" }}>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography
                    variant="subtitle1"
                    component="div"
                    sx={{ fontWeight: 600 }}
                    className="capitalize"
                  >
                    {selectedSubtask.task}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Due Date:{" "}
                    {dayjs(selectedSubtask.dueDate).format("DD-MMM-YYYY")}
                  </Typography>
                </Box>
                <IconButton
                  edge="end"
                  color="inherit"
                  onClick={handleClose}
                  aria-label="close"
                >
                  <CloseIcon />
                </IconButton>
              </Toolbar>
            </AppBar>
            <DialogContent
              sx={{
                backgroundColor: "#efeae2",
                p: 2,
                overflowY: "auto",
              }}
            >
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {selectedSubtask.chats.length === 0 ? (
                  <div className="text-center text-2xl">
                    <p>No Chats</p>
                  </div>
                ) : (
                  selectedSubtask.chats.map((chat) => (
                    <Box
                      key={chat._id}
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-start",
                        maxWidth: "80%",
                        bgcolor: "#fff",
                        p: 2,
                        borderRadius: 2,
                        boxShadow: 1,
                      }}
                    >
                      <Box
                        sx={{ display: "flex", alignItems: "center", mb: 1 }}
                      >
                        <Avatar
                          src={
                            chat.sender.profilePhotoURL ?? "/avatar-icon.jpg"
                          }
                          sx={{
                            width: 30,
                            height: 30,
                            mr: 1,
                            bgcolor: "#128C7E",
                            fontSize: "12px",
                          }}
                        />

                        <Typography
                          variant="caption"
                          color="text.secondary"
                          className="capitalize"
                        >
                          {chat.sender.userName}
                        </Typography>
                      </Box>
                      <Typography variant="body2">{chat.message}</Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        alignSelf="flex-end"
                      >
                        {dayjs(chat.createdAt).format("DD-MMM-YYYY h:mm A")}
                      </Typography>
                    </Box>
                  ))
                )}
              </Box>
            </DialogContent>
          </>
        )}
      </Dialog> */}


    </>
  );
};

export default TodayTaskTable;