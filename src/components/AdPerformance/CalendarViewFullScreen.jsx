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

const CalendarViewFullScreen = ({ currentDate, adPerformance, onDateClick }) => {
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

          const daySchedules = adPerformance.filter(s => isSameDay(new Date(s.date), day));





          let bgColor = 'bg-white';
          let borderColor = 'border-gray-200';

          // if (hasSubtasks) {
          //   if (isFuture) {
          //     bgColor = 'bg-blue-50';
          //     borderColor = 'border-blue-200';
          //   } else {
          //     bgColor = allPosted ? 'bg-green-50' : 'bg-red-50';
          //     borderColor = allPosted ? 'border-green-200' : 'border-red-200';
          //   }
          // }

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
              {daySchedules.length !== 0 && (
                <div className="mt-1 flex flex-col gap-1 overflow-y-auto max-h-[90px] sm:max-h-[160px] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                  <div
                    className="text-xs p-1 rounded truncate mt-1"
                    style={{
                      backgroundColor: '#05438a',
                      color: 'white'
                    }}
                    title={`${daySchedules[0]?.leadCount} leads`}
                  >
                    {daySchedules[0]?.leadCount} Leads
                  </div>
                  <div
                    className="text-xs p-1 rounded truncate mt-1"
                    style={{
                      backgroundColor: '#05438a',
                      color: 'white'
                    }}
                    title={`$${daySchedules[0]?.adSpend} spend`}
                  >
                    ₹{daySchedules[0]?.adSpend} Spend
                  </div>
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
