import React, { useState } from "react";
import dayjs from "dayjs";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import IconButton from "@mui/material/IconButton";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Avatar from "@mui/material/Avatar";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import { Close as CloseIcon } from "@mui/icons-material";

const ClientTasksTable = ({ data }) => {
  const [selectedSubtask, setSelectedSubtask] = useState(null);
  const [showModal, setShowModal] = useState(false);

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
      case "waiting for approval":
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
    if (priority <= 6) return "bg-[#28c900] text-white";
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
      default:
        return "bg-gray-400 text-white";
    }
  };

  const handleTaskClick = (task) => {
    setSelectedSubtask(task.subTasks);
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
  };

  // Function to get initials from email
  const getInitials = (email) => {
    return email.split("@")[0].substring(0, 2).toUpperCase();
  };

  return (
    <>
      <div className="mx-auto px-4 py-6  bg-[#ffffffcd] rounded-lg columns-1 2xl:columns-2 gap-5 scroll">
        {data.map((clientData, index) => (
          <div key={index} className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 capitalize">
              {clientData.clientName.length !== 0
                ? clientData.clientName
                : "Task without client name"}
            </h2>

            <div className="overflow-x-auto shadow-md">
              <table className="min-w-full bg-white">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Task Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ">
                      Subtask
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Due Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Priority
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {clientData?.tasks?.map((task) => (
                    <tr
                      key={task._id}
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => handleTaskClick(task)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 capitalize">
                        {task.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 capitalize max-w-52  truncate">
                        {task.subTasks.task}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {dayjs(task.subTasks.dueDate).format("DD-MMM-YYYY")}
                      </td>
                      <td
                        className={`px-6 py-4 whitespace-nowrap text-sm ${getStatusColor(
                          task.subTasks.status
                        )} `}
                      >
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize `}
                        >
                          {task.subTasks.status}
                        </span>
                      </td>
                      <td
                        className={`px-6 py-4 whitespace-nowrap text-sm ${getPriorityColor(
                          task.subTasks.priority
                        )}`}
                      >
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize `}
                        >
                          {task.subTasks.priority}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      <Dialog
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
                      <Typography variant="body2">{chat.message.split("</br>").map((line, index) => (
                        <React.Fragment key={index}>
                          {line}
                          <br />
                        </React.Fragment>
                      ))}</Typography>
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
      </Dialog>
    </>
  );
};

export default ClientTasksTable;
