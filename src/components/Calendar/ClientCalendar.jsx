import React, { useState } from 'react';
import Calendar from 'react-calendar';
import SubtaskModal from './SubtaskModal';
import dayjs from 'dayjs';

const ClientCalendar = ({ client, schedule, selectedMonth, selectedYear, refreshSchedules }) => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleDayClick = (date) => {
    setSelectedDate(date);
    setModalOpen(true);
  };

  const tileContent = ({ date }) => {
    const tasksOnDate = schedule.find(s => dayjs(s.date).isSame(date, 'day'));
    if (!tasksOnDate) return null;

    return (
      <ul className="text-xs mt-1">
        {tasksOnDate.subtasks.map((task, i) => (
          <li key={i} className="text-blue-600 truncate">{task.name}</li>
        ))}
      </ul>
    );
  };

  return (
    <div className="border rounded-xl p-4 shadow">
      <h2 className="font-semibold text-lg mb-2 capitalize">{client.client}</h2>

      <Calendar
        value={new Date(selectedYear, selectedMonth - 1)}
        onClickDay={handleDayClick}
        tileContent={tileContent}
      />

      {modalOpen && (
        <SubtaskModal
          clientId={client._id}
          date={selectedDate}
          onClose={() => setModalOpen(false)}
          refresh={refreshSchedules}
        />
      )}
    </div>
  );
};

export default ClientCalendar;
