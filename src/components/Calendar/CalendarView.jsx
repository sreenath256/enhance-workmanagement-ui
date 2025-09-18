import React from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isAfter,
  isToday,
} from 'date-fns';

const CalendarView = ({ currentDate, subtaskSchedules, onDateClick }) => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const today = new Date();
  const startDayIndex = monthStart.getDay(); // Sunday = 0
  const paddingDays = Array.from({ length: startDayIndex });

  return (
    <div className="w-full overflow-x-auto">
      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-2 min-w-[420px]">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div
            key={day}
            className="text-center font-semibold text-sm sm:text-base text-gray-900 bg-maingreen"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1 min-w-[420px]">
        {/* Padding for first week */}
        {paddingDays.map((_, index) => (
          <div
            key={`empty-${index}`}
            className="min-h-[50px] sm:min-h-[50px] bg-transparent"
          />
        ))}

        {daysInMonth.map(day => {
          const isCurrentDay = isToday(day);
          const daySchedules = subtaskSchedules.filter(s => isSameDay(new Date(s.date), day));

          const daySubtasks = daySchedules.flatMap(schedule =>
            schedule.subtasks.map(subtask => ({
              ...subtask,
              name: subtask.task || subtask.name || 'Unnamed Task',
            }))
          );

          const hasSubtasks = daySubtasks.length > 0;
          const allPosted = hasSubtasks && daySubtasks.every(subtask => subtask.status === 'posted');
          const isFuture = isAfter(day, today) && !isSameDay(day, today);

          let bgColor = 'bg-white';
          let borderColor = 'border-gray-200';

          if (hasSubtasks) {
            if (isFuture) {
              bgColor = 'bg-blue-50';
              borderColor = 'border-blue-200';
            } else {
              bgColor = allPosted ? 'bg-green-50' : 'bg-red-50';
              borderColor = allPosted ? 'border-green-200' : 'border-red-200';
            }
          }

          return (
            <div
              key={day.toString()}
              onClick={() => onDateClick(day)}
              className={`
                flex flex-col p-2 rounded-lg transition-all duration-200
                cursor-pointer hover:shadow-md hover:border-primary
                min-h-[50px] sm:min-h-[50px]
                border ${borderColor} ${bgColor}
                relative
              `}
            >
              <span
                className={`text-xs sm:text-sm font-semibold ${
                  isCurrentDay ? 'text-primary' : 'text-gray-800'
                }`}
              >
                {format(day, 'd')}
              </span>

              {hasSubtasks && (
                <div className="mt-1 text-[10px] sm:text-xs truncate text-gray-600">
                  {daySubtasks.length} Task{daySubtasks.length > 1 ? 's' : ''}
                </div>
              )}

              {/* Optional: Today highlight border */}
              {isCurrentDay && (
                <div className="absolute top-0 left-0 w-full h-full border-2 border-primary rounded-lg pointer-events-none" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarView;
