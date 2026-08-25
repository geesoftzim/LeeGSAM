"use client";

import React from "react";
import { Label } from "@/components/ui/label";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// Sanitize any value before handing it to react-datepicker.
// Returns a valid Date or null — never an invalid/ancient Date.
function safeDate(value) {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  if (isNaN(d.getTime())) return null;
  if (d.getFullYear() <= 1) return null; // API sentinel for "no date"
  return d;
}

const DatePickerFields = (props) => {
  const [selectedDate, setSelectedDate] = React.useState(() => safeDate(props.value));

  React.useEffect(() => {
    setSelectedDate(safeDate(props.value));
  }, [props.value]);

  const handleDateChange = (date) => {
    setSelectedDate(date);
    if (props.onDateChange) {
      props.onDateChange(date);
    }
  };

  // Wrapper style: fixed width when provided, otherwise stretch to fill (flex-1)
  const wrapperStyle = props.width
    ? { width: props.width, flex: "none" }
    : { flex: 1, minWidth: 0 };

  try {
    return (
      <div className="flex items-center gap-3">
        {props.name && (
          <Label
            htmlFor={props.name}
            className="w-32 text-xs font-medium whitespace-nowrap"
          >
            {props.name}
          </Label>
        )}
        <div style={wrapperStyle}>
          <DatePicker
            selected={selectedDate}
            onChange={handleDateChange}
            dateFormat={props.dateFormat || "dd/MM/yyyy"}
            placeholderText={props.placeholder || "Select date"}
            shouldCloseOnSelect={true}
            className="w-full px-3 py-2 text-sm border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-colors"
            wrapperClassName="w-full"
            popperClassName="z-50"
            id={props.name}
            disabled={props.disabled}
          />
        </div>
      </div>
    );
  } catch (e) {
    console.error("DatePickerFields render error:", e);
    return (
      <div className="flex items-center gap-3">
        {props.name && (
          <Label className="w-32 text-xs font-medium whitespace-nowrap">
            {props.name}
          </Label>
        )}
        <div style={wrapperStyle}>
          <DatePicker
            selected={null}
            onChange={handleDateChange}
            dateFormat="dd/MM/yyyy"
            placeholderText="Select date"
            shouldCloseOnSelect={true}
            className="w-full px-3 py-2 text-sm border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-colors"
            wrapperClassName="w-full"
            popperClassName="z-50"
            id={props.name}
            disabled={props.disabled}
          />
        </div>
      </div>
    );
  }
};

export default DatePickerFields;