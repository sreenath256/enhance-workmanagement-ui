import React from 'react'
import Dialog from "@mui/material/Dialog";
import { AppBar, Box, DialogContent, IconButton, Toolbar } from '@mui/material';
import Typography from "@mui/material/Typography";
import { Close as CloseIcon } from "@mui/icons-material";
import dayjs from "dayjs";
import Avatar from "@mui/material/Avatar";



const ChatBox = ({ showModal, handleClose, selectedSubtask, chats }) => {
    return (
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
                            {chats?.status === false ? (
                                <div className="text-center text-2xl">
                                    <p>No Chats</p>
                                </div>
                            ) : (
                                chats?.data?.map((chat) => (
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
                                                    chat.profilePhotoURL ?? "/avatar-icon.jpg"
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
                                                {chat.user}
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
    )
}

export default ChatBox
