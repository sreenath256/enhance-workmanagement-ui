import React, { useEffect, useRef, useState } from "react";
import baseURL from "../api/baseURL";
import { toast } from "react-toastify";
import Loader from "../components/Loader/Loader";
import TodayTaskTable from "../components/Table/TodayTaskTable";
import NoUserTasks from "../components/Table/NoUserTasks";
import { io } from "socket.io-client";
import { configKeys } from "../api/config";
import { getAllStatusOptions } from "../api/apiConnections/projectConnections";



const TodaysWork = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState([]);
  const [noUserProject, setNoUserProject] = useState([]);
  const [valueGroup, setValueGroup] = useState([])
  const [date, setDate] = useState("todayandprev")


  const socket = io(configKeys.SOCKET_URL);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const res = await baseURL.get(`/tasks/getProjectByPeople/${date}`);
        console.log("Date is ", date);
        console.log("Response from tasks by people:", res);
        if (res.data.status) {
          setSelectedProject(res.data.data.result);
          setNoUserProject(res.data.data.filteredNoUserTasks);
        } else {
          setSelectedProject([]);
          setNoUserProject([]);
        }
      } catch (err) {
        setSelectedProject([]);
        setNoUserProject([]);
        toast.error(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    // Setup socket connection
    if (!socket.current) {
      socket.current = io(configKeys.SOCKET_URL.trim(), {
        reconnectionAttempts: 5,          // Better error handling
        autoConnect: true,
        transports: ['websocket']         // Force WebSocket transport
      });
    }

    // Listen for subtask updates
    const handleSubtaskUpdate = (updatedData) => {
      console.log("Updating subtask:", updatedData, "Type:", updatedData.type);

      const allowedTypes = new Set(["status", "priority", "dueDate", "name", "assign", "remove"]);
      if (!updatedData?.subtask?._id || !allowedTypes.has(updatedData?.type)) return;

      // Prepare dates for comparison
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);

      const taskDueDate = updatedData.subtask.dueDate ? new Date(updatedData.subtask.dueDate) : null;
      if (taskDueDate) taskDueDate.setHours(0, 0, 0, 0);

      const hasDueDate = !!updatedData.subtask.dueDate;
      const isPastDue = taskDueDate ? taskDueDate < today : false;
      const isToday = taskDueDate ? taskDueDate.getTime() === today.getTime() : false;
      const isPrev = taskDueDate ? taskDueDate < today && !isToday : false; // Previous date (before today, not today)
      const isTomorrow = taskDueDate ? taskDueDate.getTime() === tomorrow.getTime() : false;
      const isCompleted = taskDueDate
        ? (taskDueDate.getTime() === today.getTime() || taskDueDate.getTime() === tomorrow.getTime())
          ? false // Due today or tomorrow → not completed
          : ["done", "posted"].includes(updatedData.subtask.status) // Check status for other dates
        : false; // No due date → assume not completed (adjust if needed)


      setSelectedProject(prevProjects => {
        if (!prevProjects) return prevProjects;

        return prevProjects.map(project => {
          // Check if the task is assigned to this person
          const isAssignedToThisPerson = updatedData.subtask.people.includes(project.personId);

          // Handle task removal
          if (updatedData.type === "remove") {
            return {
              ...project,
              tasks: project.tasks?.filter(t => t._id !== updatedData.subtask._id) || []
            };
          }

          // Determine if the task should be visible based on current date filter
          let shouldBeVisible = false;
          switch (date) {
            case "all":
              shouldBeVisible = true;
              break;
            case "today":
              shouldBeVisible = isToday && !isCompleted;
              break;
            case "tomorrow":
              shouldBeVisible = isTomorrow; // Show both completed and incomplete
              break;
            case "prev":
              shouldBeVisible = isPastDue && !isCompleted;
              break;
            case "todayandprev":
              shouldBeVisible = (isToday || isPrev) && !isCompleted;
              break;
            default:
              break;
          }

          // Handle task assignment changes
          if (updatedData.type === "assign") {
            const wasPreviouslyAssigned = project.tasks?.some(t => t._id === updatedData.subtask._id);

            // If task was removed from this person
            if (wasPreviouslyAssigned && !isAssignedToThisPerson) {
              return {
                ...project,
                tasks: project.tasks.filter(t => t._id !== updatedData.subtask._id)
              };
            }

            // If task was added to this person and should be visible
            if (isAssignedToThisPerson && !wasPreviouslyAssigned && shouldBeVisible) {
              return {
                ...project,
                tasks: [...(project.tasks || []), updatedData.subtask]
              };
            }

            return project;
          }

          // If task isn't assigned to this person, don't show it
          if (!isAssignedToThisPerson) return project;

          // Handle due date changes
          if (updatedData.type === "dueDate") {
            // If task should be visible with new due date, add it
            if (shouldBeVisible && !project.tasks?.some(t => t._id === updatedData.subtask._id)) {
              return {
                ...project,
                tasks: [...(project.tasks || []), updatedData.subtask]
              };
            }

            // If task shouldn't be visible with new due date, remove it
            if (!shouldBeVisible) {
              return {
                ...project,
                tasks: project.tasks?.filter(t => t._id !== updatedData.subtask._id) || []
              };
            }

            // Otherwise just update the task
            return {
              ...project,
              tasks: project.tasks?.map(t =>
                t._id === updatedData.subtask._id ? updatedData.subtask : t
              ) || []
            };
          }

          // Handle status changes
          if (updatedData.type === "status") {
            // If task is completed and we're in Today or Previous tab, remove it
            if (isCompleted && (date === "today" || date === "prev" || date === "todayandprev")) {
              return {
                ...project,
                tasks: project.tasks?.filter(t => t._id !== updatedData.subtask._id) || []
              };
            }

            // Otherwise just update the task
            return {
              ...project,
              tasks: project.tasks?.map(t =>
                t._id === updatedData.subtask._id ? updatedData.subtask : t
              ) || []
            };
          }

          // For all other updates, just update the task if it exists
          return {
            ...project,
            tasks: project.tasks?.map(t =>
              t._id === updatedData.subtask._id ? updatedData.subtask : t
            ) || []
          };
        });
      });
    };

    // Add listener
    socket.current.on("subtaskUpdated", handleSubtaskUpdate);

    // Cleanup on unmount (IMPORTANT!)
    return () => {
      if (socket.current) {
        socket.current.off("subtaskUpdated", handleSubtaskUpdate);
      }
    };

  }, [date]);


  useEffect(() => {
    const fetchData = async () => {

      try {
        const options = await getAllStatusOptions()
        if (options?.status) {
          setValueGroup(options.data);
        }
      } catch (err) {
        console.log(err)
      } finally {

      }
    }

    fetchData()
  }, [])


  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="p-1 w-full h-[calc(100vh)] pt-16 overflow-y-scroll pb-20 md:pb-20">
      <h1 className="text-xl md:text-2xl lg:text-3xl text-white pb-2">Todays Tasks</h1>
      <div className="flex gap-2 mb-4">
        <button onClick={() => setDate("all")} className={`px-4 py-2 rounded ${date === 'all' ? 'bg-maingreen text-black' : 'bg-gray-300'}`}>All</button>
        <button onClick={() => setDate("todayandprev")} className={`px-4 py-2 rounded ${date === 'todayandprev' ? 'bg-maingreen text-black' : 'bg-gray-300'}`}>Today & Previous</button>
        <button onClick={() => setDate("today")} className={`px-4 py-2 rounded ${date === 'today' ? 'bg-maingreen text-black' : 'bg-gray-300'}`}>Today</button>
        <button onClick={() => setDate("prev")} className={`px-4 py-2 rounded ${date === 'prev' ? 'bg-maingreen text-black' : 'bg-gray-300'}`}>Previous</button>
        <button onClick={() => setDate("tomorrow")} className={`px-4 py-2 rounded ${date === 'tomorrow' ? 'bg-maingreen text-black' : 'bg-gray-300'}`}>Tomorrow</button>
      </div>
      <div className="pb-0  no-scrollbar columns-1 lg:columns-2   w-full   ">
        {selectedProject && selectedProject.length != 0 ? (
          selectedProject.map((singleTask, index) => (
            <TodayTaskTable valueGroup={valueGroup} selectedProject={selectedProject} setTask={setSelectedProject} key={index} task={singleTask} />
          ))
        ) : (
          <h1 className="text-white">No works</h1>
        )}

        {/* {noUserProject?.length &&
          noUserProject?.map((singleTask, index) => (
            <NoUserTasks task={singleTask} key={index} />
          ))} */}
      </div>
    </div>
  );
};

export default TodaysWork;
