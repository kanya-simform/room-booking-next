const hours = ["9", "10", "11", "12", "1", "2", "3", "4", "5"];

const lanes = [
  {
    floor: "Floor 8",
    bookings: [
      { start: 0, length: 2, tone: "bg-busy" },
      { start: 4, length: 1.5, tone: "bg-primary" },
    ],
  },
  {
    floor: "Floor 9",
    bookings: [
      { start: 1.5, length: 1.5, tone: "bg-primary" },
      { start: 5.5, length: 2.5, tone: "bg-busy" },
    ],
  },
  {
    floor: "Floor 10",
    bookings: [
      { start: 0.5, length: 1, tone: "bg-busy" },
      { start: 3, length: 3, tone: "bg-primary" },
    ],
  },
];

const percent = (value: number) => `${(value / hours.length) * 100}%`;

export function ScheduleBoard() {
  return (
    <div aria-hidden className="flex flex-col gap-3">
      <div className="ml-20 grid grid-cols-9 text-xs text-white/50">
        {hours.map((hour) => (
          <span key={hour}>{hour}</span>
        ))}
      </div>
      {lanes.map((lane) => (
        <div key={lane.floor} className="flex items-center gap-3">
          <span className="w-17 text-sm text-white/70">{lane.floor}</span>
          <div className="relative h-14 flex-1 rounded-md bg-white/5">
            {lane.bookings.map((booking) => (
              <span
                key={booking.start}
                className={`absolute inset-y-1.5 rounded ${booking.tone}`}
                style={{ left: percent(booking.start), width: percent(booking.length) }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
