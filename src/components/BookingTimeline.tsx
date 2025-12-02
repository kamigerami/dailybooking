"use client";

import * as React from "react";
import { format, addMinutes } from "date-fns";
import { useBookingStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { BookingModal } from "./BookingModal";
import { Button } from "@/components/ui/button";
import { CalendarClock, Info } from "lucide-react";

// Generate 30-minute intervals from 08:00 to 18:00
const TIME_SLOTS = Array.from({ length: 20 }, (_, i) => {
    const hour = Math.floor(i / 2) + 8;
    const minute = (i % 2) * 30;
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
});

export function BookingTimeline() {
    const { selectedDate, bookings, addBooking, isSlotBooked } = useBookingStore();
    const [selectionStart, setSelectionStart] = React.useState<string | null>(null);
    const [selectionEnd, setSelectionEnd] = React.useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [isMounted, setIsMounted] = React.useState(false);

    React.useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) {
        return null;
    }

    const dateStr = format(selectedDate, "yyyy-MM-dd");

    const handleSlotClick = (time: string) => {
        if (isSlotBooked(dateStr, time)) return;

        if (!selectionStart) {
            // Start selection
            setSelectionStart(time);
            setSelectionEnd(null);
        } else {
            // If clicking before start, reset and start new selection
            if (time < selectionStart) {
                setSelectionStart(time);
                setSelectionEnd(null);
                return;
            }

            // Check if any slot in between is booked
            const startIndex = TIME_SLOTS.indexOf(selectionStart);
            const endIndex = TIME_SLOTS.indexOf(time);
            const range = TIME_SLOTS.slice(startIndex, endIndex + 1);

            const hasBookedSlot = range.some(t => isSlotBooked(dateStr, t));

            if (hasBookedSlot) {
                // Reset if trying to book over existing booking
                setSelectionStart(time);
                setSelectionEnd(null);
            } else {
                // Complete selection
                setSelectionEnd(time);
                setIsModalOpen(true);
            }
        }
    };

    const handleBookFullDay = () => {
        const start = TIME_SLOTS[0];
        const end = TIME_SLOTS[TIME_SLOTS.length - 1];

        // Check if any slot in the full day is booked
        const hasBookedSlot = TIME_SLOTS.some(t => isSlotBooked(dateStr, t));

        if (!hasBookedSlot) {
            setSelectionStart(start);
            setSelectionEnd(end);
            setIsModalOpen(true);
        }
    };

    const handleConfirmBooking = (companyName: string) => {
        if (selectionStart) {
            const endTimeSlot = selectionEnd || selectionStart;
            // End time is 30 mins after the last selected slot
            const [endHour, endMinute] = endTimeSlot.split(':').map(Number);
            const endDate = addMinutes(new Date(2000, 0, 1, endHour, endMinute), 30);
            const endTime = format(endDate, 'HH:mm');

            addBooking({
                roomId: 'room-1',
                date: dateStr,
                startTime: selectionStart,
                endTime,
                companyName,
            });

            setSelectionStart(null);
            setSelectionEnd(null);
        }
    };

    const isSelected = (time: string) => {
        if (!selectionStart) return false;
        if (selectionStart === time) return true;
        if (!selectionEnd) return false;
        return time >= selectionStart && time <= selectionEnd;
    };

    const isFullDayAvailable = !TIME_SLOTS.some(t => isSlotBooked(dateStr, t));

    return (
        <div className="flex-1 overflow-y-auto p-4 space-y-2 pb-20">
            <div className="flex items-center justify-between mb-4 sticky top-0 z-10 bg-background/95 backdrop-blur py-2">
                <div className="flex items-center text-sm text-muted-foreground">
                    <Info className="w-4 h-4 mr-2" />
                    {selectionStart && !selectionEnd
                        ? "Tap end slot to select range"
                        : "Tap a slot to start booking"}
                </div>
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleBookFullDay}
                    disabled={!isFullDayAvailable}
                    className="shadow-sm"
                >
                    <CalendarClock className="w-4 h-4 mr-2" />
                    Book Full Day
                </Button>
            </div>

            <div className="space-y-1">
                {TIME_SLOTS.map((time, index) => {
                    const booked = isSlotBooked(dateStr, time);
                    const booking = bookings.find(
                        (b) => b.date === dateStr && b.startTime === time
                    );

                    const isContinuation = !booking && booked;
                    const selected = isSelected(time);

                    // Visual connection logic
                    const isRangeStart = selectionStart === time;
                    const isRangeEnd = selectionEnd === time;
                    const isRangeMiddle = selected && !isRangeStart && !isRangeEnd;

                    return (
                        <div
                            key={time}
                            onClick={() => handleSlotClick(time)}
                            className={cn(
                                "flex items-center px-4 py-3 transition-all duration-200 relative",
                                // Base styles
                                booked ? "cursor-not-allowed opacity-60" : "cursor-pointer",
                                // Selection styles
                                selected ? "bg-primary/10" : "hover:bg-accent/50",
                                // Rounded corners for range ends
                                isRangeStart && "rounded-t-xl",
                                isRangeEnd && "rounded-b-xl",
                                (!selectionEnd && isRangeStart) && "rounded-xl",
                                // Borders
                                selected ? "border-primary/20" : "border-transparent",
                                "border-x",
                                isRangeStart && "border-t",
                                isRangeEnd && "border-b",
                                (!selectionEnd && isRangeStart) && "border",
                                !selected && "rounded-lg border my-1"
                            )}
                        >
                            <div className={cn(
                                "w-16 text-sm font-medium transition-colors",
                                selected ? "text-primary" : "text-muted-foreground"
                            )}>
                                {time}
                            </div>

                            {/* Connecting line for range */}
                            {selected && !isRangeEnd && selectionEnd && (
                                <div className="absolute left-[2.4rem] top-1/2 w-0.5 h-full bg-primary/20 -z-10" />
                            )}

                            <div className={cn(
                                "flex-1 pl-4 border-l transition-colors",
                                selected ? "border-primary" : "border-border"
                            )}>
                                {booking ? (
                                    <div className="flex flex-col">
                                        <span className="font-semibold text-foreground">
                                            {booking.companyName}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {booking.startTime} - {booking.endTime}
                                        </span>
                                    </div>
                                ) : isContinuation ? (
                                    <span className="text-xs text-muted-foreground">Reserved</span>
                                ) : selected ? (
                                    <span className="font-medium text-primary">
                                        {isRangeStart ? "Start" : isRangeEnd ? "End" : "Selected"}
                                    </span>
                                ) : (
                                    <span className="text-muted-foreground/50 text-sm">
                                        Available
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            <BookingModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectionStart(null);
                    setSelectionEnd(null);
                }}
                onConfirm={handleConfirmBooking}
                timeSlot={selectionStart && selectionEnd ? `${selectionStart} - ${selectionEnd}` : selectionStart}
                dateStr={format(selectedDate, "PPP")}
            />
        </div>
    );
}
