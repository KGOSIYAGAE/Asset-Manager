import React, { useEffect, useState } from "react";
import { handleTimeStamp } from "../../../utils/dateConverter";

function DateTimePicker({ label, value, minimumDate, setOnChange }) {
  const [date, setDate] = useState();

  useEffect(() => {
    setDate(handleTimeStamp(value));
  }, [value]);
  return (
    <div className="calender-picker group focus-within:border-red-600 ">
      <span className="w-fit  text-zinc-500 -mt-5 bg-white transition-colors group-focus-within:text-red-600">{label}</span>
      <input
        type="date"
        className="flex items-center w-full bg-transparent text-zinc-800 outline-none
      disabled:cursor-not-allowed disabled:text-zinc-400
      [&::-webkit-calendar-picker-indicator]:cursor-pointer
      [&::-webkit-calendar-picker-indicator]:opacity-50
      [&::-webkit-calendar-picker-indicator]:transition-opacity
      [&::-webkit-calendar-picker-indicator]:hover:opacity-100
      group-focus-within:[&::-webkit-calendar-picker-indicator]:opacity-100
      [&::-webkit-datetime-edit-fields-wrapper]:p-0
      [&::-webkit-datetime-edit-month-field:focus]:bg-red-100
      [&::-webkit-datetime-edit-day-field:focus]:bg-red-100
      [&::-webkit-datetime-edit-year-field:focus]:bg-red-100
      [&::-webkit-datetime-edit-month-field:focus]:text-red-700
      [&::-webkit-datetime-edit-day-field:focus]:text-red-700
      [&::-webkit-datetime-edit-year-field:focus]:text-red-700"
        value={date}
        min={minimumDate}
        onChange={(e) => {
          setOnChange(e.target.value);
        }}
      />
    </div>
  );
}

export default DateTimePicker;
