"use client";

import * as React from "react";
import { format, addMinutes } from "date-fns";
import { useBookingStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { getCompanyColor } from "@/lib/companyColors";
import { BookingModal } from "./BookingModal";
import { CompanyLegend } from "./CompanyLegend";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { CalendarClock, Info, CheckCircle } from "lucide-react";

// Generate 30-minute intervals from 08:00 to 18:00
const TIME_SLOTS = Array.from({ length: 20 }, (_, i) => {
    const hour = Math.floor(i / 2) + 8;
    const minute = (i % 2) * 30;
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
});

export function BookingTimeline() {
    const { selectedDate, bookings, addBooking, removeBooking, checkInBooking, isSlotBooked, fetchBookings, loading, error } = useBookingStore();
    const [selectionStart, setSelectionStart] = React.useState<string | null>(null);
    const [selectionEnd, setSelectionEnd] = React.useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [isMounted, setIsMounted] = React.useState(false);

    React.useEffect(() => {
        setIsMounted(true);
        fetchBookings();

        // Poll for updates every 10 seconds
        const interval = setInterval(fetchBookings, 10000);
        return () => clearInterval(interval);
    }, [fetchBookings]);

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
            <CompanyLegend />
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

            <div className="space-y-0">
                {TIME_SLOTS.map((time, index) => {
                    const booked = isSlotBooked(dateStr, time);
                    const booking = bookings.find(
                        (b) => b.date === dateStr && b.startTime === time
                    );

                    // For continuation slots, find the booking that covers this time
                    const coveringBooking = booking || bookings.find(
                        (b) => b.date === dateStr && time >= b.startTime && time < b.endTime
                    );

                    const isContinuation = !booking && booked;
                    const selected = isSelected(time);

                    // Get company color for booked slots (including continuations)
                    const companyColor = coveringBooking ? getCompanyColor(coveringBooking.companyName) : null;

                    // Check if this is the first or last slot of a booking block
                    const isBookingStart = booking !== undefined;
                    const nextTime = TIME_SLOTS[index + 1];
                    const prevTime = TIME_SLOTS[index - 1];

                    const isNextBooked = nextTime && coveringBooking && isSlotBooked(dateStr, nextTime) &&
                        bookings.some(b => b.date === dateStr && nextTime >= b.startTime && nextTime < b.endTime && b.id === coveringBooking.id);
                    const isPrevBooked = prevTime && coveringBooking && isSlotBooked(dateStr, prevTime) &&
                        bookings.some(b => b.date === dateStr && prevTime >= b.startTime && prevTime < b.endTime && b.id === coveringBooking.id);

                    const isBookingEnd = booked && !isNextBooked;
                    const isBookingMiddle = booked && isPrevBooked && isNextBooked;

                    // Visual connection logic for selection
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
                                booked ? "cursor-not-allowed" : "cursor-pointer",
                                // Booked slot styles with company colors
                                booked && companyColor && `${companyColor.bg} border-x-2 ${companyColor.border}`,
                                // Top border only for booking start
                                isBookingStart && "border-t-2",
                                // Bottom border only for booking end
                                isBookingEnd && "border-b-2",
                                // Rounded corners for booking blocks
                                isBookingStart && !isPrevBooked && "rounded-t-xl",
                                isBookingEnd && "rounded-b-xl",
                                // Selection styles (only for non-booked slots)
                                !booked && selected && "bg-primary/10",
                                !booked && !selected && "hover:bg-accent/50",
                                // Rounded corners for selection range
                                isRangeStart && "rounded-t-xl",
                                isRangeEnd && "rounded-b-xl",
                                (!selectionEnd && isRangeStart) && "rounded-xl",
                                // Borders for selection
                                !booked && selected ? "border-primary/20" : "",
                                !booked && "border-x",
                                !booked && isRangeStart && "border-t",
                                !booked && isRangeEnd && "border-b",
                                (!selectionEnd && isRangeStart) && "border",
                                !selected && !booked && "rounded-lg border my-1"
                            )}
                        >
                            <div className={cn(
                                "w-16 text-sm font-medium transition-colors",
                                selected && !booked ? "text-primary" : "text-muted-foreground",
                                booking && companyColor && companyColor.text
                            )}>
                                {time}
                            </div>

                            {/* Connecting line for range */}
                            {selected && !isRangeEnd && selectionEnd && (
                                <div className="absolute left-[2.4rem] top-1/2 w-0.5 h-full bg-primary/20 -z-10" />
                            )}

                            <div className={cn(
                                "flex-1 pl-4 border-l transition-colors flex justify-between items-center",
                                selected && !booked ? "border-primary" : "border-border",
                                booking && companyColor && companyColor.border
                            )}>
                                {booking ? (
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <span className={cn(
                                                "font-semibold",
                                                companyColor && companyColor.text
                                            )}>
                                                {booking.companyName}
                                            </span>
                                            {booking.checkedInAt && (
                                                <CheckCircle className={cn("w-4 h-4", companyColor?.text)} />
                                            )}
                                        </div>
                                        <span className={cn(
                                            "text-xs",
                                            companyColor ? companyColor.text : "text-muted-foreground"
                                        )}>
                                            {booking.startTime} - {booking.endTime}
                                        </span>
                                    </div>
                                ) : isContinuation ? (
                                    <div className="flex justify-between items-center w-full">
                                        <span className={cn(
                                            "text-xs font-medium",
                                            companyColor && companyColor.text
                                        )}>Reserved</span>

                                        {/* Actions for the booking (rendered in continuation slots for better visibility if needed, 
                                            but usually actions should be on the main block. Let's put them on the main block instead.) */}
                                    </div>
                                ) : selected ? (
                                    <span className="font-medium text-primary">
                                        {isRangeStart ? "Start" : isRangeEnd ? "End" : "Selected"}
                                    </span>
                                ) : (
                                    <span className="text-muted-foreground/50 text-sm">
                                        Available
                                    </span>
                                )}

                                {/* Action Buttons */}
                                {booking && (() => {
                                    const now = new Date();
                                    const [startHour, startMinute] = booking.startTime.split(':').map(Number);
                                    const bookingStart = new Date(selectedDate);
                                    bookingStart.setHours(startHour, startMinute, 0, 0);

                                    const checkInStart = addMinutes(bookingStart, -10);
                                    const checkInEnd = addMinutes(bookingStart, 15);

                                    const isCheckInWindow = now >= checkInStart && now <= checkInEnd;
                                    const isAbandoned = now > checkInEnd && !booking.checkedInAt;

                                    if (isAbandoned) {
                                        return (
                                            <Button
                                                size="sm"
                                                variant="destructive"
                                                className="h-7 text-xs"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    removeBooking(booking.id);
                                                }}
                                            >
                                                Claim
                                            </Button>
                                        );
                                    }

                                    return (
                                        <div className="flex gap-2">
                                            {!booking.checkedInAt && isCheckInWindow && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-7 text-xs bg-background/50 hover:bg-background/80"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        checkInBooking(booking.id);
                                                    }}
                                                >
                                                    Check In
                                                </Button>
                                            )}
                                            <ConfirmationDialog
                                                title="Cancel Booking"
                                                description="Are you sure you want to cancel this booking? This action cannot be undone."
                                                onConfirm={() => removeBooking(booking.id)}
                                                confirmText="Cancel Booking"
                                                cancelText="Keep"
                                                destructive={true}
                                            >
                                                <Button
                                                    size="sm"
                                                    variant="ghost" 
                                                    className="h-7 text-xs text-muted-foreground hover:text-destructive"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                    }}
                                                >
                                                    Cancel
                                                </Button>
                                            </ConfirmationDialog>
                                        </div>
                                    );
                                })()}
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
