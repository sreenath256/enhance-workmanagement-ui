import React, { useState, useEffect, useRef } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  isAfter,
  isBefore,
  isSameDay,
  parseISO,
  startOfDay,
} from 'date-fns';
import baseURL from '../api/baseURL';
import CalendarView from '../components/Calendar/CalendarView';
import ClientCalendarModal from '../components/Calendar/ClientCalendarModal';
import CalendarViewFullScreen from '../components/Calendar/CalendarViewFullScreen';
import { BsArrowsFullscreen } from 'react-icons/bs';
import { IoMdClose } from 'react-icons/io';
import { FaPlus } from 'react-icons/fa';

const CalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [subtaskSchedules, setSubtaskSchedules] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fullscreenClient, setFullscreenClient] = useState(null);
  const [showAllPanels, setShowAllPanels] = useState(true);
  const [saveButtonLoading, setSaveButtonLoading] = useState(false);
  const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false);

  const fullscreenModalRef = useRef(null);
  const subtaskModalRef = useRef(null);

  const today = startOfDay(new Date());
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        fullscreenClient &&
        fullscreenModalRef.current &&
        !fullscreenModalRef.current.contains(event.target)
      ) {
        closeFullscreen();
      }
      if (
        isModalOpen &&
        subtaskModalRef.current &&
        !subtaskModalRef.current.contains(event.target)
      ) {
        setIsModalOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [fullscreenClient, isModalOpen]);

  const currentYear = new Date().getFullYear();
  const allYears = [currentYear, currentYear + 1];

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const clientsRes = await baseURL.get('/client/get-calendar-clients');
        setClients(clientsRes.data.data);

        const monthStart = startOfMonth(currentDate);
        const monthEnd = endOfMonth(currentDate);

        const schedulesRes = await baseURL.get(`/schedules`, {
          params: {
            startDate: monthStart,
            endDate: monthEnd,
          }
        });
        setSubtaskSchedules(schedulesRes.data);
      } catch (err) {
        console.error('Error fetching data:', err);
      }
    };

    fetchData();
  }, [currentDate]);

  // Refetch schedules when month changes
  useEffect(() => {
    const fetchSchedules = async () => {
      try {
        const monthStart = startOfMonth(currentDate);
        const monthEnd = endOfMonth(currentDate);
        const schedulesRes = await baseURL.get('/schedules', {
          params: {
            startDate: monthStart,
            endDate: monthEnd,
          }
        });

        setSubtaskSchedules(schedulesRes.data);
      } catch (err) {
        console.error('Error fetching schedules for project:', err);
      }
    };

    fetchSchedules();
  }, [currentDate]);

  const handleDateClick = (date, client) => {
    setSelectedDate(date);
    setSelectedClient(client);
    setIsModalOpen(true);
  };

  const handleMonthChange = (e) => {
    const newMonth = months.indexOf(e.target.value);
    setCurrentDate(new Date(currentDate.getFullYear(), newMonth, 1));
  };

  const handleCalendarYearChange = (e) => {
    const newYear = parseInt(e.target.value);
    setCurrentDate(new Date(newYear, currentDate.getMonth(), 1));
  };

  const handleSubtaskSelection = async (selectedSubtasks, date) => {
    setSaveButtonLoading(true);
    setIsModalOpen(false);

    try {
      const subtaskIds = selectedSubtasks.map((subtask) => subtask._id);

      const dateToSend = new Date(date);
      dateToSend.setMinutes(
        dateToSend.getMinutes() - dateToSend.getTimezoneOffset()
      );
      const isoDateString = dateToSend.toISOString().split('T')[0];

      await baseURL.post('/schedules', {
        clientId: selectedClient._id,
        date: isoDateString,
        subtasks: subtaskIds,
      });

      const monthStart = startOfMonth(currentDate);
      const monthEnd = endOfMonth(currentDate);
      const schedulesRes = await baseURL.get('/schedules', {
        params: {
          startDate: monthStart,
          endDate: monthEnd,
        }
      });

      setSubtaskSchedules(schedulesRes.data);
      setSaveButtonLoading(false);
    } catch (err) {
      console.error('Error saving subtasks:', err);
    }
  };

  const handleFullScreen = (client) => {
    setFullscreenClient(client);
  };

  const closeFullscreen = () => {
    setFullscreenClient(null);
  };

  // Filter unposted + past subtasks



  const unpostedPastSubtasks = subtaskSchedules
    .filter((schedule) =>
      isBefore(new Date(schedule.date), today) // strictly before today
    )
    .flatMap((schedule) =>
      schedule.subtasks
        .filter((subtask) => subtask.status !== 'posted')
        .map((subtask) => ({
          ...subtask,
          client: schedule.clientId.client,
          clientId: schedule.clientId._id,
          date: schedule.date,
          taskName: subtask.taskId?.name || '',
        }))
    )
    // sort by oldest first
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  // Filter today's works
  const todaysWorks = subtaskSchedules
    .filter((schedule) => isSameDay(new Date(schedule.date), today))
    .flatMap((schedule) =>
      schedule.subtasks.map((subtask) => ({
        ...subtask,
        client: schedule.clientId.client,
        clientId: schedule.clientId._id,
        date: schedule.date,
        taskName: subtask.taskId?.name || '',
      }))
    );

  // Filter upcoming works (next 2 days)
  const upcomingWorks = subtaskSchedules
    .filter((schedule) => {
      const scheduleDate = new Date(schedule.date);
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);

      const dayAfterTomorrow = new Date(today);
      dayAfterTomorrow.setDate(today.getDate() + 2);

      return (
        (isAfter(scheduleDate, today) || isSameDay(scheduleDate, tomorrow)) &&
        isBefore(scheduleDate, dayAfterTomorrow)
      );
    })
    .flatMap((schedule) =>
      schedule.subtasks.map((subtask) => ({
        ...subtask,
        client: schedule.clientId.client,
        clientId: schedule.clientId._id,
        date: schedule.date,
        taskName: subtask.taskId?.name || '',
      }))
    );

  return (
    <div className="p-5 font-sans w-full bg-gray-300 pb-20 pt-20 min-h-screen">
      {/* Panels Row */}
      {showAllPanels && (
        <div className="flex flex-col lg:flex-row gap-4 mb-6 relative">
          {/* Close All Button (only show if any panel is visible) */}
          {(unpostedPastSubtasks.length > 0 ||
            todaysWorks.length > 0 ||
            upcomingWorks.length > 0) && (
              <button
                onClick={() => setShowAllPanels(false)}
                className="absolute -top-6 right-0 text-xl font-bold text-gray-700 hover:text-red-600"
                title="Close all panels"
              >
                <IoMdClose size={28} />
              </button>
            )}

          {/* Unposted Past Subtask Panel */}
          {unpostedPastSubtasks.length > 0 && (
            <div className="flex-1 bg-yellow-100 border border-yellow-400 text-yellow-900 px-4 py-3 rounded relative">
              <p className="font-semibold mb-2">Pending Works</p>
              <ul className="list-disc pl-5 max-h-60 overflow-y-auto text-sm">
                {unpostedPastSubtasks.map((subtask, index) => (
                  <li key={index} className="mb-1 capitalize">
                    {
                      console.log("subtask", subtask)
                    }
                    <span className="font-medium">{subtask.task}</span> - {subtask.taskName} <br />

                    <span className="text-gray-600 text-xs">
                      Client: {subtask.client} | Date:{' '}
                      {format(new Date(subtask.date), 'dd MMM yyyy')}<br />
                      Month:{' '} {subtask.taskId?.projectId ? subtask.taskId.projectId.name : 'N/A'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Today's Works Panel */}
          {todaysWorks.length > 0 && (
            <div className="flex-1 bg-green-100 border border-green-400 text-green-900 px-4 py-3 rounded relative">
              <p className="font-semibold mb-2">Today's Works</p>
              <ul className="list-disc pl-5 max-h-60 overflow-y-auto text-sm">
                {todaysWorks.map((subtask, index) => (
                  <li key={index} className="mb-1 capitalize">
                    <span className="font-medium">{subtask.task}</span> - {subtask.taskName} <br />
                    <span className="text-gray-600 text-xs">
                      Client: {subtask.client} | Date:{' '}
                      {format(new Date(subtask.date), 'dd MMM yyyy')}<br />
                      Month:{' '} {subtask.taskId?.projectId ? subtask.taskId.projectId.name : 'N/A'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Upcoming Works Panel */}
          {upcomingWorks.length > 0 && (
            <div className="flex-1 bg-blue-100 border border-blue-400 text-blue-900 px-4 py-3 rounded relative">
              <p className="font-semibold mb-2">Upcoming Works (Next 2 Days)</p>
              <ul className="list-disc pl-5 max-h-60 overflow-y-auto text-sm">
                {upcomingWorks.map((subtask, index) => (
                  <li key={index} className="mb-1 capitalize">
                    <span className="font-medium">{subtask.task}</span> - {subtask.taskName} <br />
                    <span className="text-gray-600 text-xs">
                      Client: {subtask.client} | Date:{' '}
                      {format(new Date(subtask.date), 'dd MMM yyyy')}<br />
                      Month:{' '} {subtask.taskId?.projectId ? subtask.taskId.projectId.name : 'N/A'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}


      {/* Rest of your page */}
      <div className="flex flex-col space-y-4 mb-6">
        <div className="flex flex-row justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Client Calendars</h2>
          <div className="text-center mb-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-primary">
              {format(selectedDate || currentDate, 'MMMM , yyyy')}
            </h2>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-4 ">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label htmlFor="month-select" className="font-medium">
                Month:
              </label>
              <select
                id="month-select"
                value={months[currentDate.getMonth()]}
                onChange={handleMonthChange}
                className="border border-gray-300 rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {months.map((month) => (
                  <option key={month} value={month}>
                    {month}
                  </option>
                ))}
              </select>
            </div>

            {/* Year Selector */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="calendar-year-select"
                className="font-medium"
              >
                Year:
              </label>
              <select
                id="calendar-year-select"
                value={currentDate.getFullYear()}
                onChange={handleCalendarYearChange}
                className="border border-gray-300 rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {allYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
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

          {/* Navigation Buttons */}
          <div className="flex justify-between md:justify-end items-center gap-2 ml-auto w-full">
            <button
              onClick={() =>
                handleMonthChange({
                  target: {
                    value: months[
                      (currentDate.getMonth() - 1 + 12) % 12
                    ],
                  },
                })
              }
              className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded border border-gray-300"
            >
              Previous
            </button>
            <button
              onClick={() =>
                handleMonthChange({
                  target: {
                    value: months[(currentDate.getMonth() + 1) % 12],
                  },
                })
              }
              className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded border border-gray-300"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Client Calendars */}
      {clients.length === 0 ? (
        <div className="text-center py-10 text-gray-600 text-lg">
          No clients found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {clients.map((client) => (
            <div
              key={client._id}
              className="border border-gray-300 p-4 rounded-lg bg-white shadow-sm relative"
            >
              <h3 className="text-xl capitalize font-semibold pb-4 text-center">
                {client.client}
              </h3>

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
                subtaskSchedules={subtaskSchedules.filter(
                  (s) => s.clientId?._id === client._id
                )}
                onDateClick={(date) => handleDateClick(date, client)}
              />
            </div>
          ))}
        </div>
      )}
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
              <h2 className="text-2xl font-bold capitalize">
                {fullscreenClient.client}'s Calendar
              </h2>
              <div className="text-center mb-4">
                <h2 className="text-2xl sm:text-3xl font-bold text-primary">
                  {format(selectedDate || currentDate, 'MMMM d, yyyy')}
                </h2>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <select
                    value={months[currentDate.getMonth()]}
                    onChange={handleMonthChange}
                    className="border border-gray-300 rounded px-3 py-1"
                  >
                    {months.map((month) => (
                      <option key={month} value={month}>
                        {month}
                      </option>
                    ))}
                  </select>
                  <select
                    value={currentDate.getFullYear()}
                    onChange={handleCalendarYearChange}
                    className="border border-gray-300 rounded px-3 py-1"
                  >
                    {allYears.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <CalendarViewFullScreen
              currentDate={currentDate}
              client={fullscreenClient}
              subtaskSchedules={subtaskSchedules.filter(
                (s) => s.clientId?._id === fullscreenClient._id
              )}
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

      {/* Subtask Selection Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <ClientCalendarModal
            setSubtaskSchedules={setSubtaskSchedules}
            client={selectedClient}
            date={selectedDate}
            onClose={() => setIsModalOpen(false)}
            onSave={handleSubtaskSelection}
            saveButtonLoading={saveButtonLoading}
          />
        </div>
      )}
    </div>
  );
};

export default CalendarPage;
