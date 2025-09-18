import React from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  parseISO,
} from 'date-fns';

const CalendarView = ({ currentDate, client, adPerformance, onDateClick }) => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const today = new Date();
  const startDayIndex = monthStart.getDay(); // Sunday = 0
  const paddingDays = Array.from({ length: startDayIndex });

  // Create a map of date to performance entries for quick lookup
  const performanceByDate = {};



  const getPerformanceForDate = (date) => {
    const data = adPerformance.find(entry => isSameDay(parseISO(entry.date), date));
    return data
  };




  return (
    <div className="w-full overflow-x-auto">
      <div className="flex justify-between items-center mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div
            key={day}
            className="border w-full bg-maingreen text-black text-center font-semibold border-gray-200 p-1 min-h-[36px]"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 min-w-[350px]">
        {/* Padding for first week */}
        {paddingDays.map((_, index) => (
          <div
            key={`empty-${index}`}
            className="min-h-[50px] sm:min-h-[50px] bg-transparent"
          />
        ))}

        {daysInMonth.map(day => {
          const dateKey = format(day, 'yyyy-MM-dd');
          const dayPerformance = performanceByDate[dateKey];

          // const havePerformance = adPerformance && adPerformance.find(entry => console.log("Entry", entry));

          const havePerformance = getPerformanceForDate(day);

          return (
            <div
              key={day.toString()}
              className={`
                flex flex-col p-2 rounded-lg transition-all duration-200
                cursor-pointer hover:shadow-md hover:border-primary
                min-h-[70px] 
                border 
                relative
              `}
              onClick={() => onDateClick(day)}
            >
              <div className="font-medium">{format(day, 'd')}</div>
              {havePerformance && (
                <div
                  className="text-xs p-1 rounded truncate mt-1"
                  style={{
                    backgroundColor: '#05438a',
                    color: 'white'
                  }}
                  title={`${havePerformance?.leadCount} leads, $${havePerformance?.adSpend} spend`}
                >
                  {havePerformance?.leadCount} Leads
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarView;