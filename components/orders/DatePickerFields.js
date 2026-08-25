"use client"

import React from "react"
import { Label } from "@/components/ui/label"
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

function safeDate(value) {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  if (isNaN(d.getTime())) return null;
  if (d.getFullYear() <= 1) return null;
  return d;
}

const DatePickerFields = (props) => {
    const [maturityDate, setMaturityDate] = React.useState(() => safeDate(props.value));

    React.useEffect(() => {
        setMaturityDate(safeDate(props.value));
    }, [props.value]);

    const handleDateChange = (date) => {
        setMaturityDate(date);
        console.log(`${props.name} selected:`, date);
        if (props.onDateChange) {
            props.onDateChange(date);
        }
    };

    try {
        return (
            <div className="flex flex-col gap-1">
                <Label className="text-xs font-medium text-muted-foreground" htmlFor={props.name}>{props.name}</Label>
                <DatePicker
                    selected={maturityDate}
                    onChange={handleDateChange}
                    shouldCloseOnSelect={true}
                    showPreviousMonths={false}
                    popperProps={{ strategy: "fixed" }}
                    className="h-8 px-3 py-1 text-sm border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
            </div>
        );
    } catch (e) {
        console.error("DatePickerFields render error:", e);
        return (
            <div className="flex flex-col gap-1">
                <Label className="text-xs font-medium text-muted-foreground" htmlFor={props.name}>{props.name}</Label>
                <DatePicker
                    selected={null}
                    onChange={handleDateChange}
                    shouldCloseOnSelect={true}
                    popperProps={{ strategy: "fixed" }}
                    className="h-8 px-3 py-1 text-sm border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
            </div>
        );
    }
}

export default DatePickerFields