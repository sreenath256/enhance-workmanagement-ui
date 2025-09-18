import React, { useState, useEffect, useRef } from "react";
import { FaSave, FaTimes } from "react-icons/fa";
import { toast } from "react-toastify";
import baseURL from "../../api/baseURL";
import { format } from "date-fns";

const AdPerformanceForm = ({ client, selectedDate, onSaved, onClose, setAdPerformance }) => {
    const [leadCount, setLeadCount] = useState();
    const [adSpend, setAdSpend] = useState();
    const [isLoading, setIsLoading] = useState(false);

    const adSpendRef = useRef(null); // 👈 for focusing adSpend input

    const fetchAdPerformance = async () => {
        try {
            const res = await baseURL.get("/ad-performance/performance-date", {
                params: {
                    clientId: client.clientId,
                    date: selectedDate,
                },
            });

            if (res.data && res.data.length > 0) {
                const performance = res.data[0];
                setLeadCount(performance.leadCount || 0);
                setAdSpend(performance.adSpend || 0);
            }
        } catch (err) {
            console.error("Error fetching ad performance:", err);
        }
    };

    useEffect(() => {
        fetchAdPerformance();
    }, []);

    const handleSave = async () => {
        if (!leadCount || !adSpend) return toast.error("Please fill all fields");

        setIsLoading(true);
        try {
            const normalizedDate = format(new Date(selectedDate), "yyyy-MM-dd");

            const res = await baseURL.post("/ad-performance/performance", {
                clientId: client.clientId,
                date: normalizedDate,
                leadCount,
                adSpend,
            });

            const savedPerformance = res.data.data;
            toast.success("Ad Performance Saved");

            setAdPerformance((prev) => {
                const exists = prev.find((p) => p._id === savedPerformance._id);
                if (exists) {
                    return prev.map((p) =>
                        p._id === savedPerformance._id ? savedPerformance : p
                    );
                } else {
                    return [...prev, savedPerformance];
                }
            });

            onSaved();
            setLeadCount(0);
            setAdSpend(0);
        } catch (err) {
            console.error(err);
            toast.error("Failed to save data");
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancel = () => {
        onClose();
        setLeadCount(0);
        setAdSpend(0);
    };

    return (
        <div className="rounded-2xl border border-gray-200 bg-white shadow-md p-6 max-w-md mx-auto">
            <h3 className="text-xl font-semibold text-gray-800 mb-6 border-b pb-2">
                📊 Ad Performance
            </h3>

            <div className="space-y-5">
                <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                        Lead Count
                    </label>
                    <input
                        inputMode="numeric"
                        type="number"
                        value={leadCount}
                        onChange={(e) => setLeadCount(Number(e.target.value))}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                adSpendRef.current?.focus(); // 👈 move to AdSpend input
                            }
                        }}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                        placeholder="Enter number of leads"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                        CPC (₹)
                    </label>
                    <input
                        ref={adSpendRef}
                        inputMode="numeric"
                        type="number"
                        value={adSpend}
                        onChange={(e) => setAdSpend(Number(e.target.value))}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                handleSave(); // 👈 submit form
                            }
                        }}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                        placeholder="Enter CPC amount (₹)"
                    />
                </div>
            </div>

            <div className="flex justify-end gap-3 mt-8">
                <button
                    onClick={handleCancel}
                    className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 flex items-center gap-2 transition"
                    disabled={isLoading}
                >
                    <FaTimes /> Cancel
                </button>
                <button
                    onClick={handleSave}
                    className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-2 shadow-sm transition disabled:opacity-70 disabled:cursor-not-allowed"
                    disabled={isLoading}
                >
                    <FaSave /> {isLoading ? "Saving..." : "Save"}
                </button>
            </div>
        </div>
    );
};

export default AdPerformanceForm;
