import React, { useEffect, useState, useRef } from "react";
import {
  FaUser,
  FaClock,
  FaMapMarkerAlt,
  FaCheckCircle,
  FaCircle,
  FaKey,
  FaExternalLinkAlt,
  FaBell,
  FaMapPin,
  FaUserClock,
} from "react-icons/fa";
import { GiCheckMark } from "react-icons/gi";
import { HiMiniXMark } from "react-icons/hi2";
import baseURL from "../../api/baseURL";

const Requests = ({ refreshRequests, setRefreshRequests, setRefresh, punchInRequests, setPunchInRequests, punchOutRequests, setPunchOutRequests }) => {
  const [openAccessDialog, setOpenAccessDialog] = useState(false);
  const [openAproveDialog, setOpenAproveDialog] = useState(false);
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [showPunchInRecords, setShowPunchInRecords] = useState(true);

  // Add refs for the modal content
  const accessDialogRef = useRef(null);
  const approveDialogRef = useRef(null);
  const rejectDialogRef = useRef(null);

  // Format to: "Nov 20, 2024, 08:39 AM"
  const formatDateAndTime = (dateString) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const res = await baseURL.get("/attendance/getAllRequests");
        setPunchInRequests(res?.data?.data?.punchInRecords);
        setPunchOutRequests(res?.data?.data?.punchOutRecords);
      } catch (err) {
        console.log(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [refreshRequests]);

  // Modified useEffect for handling outside clicks
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Only handle Access Dialog outside clicks when confirmation dialogs are closed
      if (openAccessDialog &&
        !openAproveDialog &&
        !openRejectDialog &&
        accessDialogRef.current &&
        !accessDialogRef.current.contains(event.target)) {
          
        setOpenAccessDialog(false);
      }

      // Handle Approve Dialog
      if (openAproveDialog &&
        approveDialogRef.current &&
        !approveDialogRef.current.contains(event.target)) {
        setOpenAproveDialog(false);
      }

      // Handle Reject Dialog
      if (openRejectDialog &&
        rejectDialogRef.current &&
        !rejectDialogRef.current.contains(event.target)) {
        setOpenRejectDialog(false);
      }
    };

    // Add event listener when any modal is open
    if (openAccessDialog || openAproveDialog || openRejectDialog) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    // Cleanup the event listener
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openAccessDialog, openAproveDialog, openRejectDialog]);

  const handleOpen = () => setOpenAccessDialog(!openAccessDialog);

  const handleAcceptConfirmOpen = (request) => {
    setSelectedRequest(request);
    setOpenAproveDialog(true);
  };

  const handleRejectConfirmOpen = (request) => {
    setSelectedRequest(request);
    setOpenRejectDialog(true);
  };

  const handleAcceptRequest = async (e) => {
    if (e) e.stopPropagation();

    try {
      const res = await baseURL.post("/attendance/acceptRequest", {
        requestId: selectedRequest._id,
      });
      setRefresh((prev) => !prev);
    } finally {
      setRefreshRequests((prev) => !prev);
      setOpenAproveDialog(false);
      // Intentionally NOT closing the access dialog
    }
  };

  const handleRejectRequest = async (e) => {
    if (e) e.stopPropagation();

    try {
      const res = await baseURL.post("/attendance/rejectRequest", {
        requestId: selectedRequest._id,
      });
    } catch (err) {
      console.log(err);
    } finally {
      setRefreshRequests((prev) => !prev);
      setOpenRejectDialog(false);
      // Intentionally NOT closing the access dialog
    }
  };

  const handleCancelApprove = (e) => {
    e.stopPropagation();
    setOpenAproveDialog(false);
  };

  const handleCancelReject = (e) => {
    e.stopPropagation();
    setOpenRejectDialog(false);
  };

  const PunchInPendingCount = punchInRequests.filter(
    (r) => r.status === "pending"
  ).length;

  const PunchOutPendingCount = punchOutRequests.filter(
    (r) => r.status === "pending"
  ).length;

  const getGoogleMapsUrl = (latitude, longitude) => {
    return `https://www.google.com/maps?q=${latitude},${longitude}`;
  };

  // Simple split function
  const splitCoordinates = (coordinateString) => {
    const [latitude, longitude] = coordinateString
      .split(",")
      .map((coord) => coord.trim());
    return { latitude, longitude };
  };

  // Function to prevent click propagation
  const preventPropagation = (e) => {
    e.stopPropagation();
  };

  return (
    <div className="relative">
      {/* Access Request Button - Desktop */}
      <div className="hidden lg:block">
        <button
          className="flex items-center gap-2 bg-maingreen text-black py-2 px-5 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105"
          onClick={handleOpen}
        >
          <FaBell className="h-4 w-4 animate-pulse" />
          <span>Access Requests</span>
          {(PunchInPendingCount + PunchOutPendingCount) > 0 && (
            <span className="ml-1 bg-red-500 text-white h-6 w-6 rounded-full flex items-center justify-center text-xs font-semibold">
              {PunchInPendingCount + PunchOutPendingCount}
            </span>
          )}
        </button>
      </div>

      {/* Access Request Button - Mobile */}
      <div className="lg:hidden">
        <button
          className="flex items-center justify-center h-12 w-12 bg-maingreen text-black rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 relative"
          onClick={handleOpen}
        >
          <FaBell className="h-5 w-5" />
          {(PunchInPendingCount + PunchOutPendingCount) > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white h-6 w-6 rounded-full flex items-center justify-center text-xs font-semibold">
              {PunchInPendingCount + PunchOutPendingCount}
            </span>
          )}
        </button>
      </div>

      {/* Access Requests Dialog */}
      {openAccessDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900 bg-opacity-75 backdrop-blur-sm transition-all"
          onClick={preventPropagation} // Prevent clicks from reaching below layers
        >
          <div
            ref={accessDialogRef}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden border border-gray-100 transform transition-all"
            onClick={preventPropagation} // Prevent clicks from reaching the overlay
          >
            {/* Dialog Header */}
            <div className="bg-gradient-to-r bg-white px-6 py-4 text-black flex items-center justify-between">
              <div></div>
              <h2 className="text-xl font-semibold  flex items-center gap-2">
                <FaUserClock className="h-5 w-5" />
                Attendance Requests
              </h2>
              <button
                onClick={handleOpen}
                className="text-gray-500 hover:text-gray-700 focus:outline-none"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  ></path>
                </svg>
              </button>
            </div>

            {/* Tabs */}
            <div className="flex items-center p-1  bg-gray-100 mx-4 my-4 rounded-full">
              <button
                className={`flex-1 py-2 px-4 rounded-full font-medium text-sm transition-all flex items-center justify-center gap-2 ${showPunchInRecords
                  ? "bg-white text-indigo-700 shadow-md"
                  : "text-gray-600 hover:bg-white/50"
                  }`}
                onClick={() => setShowPunchInRecords(true)}
              >
                <FaCircle className={`h-2 w-2 ${PunchInPendingCount > 0 ? "text-green-500" : "text-gray-400"}`} />
                Punch In
                {PunchInPendingCount > 0 && (
                  <span className="ml-1 bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full text-xs">
                    {PunchInPendingCount}
                  </span>
                )}
              </button>
              <button
                className={`flex-1 py-2 px-4 rounded-full font-medium text-sm transition-all flex items-center justify-center gap-2 ${!showPunchInRecords
                  ? "bg-white text-indigo-700 shadow-md"
                  : "text-gray-600 hover:bg-white/50"
                  }`}
                onClick={() => setShowPunchInRecords(false)}
              >
                <FaCircle className={`h-2 w-2 ${PunchOutPendingCount > 0 ? "text-red-500" : "text-gray-400"}`} />
                Punch Out
                {PunchOutPendingCount > 0 && (
                  <span className="ml-1 bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full text-xs">
                    {PunchOutPendingCount}
                  </span>
                )}
              </button>
            </div>

            {/* Dialog Body */}
            <div className="flex-1 overflow-y-auto px-4 ">
              {isLoading ? (
                <div className="h-64 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                </div>
              ) : showPunchInRecords ? (
                punchInRequests.length === 0 ? (
                  <div className="h-64 flex flex-col justify-center items-center text-gray-500 gap-3">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-12 w-12 text-gray-300"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                      />
                    </svg>
                    <h3 className="text-lg font-medium">No punch in requests found</h3>
                    <p className="text-sm text-gray-400">All pending requests will appear here</p>
                  </div>
                ) : (
                  <div className="space-y-4 py-4 h-[400px] md:min-h-[400px] md:max-h-[600px]">

                    {punchInRequests.map((request) => (
                      <div
                        key={request._id}
                        className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden"
                      >
                        <div className="flex items-center p-4">
                          <div className="flex-shrink-0 mr-4">
                            <img
                              src={request?.userId?.profilePhotoURL}
                              className="h-14 w-14 rounded-full border-2 border-indigo-50 shadow-sm object-cover"
                              alt="User profile"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center">
                              <h3 className="text-lg font-normal text-gray-800 capitalize">
                                {request?.userId?.userName}
                              </h3>
                              <div className="ml-2 px-2 py-0.5 rounded-full hidden md:block text-xs font-medium bg-blue-50 text-blue-700">
                                Punch In
                              </div>
                            </div>
                            <div className="flex items-center font-normal text-xs md:text-sm text-nowrap mt-1  text-gray-500">
                              <FaClock className="mr-1 h-3 w-3" />
                              {formatDateAndTime(request?.punchInTime)}
                            </div>
                            <div className="flex items-center mt-1 text-sm">
                              <button
                                className="text-indigo-600 hover:text-indigo-800 font-normal flex items-center gap-1 group"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const { latitude, longitude } = splitCoordinates(
                                    request?.punchInLocation
                                  );
                                  window.open(
                                    getGoogleMapsUrl(latitude, longitude),
                                    "_blank"
                                  );
                                }}
                              >
                                <FaMapPin className="h-3 w-3" />
                                <span>View location</span>
                                <FaExternalLinkAlt className="h-2.5 w-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                              </button>
                            </div>
                          </div>
                          <div className="ml-4">
                            {request.status === "pending" ? (
                              <div className="flex  flex-col-reverse md:flex-row items-center gap-2">
                                <button
                                  className="p-2 rounded-full bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRejectConfirmOpen(request);
                                  }}
                                  title="Reject"
                                >
                                  <HiMiniXMark className="text-xl" />
                                </button>
                                <button
                                  className="p-2 rounded-full bg-green-50 text-green-500 hover:bg-green-100 transition-colors"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAcceptConfirmOpen(request);
                                  }}
                                  title="Approve"
                                >
                                  <GiCheckMark className="text-xl" />
                                </button>
                              </div>
                            ) : (
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-50 text-green-700">
                                <FaCheckCircle className="mr-1 h-3 w-3" />
                                Approved
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : punchOutRequests.length === 0 ? (
                <div className="h-64 flex flex-col justify-center items-center text-gray-500 gap-3">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-12 w-12 text-gray-300"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                    />
                  </svg>
                  <h3 className="text-lg font-medium">No punch out requests found</h3>
                  <p className="text-sm text-gray-400">All pending requests will appear here</p>
                </div>
              ) : (
                <div className="space-y-4 py-4 h-[400px] md:min-h-[400px] md:max-h-[600px]">
                  {punchOutRequests.map((request) => (
                    <div
                      key={request.id}
                      className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden"
                    >
                      <div className="flex items-center p-4">
                        <div className="flex-shrink-0 mr-4">
                          <img
                            src={request?.userId?.profilePhotoURL}
                            className="h-14 w-14 rounded-full border-2 border-indigo-50 shadow-sm object-cover"
                            alt="User profile"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center">
                            <h3 className="text-lg font-normal text-gray-800 capitalize">
                              {request?.userId?.userName}
                            </h3>
                            <div className="ml-2 px-2 py-0.5 hidden md:block rounded-full text-xs font-medium bg-orange-50 text-orange-700">
                              Punch Out
                            </div>
                          </div>
                          <div className="flex items-center  mt-1  font-normal text-xs md:text-sm text-nowrap text-gray-500">
                            <FaClock className="mr-1 h-3 w-3" />
                            {formatDateAndTime(request?.punchOutTime)}
                          </div>
                          <div className="flex items-center mt-1 text-sm">
                            <button
                              className="text-indigo-600 hover:text-indigo-800 font-normal flex items-center gap-1 group"
                              onClick={(e) => {
                                e.stopPropagation();
                                const { latitude, longitude } = splitCoordinates(
                                  request?.punchOutLocation
                                );
                                window.open(
                                  getGoogleMapsUrl(latitude, longitude),
                                  "_blank"
                                );
                              }}
                            >
                              <FaMapPin className="h-3 w-3" />
                              <span>View location</span>
                              <FaExternalLinkAlt className="h-2.5 w-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                          </div>
                        </div>
                        <div className="ml-4">
                          {request.status === "pending" ? (
                            <div className="flex flex-col-reverse md:flex-row items-center gap-2">
                              <button
                                className="p-2 rounded-full bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRejectConfirmOpen(request);
                                }}
                                title="Reject"
                              >
                                <HiMiniXMark className="text-xl" />
                              </button>
                              <button
                                className="p-2 rounded-full bg-green-50 text-green-500 hover:bg-green-100 transition-colors"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAcceptConfirmOpen(request);
                                }}
                                title="Approve"
                              >
                                <GiCheckMark className="text-xl" />
                              </button>
                            </div>
                          ) : (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-50 text-green-700">
                              <FaCheckCircle className="mr-1 h-3 w-3" />
                              Approved
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog - Approve */}
      {openAproveDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900 bg-opacity-75 backdrop-blur-sm"
          onClick={preventPropagation}
        >
          <div
            ref={approveDialogRef}
            className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden transform transition-all"
            onClick={preventPropagation}
          >
            <div className="bg-gradient-to-r from-green-400 to-green-600 px-6 py-4 text-white">
              <h3 className="text-lg font-medium">Confirm Approval</h3>
            </div>
            <div className="p-6">
              <div className="flex items-center mb-4">
                <div className="flex-shrink-0 mr-4">
                  <img
                    src={selectedRequest?.userId?.profilePhotoURL}
                    className="h-12 w-12 rounded-full border-2 border-gray-200"
                    alt="User profile"
                  />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Are you sure you want to approve</p>
                  <p className="font-medium text-gray-800 capitalize">{selectedRequest?.userId?.userName}'s request?</p>
                </div>
              </div>
              <p className="text-sm text-gray-500 mb-6">
                This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium text-sm transition-colors"
                  onClick={handleCancelApprove}
                >
                  Cancel
                </button>
                <button
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-sm transition-colors"
                  onClick={handleAcceptRequest}
                >
                  Approve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog - Reject */}
      {openRejectDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900 bg-opacity-75 backdrop-blur-sm"
          onClick={preventPropagation}
        >
          <div
            ref={rejectDialogRef}
            className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden transform transition-all"
            onClick={preventPropagation}
          >
            <div className="bg-gradient-to-r from-red-400 to-red-600 px-6 py-4 text-white">
              <h3 className="text-lg font-medium">Confirm Rejection</h3>
            </div>
            <div className="p-6">
              <div className="flex items-center mb-4">
                <div className="flex-shrink-0 mr-4">
                  <img
                    src={selectedRequest?.userId?.profilePhotoURL}
                    className="h-12 w-12 rounded-full border-2 border-gray-200"
                    alt="User profile"
                  />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Are you sure you want to reject</p>
                  <p className="font-medium text-gray-800 capitalize">{selectedRequest?.userId?.userName}'s request?</p>
                </div>
              </div>
              <p className="text-sm text-gray-500 mb-6">
                This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium text-sm transition-colors"
                  onClick={handleCancelReject}
                >
                  Cancel
                </button>
                <button
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium text-sm transition-colors"
                  onClick={handleRejectRequest}
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Requests;