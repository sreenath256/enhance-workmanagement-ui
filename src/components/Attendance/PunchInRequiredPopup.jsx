import { useEffect, useState } from 'react';
import { FaClock, FaExclamationTriangle, FaArrowRight, FaSyncAlt, FaCheckCircle } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const PunchInRequiredPopup = ({ onRefresh }) => {
    const navigate = useNavigate();
    const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [showRefreshed, setShowRefreshed] = useState(false);

    // Update time every second
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Format the time for display
    const formatTime = (date) => {
        if (!date || !(date instanceof Date)) return '--:--:--';

        return date.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });
    };

    const handleRefresh = async () => {
        setIsRefreshing(true);
        try {
            await onRefresh();
        } finally {
            setIsRefreshing(false);
        }
    };


        const handleNavigate = () => {
        navigate('/attendance');
    };

    return (
        <AnimatePresence>

            <div className="fixed inset-0 z-50 overflow-y-auto">
                {/* Overlay */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black bg-opacity-75 transition-opacity"
                />

                {/* Modal container */}
                <div className="flex min-h-screen items-center justify-center p-4 text-center">
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        className="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6"
                    >
                        <div className="sm:flex sm:items-start">
                            <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                                <FaExclamationTriangle className="h-6 w-6 text-red-600" />
                            </div>
                            <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
                                <h3 className="text-base font-semibold leading-6 text-gray-900">
                                    Punch-In Required
                                </h3>
                                <div className="mt-2">
                                    <p className="text-sm text-gray-500">
                                        You must punch in before accessing the system. Please visit the attendance page to record your time.
                                    </p>

                                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center">
                                                <FaClock className="mr-2 text-black" />
                                                <span className="font-medium"> {formatTime(currentTime)}</span>
                                            </div>
                                            <button
                                                onClick={handleRefresh}
                                                disabled={isRefreshing}
                                                className={`flex items-center text-sm ${isRefreshing ? 'text-gray-400' : 'text-indigo-600 hover:text-indigo-800'}`}
                                            >

                                                <FaSyncAlt className={`mr-1  ${isRefreshing ? 'animate-spin' : ''}`} />
                                                {isRefreshing ? 'Checking...' : 'Refresh'}

                                            </button>
                                        </div>
                                    </div>

                                    <p className="mt-2 text-xs text-gray-500">
                                        You won't be able to access other features until you punch in.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                            <button
                                type="button"
                                onClick={handleNavigate}
                                className="inline-flex w-full justify-center rounded-md bg-maingreen px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm hover:bg-maingreenhvr sm:ml-3 sm:w-auto"
                            >
                                Go to Attendance <FaArrowRight className="ml-2" />
                            </button>

                           
                        </div>
                    </motion.div>
                </div>
            </div>

        </AnimatePresence>
    );
};

export default PunchInRequiredPopup;