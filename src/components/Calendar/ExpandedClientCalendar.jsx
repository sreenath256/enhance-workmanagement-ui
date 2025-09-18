import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';

const ExpandedClientCalendar = ({ client, currentDate, subtaskSchedules }) => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const [selectedDay, setSelectedDay] = useState(null);

  const getSubtasksForDay = (day) => {
    const schedule = subtaskSchedules.find(s => isSameDay(new Date(s.date), day));
    return schedule ? schedule.subtasks : [];
  };

  return (
    <div className="w-full p-5">
      <h2>{client.name}'s Calendar - {format(currentDate, 'MMMM yyyy')}</h2>
      
      <div className="expanded-grid grid-cols-7 gap-1">
        {daysInMonth.map(day => {
          const daySubtasks = getSubtasksForDay(day);
          return (
            <div 
              key={day.toString()}
              className={`expanded-border border-gray-200 p-1 min-h-[40px] cursor-pointer relative ${daySubtasks.length > 0 ? 'bg-blue-50' : ''} ${selectedDay && isSameDay(selectedDay, day) ? 'selected' : ''}`}
              onClick={() => setSelectedDay(day)}
            >
              <div className="flex justify-between mb-1">
                <span>{format(day, 'd')}</span>
                {daySubtasks.length > 0 && (
                  <span className="bg-blue-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">{daySubtasks.length}</span>
                )}
              </div>
              
              {selectedDay && isSameDay(selectedDay, day) && (
                <div className="mt-2.5 pt-2.5 border-t border-gray-200">
                  <h4 className='m-0 mb-2.5 text-sm'>{format(day, 'EEEE, MMMM d')}</h4>
                  <ul>
                    {daySubtasks.map(subtask => (
                      <li className='m-0 pl-5 text-xs' key={subtask._id}>{subtask.name}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ExpandedClientCalendar;