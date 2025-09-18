import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import baseURL from '../../api/baseURL';
import { startOfDay, endOfDay } from 'date-fns';
import { toast } from 'react-toastify';
import dayjs from 'dayjs'; // Add this import at the top of your file


const ClientCalendarModal = ({ client, date, onClose, onSave, setSubtaskSchedules, saveButtonLoading }) => {
    const [subtasks, setSubtasks] = useState([]);
    const [selectedSubtasks, setSelectedSubtasks] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const observer = useRef();

    // Fetch initial subtasks and scheduled subtasks
    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                setIsLoading(true);

                // Fetch first page of subtasks
                const res = await baseURL.get(`/subtasks/client`, {
                    params: {
                        client: client.client,
                        page: 1,
                        limit: 25,
                    }
                });

                console.log("Fetched subtasks:", res.data.data);
                const fetchedSubtasks = res.data.data || [];
                setSubtasks(fetchedSubtasks);
                setHasMore(fetchedSubtasks.length === 25);

                // Create date-only string for the selected date (YYYY-MM-DD)
                const dateStr = dayjs(date).format('YYYY-MM-DD');

                // Get schedule for the exact selected date
                const scheduleRes = await baseURL.get('/schedules', {
                    params: {
                        clientId: client._id,
                        startDate: dateStr,  // Send just the date without time
                        endDate: dateStr
                    }
                });

                if (scheduleRes.data.length > 0 && scheduleRes.data[0].subtasks) {
                    setSelectedSubtasks(scheduleRes.data[0].subtasks);
                }
            } catch (err) {
                console.error('Error fetching subtasks:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchInitialData();
    }, [client, date]);

    // Infinite scroll observer
    const lastSubtaskElementRef = useCallback(node => {
        if (isLoading) return;
        if (observer.current) observer.current.disconnect();

        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                setPage(prevPage => prevPage + 1);
            }
        });

        if (node) observer.current.observe(node);
    }, [isLoading, hasMore]);

    // Fetch more subtasks when page changes
    useEffect(() => {
        if (page === 1) return; // Skip initial load

        const fetchMoreSubtasks = async () => {
            try {
                setIsLoading(true);
                const res = await baseURL.get(`/subtasks/client`, {
                    params: {
                        client: client.client,  // Changed from client._id to client.client
                        page: page,
                        limit: 20,
                    }
                });

                const newSubtasks = res.data.data || [];
                setSubtasks(prev => [...prev, ...newSubtasks]);
                setHasMore(newSubtasks.length === 25);
            } catch (err) {
                console.error('Error fetching more subtasks:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchMoreSubtasks();
    }, [page, client.client]);  // Changed dependency from client._id to client.client

    const toggleSubtaskSelection = (subtask) => {
        setSelectedSubtasks(prev => {
            // Check if subtask is already selected by comparing _id
            const isAlreadySelected = prev.some(selected => selected._id === subtask._id);

            if (isAlreadySelected) {
                // Remove the subtask if already selected
                return prev.filter(selected => selected._id !== subtask._id);
            } else {
                // Add the subtask if not already selected
                return [...prev, subtask];
            }
        });
    };


    const handleClearAll = async () => {
        try {
            // Clear locally first for immediate UI feedback
            setSelectedSubtasks([]);
            onClose();

            console.log("Date before convert", date);

            // Correctly handle local date without timezone conversion
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const dateStr = `${year}-${month}-${day}`;
            console.log("Date for deletion:", dateStr);

            // Call API to clear subtasks for this date
            const res = await baseURL.delete('/schedules', {
                data: {
                    clientId: client._id,
                    date: dateStr  // Send only the date part
                }
            });

            if (res.status === 200) {
                toast.success("All schedules cleared successfully");
                setSubtaskSchedules(prev => {
                    const deletedDateStr = dateStr;
                    const deletedClientId = client._id;

                    return prev.filter(schedule => {
                        const scheduleDate = new Date(schedule.date);
                        const scheduleDateStr = `${scheduleDate.getFullYear()}-${String(scheduleDate.getMonth() + 1).padStart(2, '0')}-${String(scheduleDate.getDate()).padStart(2, '0')}`;
                        return !(
                            schedule.clientId?._id === deletedClientId &&
                            scheduleDateStr === deletedDateStr
                        );
                    });
                });
            }
        } catch (err) {
            toast.error(err.response?.data?.message ?? "Error clearing subtasks");
            console.error("Clear all error:", err);
        } finally {
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 ">
            <div className="bg-white rounded-lg overflow-hidden  w-full max-w-md max-h-[80vh] flex flex-col">
                {/* Fixed Header */}
                <div className="p-5 border-b border-gray-200 sticky top-0 bg-white z-10 rounded-lg ">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="text-lg font-semibold">Schedule Subtasks for {client.client}</h3>
                            <p className="text-sm text-gray-600">{date.toDateString()}</p>
                        </div>
                        <button
                            className="text-xl font-bold hover:text-gray-700"
                            onClick={onClose}
                        >
                            ×
                        </button>
                    </div>
                </div>

                {/* Scrollable Content */}
                <div className="overflow-y-auto flex-1 p-5">
                    <div className="space-y-2 mb-4">
                        {subtasks.map((subtask, index) => {
                            const subtaskName = subtask.task || subtask.name || 'Unnamed Subtask';
                            const isLastItem = index === subtasks.length - 1;
                            const isSelected = selectedSubtasks.filter(id => id._id === subtask?._id.toString()).length > 0;
                            console.log("Subtask", subtask)
                            return (
                                <div
                                    key={subtask._id}
                                    ref={isLastItem && hasMore ? lastSubtaskElementRef : null}
                                    className="p-2 border border-gray-200 rounded flex items-center"
                                >
                                    <input
                                        type="checkbox"
                                        id={`subtask-${subtask._id}`}
                                        checked={isSelected}
                                        onChange={() => toggleSubtaskSelection(subtask)}
                                        className="mr-2"
                                    />
                                    <label htmlFor={`subtask-${subtask._id}`} className="cursor-pointer capitalize truncate">
                                        {subtaskName}

                                    </label>
                                </div>
                            );
                        })}
                    </div>

                    {isLoading && (
                        <div className="text-center py-2">
                            <p>Loading more subtasks...</p>
                        </div>
                    )}

                    {!isLoading && subtasks.length === 0 && (
                        <div className="text-center py-2">
                            <p>No subtasks found</p>
                        </div>
                    )}
                </div>

                {/* Fixed Footer with Save Button */}
                <div className="p-4 border-t border-gray-200 sticky bottom-0 bg-white z-10">
                    <div className="flex justify-between">
                        <button
                            onClick={handleClearAll}
                            className="px-4 py-2 border border-red-500 text-red-500 rounded hover:bg-red-50"
                        >
                            Clear All
                        </button>
                        <div className="flex space-x-2">
                            <button
                                onClick={onClose}
                                className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => onSave(selectedSubtasks, date)}
                                disabled={saveButtonLoading}
                                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                            >
                                {
                                    saveButtonLoading ? "Saving" : "Save"
                                }
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClientCalendarModal;