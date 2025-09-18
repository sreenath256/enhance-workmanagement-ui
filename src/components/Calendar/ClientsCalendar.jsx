import React from 'react';
import ClientCalendar from './ClientCalendar';

const ClientsCalendar = ({ clients, schedules, selectedMonth, selectedYear, refreshSchedules }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {clients?.map(client => (
        <ClientCalendar
          key={client._id}
          client={client}
          schedule={schedules.filter(s => s.clientId._id === client._id)}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}c
          refreshSchedules={refreshSchedules}
        />
      ))}
    </div>
  );
};

export default ClientsCalendar;
