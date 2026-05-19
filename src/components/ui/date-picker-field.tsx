"use client";

import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type DatePickerFieldProps = {
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  placeholder?: string;
  className?: string;
  align?: "start" | "center" | "end";
  disabledBefore?: Date;
};

export function DatePickerField({
  value,
  onChange,
  placeholder = "Choisir une date",
  className,
  align = "start",
  disabledBefore,
}: DatePickerFieldProps) {
  const minDate = disabledBefore ?? new Date();
  minDate.setHours(0, 0, 0, 0);

  return (
    <Popover>
      <PopoverTrigger
        nativeButton={false}
        render={
          <Button
            type="button"
            variant="outline"
            className={cn(
              "h-10 w-full justify-between px-3 font-normal",
              !value && "text-muted-foreground",
              className
            )}
          />
        }
      >
        {value ? format(value, "PPP", { locale: fr }) : placeholder}
        <CalendarIcon className="size-4 opacity-50" />
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align={align}>
        <Calendar
          mode="single"
          locale={fr}
          selected={value}
          onSelect={onChange}
          disabled={{ before: minDate }}
        />
      </PopoverContent>
    </Popover>
  );
}
