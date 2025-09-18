import React, { useEffect, useState } from "react";
import baseURL from "../api/baseURL";
import { toast } from "react-toastify";
import Loader from "../components/Loader/Loader";
import ClientTasksTable from "../components/Table/ClientTaskTable";

const ClientWorks = () => {
  // return console.log(state);

  const [isLoading, setIsLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await baseURL.get(`/tasks/getProjectByClient`);
        
        setIsLoading(true);
        if (res.data.status) {
          // Sort the data before setting it to state
          const sortedData = [...res.data.data].sort((a, b) => {
            const clientA = a.clientName || '';
            const clientB = b.clientName || '';
            
            // Push empty/null client names to the end
            if (!clientA && clientB) return 1;
            if (clientA && !clientB) return -1;
            
            return clientA.localeCompare(clientB);
          });
          setSelectedProject(sortedData);
        }
      } catch (err) {
        toast.error(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="mb-10 lg:mb-1 lg:p-5 w-full lg:h-[calc(100vh)] overflow-y-hidden ">
      <div className="overflow-y-scroll h-screen no-scrollbar   w-full  pt-16 lg:pt-28   p-2 lg:p-5">
        <h1 className="text-xl md:text-2xl lg:text-3xl text-white pb-2">Clients Tasks</h1>
        {selectedProject.length ? <ClientTasksTable data={selectedProject} /> : 
        <div>
          <h1 className="text-xl md:text-2xl lg:text-3xl">No tasks</h1>
          </div>
          }
      </div>
    </div>
  );
};

export default ClientWorks;
