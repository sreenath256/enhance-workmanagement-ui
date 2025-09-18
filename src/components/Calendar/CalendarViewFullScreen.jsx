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

const CalendarViewFullScreen = ({ currentDate, subtaskSchedules, onDateClick }) => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const today = new Date();

  const startDayIndex = monthStart.getDay(); // 0=Sunday
  const paddingDays = Array.from({ length: startDayIndex });

  return (
    <div className="w-full h-full flex flex-col px-2 sm:px-4">
      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div
            key={day}
            className="text-center font-semibold text-sm sm:text-base text-gray-900 bg-maingreen"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 flex-grow">
        {/* Empty leading days */}
        {paddingDays.map((_, index) => (
          <div
            key={`empty-${index}`}
            className="min-h-[60px] sm:min-h-[120px] bg-transparent"
          />
        ))}

        {/* Days */}
        {daysInMonth.map(day => {
          const isCurrentDay = isToday(day);

          const daySchedules = subtaskSchedules.filter(s => isSameDay(new Date(s.date), day));
          const daySubtasks = daySchedules.flatMap(schedule =>
            schedule.subtasks.map(subtask => ({
              ...subtask,
              name: subtask.task || subtask.name || 'Unnamed Task'
            }))
          );

          const hasSubtasks = daySubtasks.length > 0;
          const allPosted = hasSubtasks && daySubtasks.every(subtask => subtask.status === 'posted');
          const isFuture = isAfter(day, today) && !isSameDay(day, today);

          console.log("Subtasks",daySubtasks )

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
                flex flex-col rounded-lg p-2 sm:p-3 transition-all duration-200
                cursor-pointer hover:shadow-md hover:border-primary
                min-h-[80px] sm:min-h-[120px]
                border ${borderColor} ${bgColor}
                relative 
                ${isCurrentDay && '!bg-blue-100'
                }
              `}
            >
              {/* Date label */}
              <span
                className={`text-xs sm:text-sm font-semibold ${isCurrentDay ? 'text-primary' : 'text-gray-700'
                  }`}
              >
                {format(day, 'd')}
              </span>

              {/* Subtasks */}
              {hasSubtasks && (
                <div className="mt-1 flex flex-col gap-1 overflow-y-auto max-h-[90px] sm:max-h-[160px] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                  {daySubtasks.map((subtask, index) => {
                    const isFutureTask = isAfter(day, today) && !isSameDay(day, today);
                    const chipColor = isFutureTask
                      ? 'bg-blue-100 text-blue-700'
                      : subtask.status === 'posted'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700';

                    return (
                      <div
                        key={index}
                        className={`text-[10px] sm:text-xs px-2 py-0.5 rounded-full truncate capitalize ${chipColor}`}
                        title={subtask.name}
                      >
                        • {subtask.name}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Today highlight border */}
              {isCurrentDay && (
                <div className="absolute top-0 left-0 w-full h-full border-2 border-gray-500  rounded-lg pointer-events-none" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarViewFullScreen;
