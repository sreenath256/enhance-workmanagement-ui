import React, { useEffect, useState } from "react";
import baseURL from "../../api/baseURL";
import { PiX } from "react-icons/pi";
import Skeleton from 'react-loading-skeleton';
import ClipLoader from "react-spinners/ClipLoader";

const AddAdClientModal = ({ onClose, onClientUpdated, currentAdClients }) => {
    const [clients, setClients] = useState([]);
    const [loadingClientIds, setLoadingClientIds] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchClients = async () => {
            try {
                setIsLoading(true);
                const res = await baseURL.get("/client/getAllClients");

                // merge currentAdClients info into fetched clients
                const updated = res.data.data.map(c => ({
                    ...c,
                    isAdded: currentAdClients?.some(ac => ac.clientId === c._id) || false
                }));

                setClients(updated);
            } catch (err) {
                console.error("Failed to fetch clients", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchClients();
    }, []);

    const handleToggleClient = async (clientId, name, isAlreadyAdded) => {
        setLoadingClientIds(prev => [...prev, clientId]);

        try {
            await baseURL.post(`/ad-performance/client`, { clientId, name });

            // ✅ update local state immediately
            setClients(prev =>
                prev.map(client =>
                    client._id === clientId
                        ? { ...client, isAdded: !isAlreadyAdded }
                        : client
                )
            );

            onClientUpdated(); // let parent refresh as well
        } catch (err) {
            console.error("Error updating ad clients", err);
        } finally {
            setLoadingClientIds(prev => prev.filter(id => id !== clientId));
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
            <div className="bg-white w-[500px] max-h-[80vh] rounded-xl shadow-xl overflow-y-auto p-6 relative">
                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
                >
                    <PiX size={20} />
                </button>
                <h2 className="text-lg font-bold mb-4">Add Clients to Ad Tracking</h2>
                <ul className="space-y-3">
                    {isLoading ? (
                        <Skeleton count={10} height={40} />
                    ) : (
                        clients.map(client => {
                            const isAdded = client.isAdded;
                            const isLoadingBtn = loadingClientIds.includes(client._id);

                            return (
                                <li
                                    key={client._id}
                                    className="flex justify-between items-center p-2 border rounded capitalize"
                                >
                                    <span>{client.client}</span>
                                    <button
                                        onClick={() =>
                                            handleToggleClient(client._id, client.client, isAdded)
                                        }
                                        className={`px-3 py-1 text-sm rounded w-20 ${
                                            isLoadingBtn
                                                ? "bg-gray-300 cursor-not-allowed"
                                                : isAdded
                                                ? "bg-red-500 text-white hover:bg-red-600"
                                                : "bg-green-500 text-white hover:bg-green-600"
                                        }`}
                                        disabled={isLoadingBtn}
                                    >
                                        {isLoadingBtn ? (
                                            <ClipLoader size={20} />
                                        ) : isAdded ? (
                                            "Remove"
                                        ) : (
                                            "Add"
                                        )}
                                    </button>
                                </li>
                            );
                        })
                    )}
                </ul>
            </div>
        </div>
    );
};

export default AddAdClientModal;
