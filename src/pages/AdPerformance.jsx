// File: AdPerformance.js
import React, { useState, useEffect, useRef } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  isAfter,
  isBefore,
  isSameDay,
  parseISO,
} from 'date-fns';
import axios from 'axios';
import CalendarView from '../components/AdPerformance/CalendarView';
import ClientCalendarModal from '../components/Calendar/ClientCalendarModal';
import AddAdClientModal from '../components/AdPerformance/AdClientModel';
import baseURL from '../api/baseURL';
import { BsArrowsFullscreen } from 'react-icons/bs';
import { IoMdClose } from 'react-icons/io';
import { FaPlus } from 'react-icons/fa';
import { toast } from 'react-toastify';
import AddAdPerformanceModal from '../components/AdPerformance/AddAdPerformanceModel';
import CalendarViewFullScreen from '../components/AdPerformance/CalendarViewFullScreen';


const AdPerformance = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [adPerformance, setAdPerformance] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false);
  const [fullscreenClient, setFullscreenClient] = useState(null);

  const currentSystemYear = new Date().getFullYear();
  const currentSystemMonth = new Date().getMonth();
  const selectedYear = currentDate.getFullYear();
  const selectedMonth = currentDate.getMonth();
  const today = new Date();

  const fullscreenModalRef = useRef(null);
  const subtaskModalRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (fullscreenClient && fullscreenModalRef.current && !fullscreenModalRef.current.contains(event.target)) {
        closeFullscreen();
      }
      if (isModalOpen && subtaskModalRef.current && !subtaskModalRef.current.contains(event.target)) {
        setIsModalOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [fullscreenClient, isModalOpen]);

  const allYears = [];
  for (let year = currentSystemYear; year <= selectedYear; year++) {
    allYears.push(year);
  }

  const fullMonths = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const visibleMonths = fullMonths.slice(
    0,
    selectedYear > currentSystemYear ? selectedMonth + 1 : currentSystemMonth + 1
  );

  const fetchClients = async () => {
    try {
      const clientsRes = await baseURL.get('/ad-performance/clients');
      setClients(clientsRes.data);
    } catch (err) {
      console.error('Error fetching ad clients:', err);
    }
  };

  useEffect(() => {
    fetchClients();
  }, [currentDate]);



  const fetchAdPerformance = async () => {
    try {
      const monthStart = startOfMonth(currentDate);
      const monthEnd = endOfMonth(currentDate);
      const adPerformance = await baseURL.get('/ad-performance/performance', {
        params: { startDate: monthStart, endDate: monthEnd }
      });

      console.log("Ad performance data:", adPerformance.data);
      setAdPerformance(adPerformance.data);
    } catch (err) {
      console.error('Error fetching ad performance:', err);
    }
  };
  useEffect(() => {

    fetchAdPerformance();
  }, [currentDate]);

  const handleMonthChange = (e) => {
    const selectedMonthIndex = fullMonths.indexOf(e.target.value);
    const updatedDate = new Date(currentDate);
    updatedDate.setMonth(selectedMonthIndex);
    setCurrentDate(updatedDate);
  };

  const handleCalendarYearChange = (e) => {
    const updatedDate = new Date(currentDate);
    updatedDate.setFullYear(parseInt(e.target.value));
    setCurrentDate(updatedDate);
  };

  const handleFullScreen = (client) => setFullscreenClient(client);
  const closeFullscreen = () => setFullscreenClient(null);


  const handleDateClick = (date, client) => {
    setSelectedDate(date);
    setSelectedClient(client);
    setIsModalOpen(true);
  }


  return (
    <div className="p-5 font-sans w-full bg-gray-300 pb-20 pt-20">
      <div className="flex flex-col space-y-4 mb-6">
        <div className='flex  gap-5  justify-between items-center '>

        <h2 className="text-2xl font-bold">Client Calendars</h2>
        {currentDate && (
          <div className="p-3  text-black text-3xl md:text-5xl font-semibold rounded-md w-fit">
            {format(currentDate, "MMMM, yyyy")}
          </div>
        )}
       


        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="month-select" className="font-medium">Month:</label>
            <select
              id="month-select"
              value={fullMonths[currentDate.getMonth()]}
              onChange={handleMonthChange}
              className="border border-gray-300 rounded px-3 py-1"
            >
              {visibleMonths.map(month => <option key={month} value={month}>{month}</option>)}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="calendar-year-select" className="font-medium">Calendar Year:</label>
            <select
              id="calendar-year-select"
              value={currentDate.getFullYear()}
              onChange={handleCalendarYearChange}
              className="border border-gray-300 rounded px-3 py-1"
            >
              {allYears.map(year => <option key={year} value={year}>{year}</option>)}
            </select>

            <button
              onClick={() => setIsAddClientModalOpen(true)}
              className="ml-2 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
              title="Add Client"
            >
              <FaPlus />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-5 min-h-screen">
        {clients.map(client => (
          <div key={client._id} className="border border-gray-300 p-4 rounded-lg bg-white h-fit shadow-sm relative">
            <h3 className='text-xl capitalize font-semibold pb-4 text-center'>{client.name}</h3>
            <button
              onClick={() => handleFullScreen(client)}
              className="absolute top-2 right-2 p-1 text-gray-500 hover:text-gray-700"
              title="Expand to fullscreen"
            >
              <BsArrowsFullscreen />
            </button>
            <CalendarView
              currentDate={currentDate}
              client={client}
              adPerformance={adPerformance.filter(entry => entry.clientId._id === client.clientId)}
              onDateClick={(date) => handleDateClick(date, client)}
            />
          </div>
        ))}
      </div>

      {fullscreenClient && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 p-4 overflow-auto flex items-center justify-center">
          <div className="bg-white rounded-lg w-[99%] md:w-[80%] mx-auto p-6 relative h-fit">
            <button
              onClick={closeFullscreen}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
              title="Close fullscreen"
            >
              <IoMdClose size={30} />
            </button>
            <div className="flex flex-col md:flex-row justify-between items-start gap-3 md:items-center mb-6 mr-9">
              <h2 className="text-2xl font-bold capitalize">{fullscreenClient.client}'s Calendar</h2>
              <div className="flex items-center gap-4">
                <select
                  value={fullMonths[currentDate.getMonth()]}
                  onChange={handleMonthChange}
                  className="border border-gray-300 rounded px-3 py-1"
                >
                  {visibleMonths.map((month) => (
                    <option key={month} value={month}>{month}</option>
                  ))}
                </select>
                <select
                  value={currentDate.getFullYear()}
                  onChange={handleCalendarYearChange}
                  className="border border-gray-300 rounded px-3 py-1"
                >
                  {allYears.map(year => <option key={year} value={year}>{year}</option>)}
                </select>
              </div>
            </div>
            <CalendarViewFullScreen
              currentDate={currentDate}
              client={fullscreenClient}
              adPerformance={adPerformance}
              onDateClick={(date) => {
                setSelectedDate(date);
                setSelectedClient(fullscreenClient);
                setIsModalOpen(true);
              }}
              isFullScreen={true}
            />
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <AddAdPerformanceModal
            setAdPerformance={setAdPerformance}
            client={selectedClient}
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSaved={() => setIsModalOpen(false)}
            selectedDate={selectedDate} />
        </div>
      )}

      {isAddClientModalOpen && (
        <AddAdClientModal
          onClose={() => setIsAddClientModalOpen(false)}
          onClientUpdated={fetchClients}
          currentAdClients={clients}
        />
      )}
    </div>
  );
};

export default AdPerformance;
