"use client";

import * as React from "react";
import { format, addMinutes, isWithinInterval } from "date-fns";
import { useBookingStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Clock, CalendarPlus, CheckCircle, AlertCircle } from "lucide-react";

export default function KioskPage() {
    const { bookings, fetchBookings, addBooking, checkInBooking, loading } = useBookingStore();
    const [currentTime, setCurrentTime] = React.useState(new Date());

    // Update time every second
    React.useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Poll bookings every 10 seconds
    React.useEffect(() => {
        fetchBookings();
        const interval = setInterval(fetchBookings, 10000);
        return () => clearInterval(interval);
    }, [fetchBookings]);

    const dateStr = format(currentTime, "yyyy-MM-dd");
    const timeStr = format(currentTime, "HH:mm");

    // Find current booking
    const currentBooking = bookings.find(b => {
        if (b.date !== dateStr) return false;
        return timeStr >= b.startTime && timeStr < b.endTime;
    });

    // Find next booking
    const nextBooking = bookings
        .filter(b => b.date === dateStr && b.startTime > timeStr)
        .sort((a, b) => a.startTime.localeCompare(b.startTime))[0];

    const isBusy = !!currentBooking;

    const handleQuickBook = async (minutes: number) => {
        const startTime = timeStr;
        const endDate = addMinutes(currentTime, minutes);
        const endTime = format(endDate, "HH:mm");

        // Simple check for conflicts with next booking
        if (nextBooking && endTime > nextBooking.startTime) {
            alert("Cannot book: overlaps with next meeting");
            return;
        }

        await addBooking({
            roomId: "room-1",
            date: dateStr,
            startTime,
            endTime,
            companyName: "Walk-in",
        });
    };

    return (
        <div className={cn(
            "min-h-screen flex flex-col p-8 transition-colors duration-500",
            isBusy ? "bg-red-500 text-white" : "bg-green-500 text-white"
        )}>
            {/* Header / Time */}
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-6xl font-bold tracking-tight">
                        {format(currentTime, "HH:mm")}
                    </h1>
                    <p className="text-2xl opacity-90 mt-2">
                        {format(currentTime, "EEEE, MMMM d")}
                    </p>
                </div>
                <div className="flex flex-col items-end gap-4">
                    <Button
                        variant="secondary"
                        size="lg"
                        className={cn(
                            "font-bold text-lg px-6 py-3 h-auto",
                            isBusy ? "bg-white/20 text-white hover:bg-white/30" : "bg-white/20 text-white hover:bg-white/30"
                        )}
                        onClick={() => window.location.href = '/'}
                    >
                        📅 Full Schedule
                    </Button>
                    <div className="text-right">
                        <div className="text-xl font-medium opacity-80 uppercase tracking-widest">
                            Room Status
                        </div>
                        <div className="text-4xl font-bold mt-1">
                            {isBusy ? "BUSY" : "AVAILABLE"}
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col justify-center items-center space-y-12">
                {isBusy ? (
                    <div className="text-center space-y-6">
                        <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-white/20 backdrop-blur-sm">
                            <Clock className="w-16 h-16" />
                        </div>
                        <div>
                            <h2 className="text-3xl font-medium opacity-90">Current Meeting</h2>
                            <p className="text-5xl font-bold mt-4">{currentBooking.companyName}</p>
                            <p className="text-2xl mt-2 opacity-80">
                                {currentBooking.startTime} - {currentBooking.endTime}
                            </p>
                        </div>

                        {/* Check-in Action for Kiosk */}
                        {!currentBooking.checkedInAt && (
                            <Button
                                size="lg"
                                variant="secondary"
                                className="text-red-600 font-bold text-xl px-8 py-6 h-auto"
                                onClick={() => checkInBooking(currentBooking.id)}
                            >
                                <CheckCircle className="w-6 h-6 mr-3" />
                                Check In
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="text-center space-y-8">
                        <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-white/20 backdrop-blur-sm">
                            <CalendarPlus className="w-16 h-16" />
                        </div>
                        <div>
                            <h2 className="text-4xl font-bold">Room is Free</h2>
                            <p className="text-xl mt-2 opacity-90">
                                {nextBooking
                                    ? `Until ${nextBooking.startTime} (${nextBooking.companyName})`
                                    : "For the rest of the day"}
                            </p>
                        </div>

                        {/* Quick Booking Actions */}
                        <div className="grid grid-cols-3 gap-4 w-full max-w-2xl mx-auto">
                            {[15, 30, 60].map((mins) => (
                                <Button
                                    key={mins}
                                    variant="secondary"
                                    className="text-green-600 font-bold text-xl py-8 h-auto flex flex-col gap-2 hover:scale-105 transition-transform"
                                    onClick={() => handleQuickBook(mins)}
                                >
                                    <span>Book</span>
                                    <span className="text-3xl">{mins}m</span>
                                </Button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Footer / Next Meeting */}
            {nextBooking && (
                <div className="bg-black/10 backdrop-blur-md rounded-2xl p-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <AlertCircle className="w-8 h-8 opacity-80" />
                        <div>
                            <p className="text-sm uppercase tracking-wider opacity-70">Up Next</p>
                            <p className="text-xl font-bold">{nextBooking.companyName}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-mono">{nextBooking.startTime}</p>
                        <p className="text-sm opacity-70">Starts in {
                            Math.round((new Date(`${dateStr}T${nextBooking.startTime}`).getTime() - currentTime.getTime()) / 60000)
                        } min</p>
                    </div>
                </div>
            )}
        </div>
    );
}
