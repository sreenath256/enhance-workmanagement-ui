import React, { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom';
import baseURL from '../api/baseURL';
import { FaBell, FaPlus, FaTrash, FaEdit, FaCheck, FaClock, FaTimes } from 'react-icons/fa';
import { BsCalendarDate, BsSun, BsMoon, BsCloudDrizzle, BsSnow } from 'react-icons/bs';
import ClipLoader from "react-spinners/ClipLoader";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { DemoItem } from '@mui/x-date-pickers/internals/demo';
const Reminders = () => {
    const [reminders, setReminders] = useState([]);
    const [activeFilter, setActiveFilter] = useState('today');
    const [isLoading, setIsLoading] = useState(true)
    const [showCreatePopup, setshowCreatePopup] = useState(false);
    const [showUpdatePopup, setshowUpdatePopup] = useState(false);
    const [showDeletePopup, setshowDeletePopup] = useState(false);
    const [newReminder, setNewReminder] = useState({
        name: '',
        date: '',
        priority: 'medium',
    });
    const [selectedReminder, setSelectedReminder] = useState({
        name: '',
        date: '',
        priority: '',
    })


    useEffect(() => {
        const fetchData = async () => {

            try {
                setIsLoading(true)
                const res = await baseURL.get(`reminders`)
                if (res.status) {

                    // const utcDate = new Date(res.data[3].date); // Convert string to Date object

                    // const istDate = utcDate.toLocaleString("en-US", { timeZone: "Asia/Kolkata" });

                    // console.log("IST Date:", istDate);
                    setReminders(res.data)
                }
            } catch (err) {
                console.log(err)
            } finally {
                setIsLoading(false)
            }

        }
        fetchData()
    }, [])


    const getFilteredReminders = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Normalize time to midnight
        const todayStr = today.toISOString().split('T')[0]; // Get YYYY-MM-DD format

        return reminders.filter((r) => {
            if (!r.date) return false; // Ensure reminder has a date

            const reminderDate = new Date(r.date);
            reminderDate.setHours(0, 0, 0, 0); // Normalize reminder date

            switch (activeFilter) {
                case 'completed':
                    return r.status?.toLowerCase() === 'completed';
                case 'pending':
                    return r.status?.toLowerCase() === 'pending';
                case 'today':
                    return reminderDate.toISOString().split('T')[0] === todayStr;
                case 'upcoming':
                    return reminderDate > today && r.status?.toLowerCase() !== 'completed';
                case 'past':
                    return reminderDate < today; // Past reminders only
                case 'pendingPast':
                    return reminderDate < today && r.status?.toLowerCase() !== 'completed'; // Previous days & not completed
                default:
                    return true; // Show all reminders
            }
        });
    };




    // Toggle completion status of a reminder
    const toggleComplete = async (id) => {
        try {



            const res = await baseURL.put(`reminders/reminders/${id}/toggleStatus`)
            console.log(res.data.reminder.status)
            if (res.status) {

                setReminders(reminders.map(reminder =>
                    reminder._id === id ? { ...reminder, status: res.data.reminder.status } : reminder
                ));
            }
        } catch (err) {
            console.log(err)
        }
    };





    // Handle input changes for new reminder
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setNewReminder({
            ...newReminder,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    // Handle update input changes for new reminder
    const handleUpdateInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setSelectedReminder({
            ...selectedReminder,
            [name]: type === 'checkbox' ? checked : value
        });
    };



    // Handle date change
    const handleDateChange = (newDate) => {
        // return console.log(" newDate", newDate)
        const localDateTime = dayjs(newDate).format();
        setNewReminder({
            ...newReminder,
            date: localDateTime ? localDateTime : ''
        });
    };

    // Handle date change
    const handleUpdateDateChange = (newDate) => {
        setSelectedReminder({
            ...selectedReminder,
            date: newDate ? newDate.toISOString() : ''
        });
    };


    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            // Create a new reminder with a temporary ID
            const tempId = Date.now(); // Using timestamp as temporary ID
            const reminderWithId = {
                id: tempId,
                ...newReminder
            };

            // Update local state first for immediate UI feedback

            // Reset form and close popup
            setNewReminder({
                name: '',
                date: '',
                priority: 'medium',
            });
            setshowCreatePopup(false);

            console.log(newReminder)

            try {

                const response = await baseURL.post(`reminders`, newReminder);
                if (response.status) {
                    setReminders([...reminders, response.data.reminder]);
                }
            } catch (err) {

            }


            // Then update with the real ID from response if needed

        } catch (error) {
            console.error("Error adding reminder:", error);
            // Handle error (e.g., show an error message)
        }
    };


    const handleUpdateSubmit = async (e) => {
        e.preventDefault();

        try {


            // Reset form and close popup


            try {
                const response = await baseURL.put(
                    `reminders/reminders/${selectedReminder._id}`,
                    selectedReminder
                );
                if (response.status) {
                    setSelectedReminder(null);
                    // Update local state first for immediate UI feedback
                    setReminders((prevReminders) =>
                        prevReminders.map((reminder) =>
                            reminder._id === selectedReminder._id ? selectedReminder : reminder
                        )
                    );
                    setshowUpdatePopup(false);

                }
            } catch (err) {
                console.error("Error updating reminder:", err);
            }
        } catch (error) {
            console.error("Error updating reminder:", error);
        }
    };

    const handleDeleteSubmit = async (reminderId) => {
        if (!reminderId) {
            console.error("Reminder ID is missing!");
            return;
        }

        try {
            // Optimistically remove the reminder from the UI


            try {
                const response = await baseURL.delete(
                    `reminders/reminders/${reminderId}`
                );

                if (response.status) {
                    console.log("Reminder deleted successfully.");
                    setSelectedReminder(null);
                    setshowDeletePopup(false);
                    setReminders((prevReminders) =>
                        prevReminders.filter((reminder) => reminder._id !== reminderId)
                    );

                } else {
                    console.error("Failed to delete reminder from the server.");
                }
            } catch (err) {
                console.error("Error deleting reminder:", err);
            }
        } catch (error) {
            console.error("Error deleting reminder:", error);
        }
    };



    return (
        <div className="mt-10 mr-1 mb-1 p-2 w-full h-[calc(100vh-3.3rem)] overflow-y-auto relative  bg-gray-50 dark:bg-gray-900 transition-all ">
            {
                isLoading ?
                    <div className='flex justify-center items-center h-full '>
                        <ClipLoader />
                    </div>
                    :
                    <>
                        <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-50">
                            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                                <div className="flex justify-between items-center py-6">
                                    <div className="flex items-center">
                                        <FaBell className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                                        <h1 className="ml-3 text-2xl font-bold text-gray-900 dark:text-white">My Reminders</h1>
                                    </div>
                                    <button className="inline-flex fixed  z-50  bottom-20 md:bottom-10 right-5 items-center md:w-40 md:h-14 text-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500" onClick={() => setshowCreatePopup(true)}>
                                        <FaPlus className="-ml-1 mr-2 h-4 w-4" />
                                        New Reminder
                                    </button>
                                </div>
                                <div className="border-b border-gray-200 dark:border-gray-700">
                                    <nav className="-mb-px flex space-x-8 overflow-x-auto hide-scrollbar">
                                        {['all', 'today', 'pending', 'upcoming', 'completed'].map((filter) => (
                                            <button
                                                key={filter}
                                                onClick={() => setActiveFilter(filter)}
                                                className={`${activeFilter === filter
                                                    ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'
                                                    } whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm capitalize `}
                                            >
                                                {filter}
                                            </button>
                                        ))}
                                    </nav>
                                </div>
                            </div>
                        </header>
                        <main className="max-w-7xl mx-auto  md:px-6 lg:px-8 md:py-8 h-auto ">
                            <div className="grid  gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pb-16 md:pb-5 md:p-2">
                                {getFilteredReminders().map(reminder => (
                                    <>
                                        <ReminderCard
                                            setSelectedReminder={setSelectedReminder}
                                            setshowUpdatePopup={setshowUpdatePopup}
                                            key={reminder._id}
                                            reminder={reminder}
                                            onToggleComplete={toggleComplete}
                                            onDelete={setshowDeletePopup}
                                        />

                                    </>
                                ))}
                            </div>
                        </main>
                        {/* New Reminder Popup */}
                        {showCreatePopup && (
                            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg max-w-md w-full mx-4">
                                    <div className="flex justify-between items-center p-5 border-b border-gray-200 dark:border-gray-700">
                                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                                            Create New Reminder
                                        </h3>
                                        <button
                                            onClick={() => setshowCreatePopup(false)}
                                            className="text-gray-400 hover:text-gray-500 focus:outline-none"
                                        >
                                            <FaTimes className="h-5 w-5" />
                                        </button>
                                    </div>

                                    <form onSubmit={handleSubmit} className="p-5">
                                        <div className="space-y-4">
                                            {/* Name Field */}
                                            <div>
                                                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Reminder Name
                                                </label>
                                                <input
                                                    type="text"
                                                    id="name"
                                                    name="name"
                                                    value={newReminder.name}
                                                    onChange={handleInputChange}
                                                    required
                                                    className="mt-1 block w-full rounded-md h-10     border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white sm:text-sm outline-none "
                                                    placeholder="eg: Metting..."
                                                />
                                            </div>

                                            {/* Date Field with DatePicker */}
                                            <div>
                                                <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Date
                                                </label>
                                                <div className="mt-1">
                                                    {/* <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                        <DatePicker
                                                            value={newReminder.date ? dayjs(newReminder.date) : null}
                                                            onChange={handleDateChange}
                                                            className="w-full"
                                                            slotProps={{
                                                                textField: {
                                                                    fullWidth: true,
                                                                    variant: 'outlined',
                                                                    size: 'small',
                                                                    className: "dark:bg-gray-700 dark:text-white rounded-md"
                                                                }
                                                            }}
                                                        />
                                                    </LocalizationProvider> */}
                                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                        <DateTimePicker
                                                            onChange={handleDateChange}
                                                            defaultValue={dayjs()} />
                                                    </LocalizationProvider>
                                                </div>
                                            </div>

                                            {/* Priority Field */}
                                            <div>
                                                <label htmlFor="priority" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Priority
                                                </label>
                                                <select
                                                    id="priority"
                                                    name="priority"
                                                    value={newReminder.priority}
                                                    onChange={handleInputChange}
                                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm outline-none focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white sm:text-sm "
                                                >
                                                    <option value="low">Low</option>
                                                    <option value="medium">Medium</option>
                                                    <option value="high">High</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="mt-6 flex justify-end space-x-3">
                                            <button
                                                type="button"
                                                onClick={() => setshowCreatePopup(false)}
                                                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                            >
                                                Create Reminder
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                        {/* Update Reminder Popup */}
                        {showUpdatePopup && (
                            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg max-w-md w-full mx-4">
                                    <div className="flex justify-between items-center p-5 border-b border-gray-200 dark:border-gray-700">
                                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                                            Reminder
                                        </h3>
                                        <button
                                            onClick={() => setshowUpdatePopup(false)}
                                            className="text-gray-400 hover:text-gray-500 focus:outline-none"
                                        >
                                            <FaTimes className="h-5 w-5" />
                                        </button>
                                    </div>

                                    <form onSubmit={handleUpdateSubmit} className="p-5">
                                        <div className="space-y-4">
                                            {/* Name Field */}
                                            <div>
                                                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Reminder Name
                                                </label>
                                                <input
                                                    type="text"
                                                    id="name"
                                                    name="name"
                                                    value={selectedReminder.name}
                                                    onChange={handleUpdateInputChange}
                                                    required
                                                    className="mt-1 block w-full rounded-md h-10     border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white sm:text-sm outline-none "
                                                    placeholder="eg: Metting..."
                                                />
                                            </div>

                                            {/* Date Field with DatePicker */}
                                            <div>
                                                <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Date
                                                </label>
                                                <div className="mt-1">
                                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                        <DatePicker
                                                            value={selectedReminder.date ? dayjs(selectedReminder.date) : null}
                                                            onChange={handleUpdateDateChange}
                                                            className="w-full"
                                                            slotProps={{
                                                                textField: {
                                                                    fullWidth: true,
                                                                    variant: 'outlined',
                                                                    size: 'small',
                                                                    className: "dark:bg-gray-700 dark:text-white rounded-md"
                                                                }
                                                            }}
                                                        />
                                                    </LocalizationProvider>
                                                </div>
                                            </div>

                                            {/* Priority Field */}
                                            <div>
                                                <label htmlFor="priority" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Priority
                                                </label>
                                                <select
                                                    id="priority"
                                                    name="priority"
                                                    value={selectedReminder.priority}
                                                    onChange={handleUpdateInputChange}
                                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm outline-none focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white sm:text-sm "
                                                >
                                                    <option value="low">Low</option>
                                                    <option value="medium">Medium</option>
                                                    <option value="high">High</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="mt-6 flex justify-end space-x-3">
                                            <button
                                                type="button"
                                                onClick={() => setshowUpdatePopup(false)}
                                                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                            >
                                                Save
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                        {/* Delete Reminder Popup */}
                        {showDeletePopup && (
                            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ">
                                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg max-w-md w-full mx-4">
                                    <div className="flex justify-between items-center p-5 border-b border-gray-200 dark:border-gray-700">
                                        <div className=''>
                                            <h3 className="text-xl capitalize font-medium text-gray-700 dark:text-white">
                                                {selectedReminder.name}
                                            </h3>
                                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                                                Are you sure want to delete...?
                                            </h3>

                                        </div>
                                        <button
                                            onClick={() => setshowDeletePopup(false)}
                                            className="text-gray-400 hover:text-gray-500 focus:outline-none"
                                        >
                                            <FaTimes className="h-5 w-5" />
                                        </button>
                                    </div>



                                    <div className="mt-6 flex justify-end space-x-3 p-2">
                                        <button
                                            type="button"
                                            onClick={() => setshowDeletePopup(false)}
                                            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={() => handleDeleteSubmit(selectedReminder._id)}
                                            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                        >
                                            Save
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                    </>
            }
        </div >
    );
};

const ReminderCard = ({ reminder, key, onToggleComplete, onDelete, setshowUpdatePopup, setSelectedReminder }) => {

    // Helper function to format date
    const formatDate = (dateString) => {
        const options = {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return new Date(dateString).toLocaleDateString('en-US', options);
    };
    // Determine priority styling
    const getPriorityStyles = () => {
        switch (reminder.priority) {
            case 'high':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
            case 'medium':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
            case 'low':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
        }
    };

    // Get the appropriate category icon
    const getCategoryIcon = () => {
        switch (reminder.category) {
            case 'work':
                return <BsCalendarDate className="h-5 w-5 text-indigo-500" />;
            case 'personal':
                return <BsSun className="h-5 w-5 text-orange-500" />;
            case 'health':
                return <FaCheck className="h-5 w-5 text-green-500" />;
            case 'weather':
                return <BsCloudDrizzle className="h-5 w-5 text-blue-500" />;
            default:
                return <FaBell className="h-5 w-5 text-gray-500" />;
        }
    };

    const getDateDifference = () => {
        const now = new Date();
        const dueDate = new Date(reminder.date);

        // Normalize both dates to remove time (set to midnight)
        now.setHours(0, 0, 0, 0);
        dueDate.setHours(0, 0, 0, 0);

        const timeDiff = dueDate - now;

        if (timeDiff < 0) return 'Overdue';

        const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24)); // Convert time difference to days
        if (days === 0) return 'Due Today';
        if (days === 1) return '1 day left';
        return `${days} days left`;
    };


    return (
        <div key={key} className={`bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transition-all duration-200 hover:shadow-lg ${reminder.status === 'completed' ? 'opacity-60' : ''}`}>
            {/* <div className="mt-20 mr-1 mb-1 p-5 w-full h-[calc(100vh-5.75rem)] overflow-y-hidden"> */}
            <div className="p-5">
                <div className="flex justify-between items-start">
                    <div className="flex items-center">
                        <button
                            onClick={() => {
                                setSelectedReminder(reminder)
                                onToggleComplete(reminder._id)
                            }}
                            className={`flex-shrink-0 h-5 w-5 rounded border ${reminder.status === 'completed'
                                ? 'bg-indigo-600 border-indigo-600 text-white'
                                : 'border-gray-300 dark:border-gray-600'
                                } mr-3 focus:outline-none`}
                        >
                            {reminder.status === 'completed' && <FaCheck className="h-3 w-3 mx-auto" />}
                        </button>

                        <div>
                            <h3 className={`text-lg font-medium capitalize ${reminder.status === 'completed' ? 'line-through text-gray-500 dark:text-gray-400' : 'text-gray-900 dark:text-white'
                                }`}>
                                {reminder.name}
                            </h3>
                        </div>
                    </div>

                </div>

                <div className="mt-2 flex items-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getPriorityStyles()}`}>
                        {reminder.priority}
                    </span>
                </div>
                <div className="mt-2 flex justify-between">
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <FaClock className="flex-shrink-0 mr-1.5 h-4 w-4" />
                        <p>{formatDate(reminder.date)}</p>
                    </div>

                    <div className="mt-2 flex items-center text-sm justify-center">
                        <span className={`${reminder.createdAt < new Date().toISOString() && !reminder.completed
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-indigo-600 dark:text-indigo-400'
                            }`}>
                            {getDateDifference()}
                        </span>
                    </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-gray-200 dark:border-gray-700 pt-4">
                    <div className="flex items-center text-gray-500 dark:text-gray-400">
                        <FaBell className={`h-5 w-5  ${reminder.status === "pending" ? "text-indigo-600 dark:text-indigo-400" : "text-gray-500"} `  }  />
                    </div>

                    <div className="flex space-x-2">
                        <button
                            onClick={() => {
                                setSelectedReminder(reminder)
                                setshowUpdatePopup(true)
                            }}
                            className="p-1 rounded-full text-gray-400 hover:text-indigo-500 focus:outline-none"
                        >
                            <FaEdit className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => {
                                setSelectedReminder(reminder)
                                onDelete(true)
                            }
                            }
                            className="p-1 rounded-full text-gray-400 hover:text-red-500 focus:outline-none"
                        >
                            <FaTrash className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Reminders;