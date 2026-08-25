"use client"

import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const OrderDetailsFieldsDropDown = (props) => {
    // Ensure options is an array
    const optionsArray = Array.isArray(props.options) ? props.options : []

    const handleValueChange = (value) => {
        if (props.onChange) props.onChange(value)
        if (props.onSelect) props.onSelect(value)
    }

    return (
        <div className="flex flex-col gap-1">
            <Label htmlFor="dropdown" className="text-xs font-medium text-muted-foreground">{props.name}</Label>
            <Select value={props.value ?? ""} onValueChange={handleValueChange}>
                <SelectTrigger id="dropdown" className="h-8 text-sm" style={{ width: props.width }}>
                    <SelectValue placeholder="Select an option" />
                </SelectTrigger>
                <SelectContent>
                    {optionsArray.length > 0 ? (
                        optionsArray.map((option, index) => (
                            <SelectItem key={index} value={String(option.value ?? option)}>
                                {option.label ?? String(option)}
                            </SelectItem>
                        ))
                    ) : (
                        <div className="p-2 text-sm text-gray-500">No options available</div>
                    )}
                </SelectContent>
            </Select>
        </div>
    )
}

export default OrderDetailsFieldsDropDown