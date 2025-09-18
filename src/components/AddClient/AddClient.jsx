import React, { useEffect, useState } from "react";
import { IoTrashOutline } from "react-icons/io5";
import { IoMdAdd } from "react-icons/io";
import { toast } from "react-toastify";
import BeatLoader from "react-spinners/BeatLoader";
import axios from "axios";
import baseURL from "../../api/baseURL";
import PulseLoader from "react-spinners/PulseLoader";

export const AddClient = () => {
  const [clients, setClients] = useState([]);
  const [newClient, setNewClient] = useState("");
  const [loading, setLoading] = useState(false);
  const [buttonLoading, setButtonLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [error, setError] = useState("");
  const [flag, setFlag] = useState();

  useEffect(() => {
    getClients();
  }, [flag]);

  const getClients = async () => {
    try {
      setLoading(true);
      const { data } = await baseURL.get("/client/getAllClients");


      if (data.status) {
        setClients(data.data);
      }
    } catch (error) {
      console.error("Error fetching clients:", error);
      toast.error("Failed to load clients");
    } finally {
      setLoading(false);
    }
  };

  const handleAddClient = async (e) => {
    e.preventDefault();
    if (!newClient.trim()) return;

    try {
      setButtonLoading(true);
      const response = await baseURL.post("/client/addClient", {
        client: newClient,
      });

      if (response?.status) {
        toast.success(response.message);
        setNewClient("");
        setError("")
        setFlag((previous) => !previous);
      } else {
        toast.error(response.message);
        setError(response.message);
      }
    } catch (error) {
      console.error("Error adding client:", error);
      toast.error(error?.response?.data?.message);
      setError(error?.response?.data?.message);
    } finally {
      setButtonLoading(false);
    }
  };

  const handleDeleteClient = async () => {
    if (!selectedClient) return;

    try {
      const { data } = await baseURL.delete(
        `/client/removeClient/${selectedClient._id}`
      );

      if (data.status) {
        toast.success("Client deleted successfully");
        setShowDeleteModal(false);
        setSelectedClient(null);
        setError("")
        getClients();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Error deleting client:", error);
      toast.error("Failed to delete client");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-gray-50 rounded-xl shadow-lg">
      {/* Header */}
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        Client Management
      </h2>

      {/* Add Client Form */}
      <div className="mb-8">
        <form onSubmit={handleAddClient} className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={newClient}
              onChange={(e) => setNewClient(e.target.value)}
              placeholder="Enter client name here..."
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-maingreen focus:border-transparent transition-all duration-200"
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className={`flex items-center gap-2 px-6 py-3 min-w-40  justify-center  bg-maingreen hover:bg-maingreenhvr text-black rounded-lg transition-colors duration-200 font-medium shadow-sm hover:shadow-md ${
              buttonLoading && "!bg-maingreenhvr"
            }`}
          >
            {buttonLoading ? (
              <PulseLoader color="black" size={10} />
            ) : (
              <>
                <IoMdAdd size={20} />
                Add Client
              </>
            )}
          </button>
        </form>
        {error && <p className="h-4 pt-2 ml-2 text-sm text-red-800">{error}</p>}
      </div>

      {/* Clients List */}
      <div className="bg-gray-100 m-0 rounded-xl p-4">
        <div className="overflow-y-auto max-h-[calc(100vh-320px)] space-y-3">
          {loading ? (
            <div className="flex justify-center py-8">
              <BeatLoader color="black" />
            </div>
          ) : clients.length === 0 ? (
            <div className="text-center py-8 text-gray-700">
              No clients added yet. Start by adding your first client!
            </div>
          ) : (
            clients.map((client, index) => (
              <div
                key={client._id}
                className="flex items-center justify-between bg-white p-4 rounded-lg border border-gray-100 hover:border-green-200 transition-all duration-200 group"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 flex items-center justify-center bg-gray-600 text-white rounded-full font-medium">
                    {index + 1}
                  </span>
                  <span className="font-medium text-gray-700 capitalize">
                    {client.client}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setSelectedClient(client);
                    setShowDeleteModal(true);
                  }}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all duration-200"
                >
                  <IoTrashOutline size={20} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl transform transition-all">
            <div className="p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">
                Confirm Deletion
              </h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete{" "}
                <span className="font-medium text-gray-800">
                  {selectedClient?.client}
                </span>
                ? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteClient}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors duration-200"
                >
                  Delete Client
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
