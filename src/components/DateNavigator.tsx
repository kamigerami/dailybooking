"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Monitor } from "lucide-react";
import { format, addDays, subDays, isToday } from "date-fns";
import { useBookingStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

export function DateNavigator() {
    const { selectedDate, setSelectedDate } = useBookingStore();
    const [isMounted, setIsMounted] = React.useState(false);

    React.useEffect(() => {
        setIsMounted(true);
    }, []);

    const handlePreviousDay = () => setSelectedDate(subDays(selectedDate, 1));
    const handleNextDay = () => setSelectedDate(addDays(selectedDate, 1));

    // Simple swipe detection (could be improved with use-gesture)
    const [touchStart, setTouchStart] = React.useState<number | null>(null);
    const [touchEnd, setTouchEnd] = React.useState<number | null>(null);

    const minSwipeDistance = 50;

    const onTouchStart = (e: React.TouchEvent) => {
        setTouchEnd(null);
        setTouchStart(e.targetTouches[0].clientX);
    };

    const onTouchMove = (e: React.TouchEvent) => {
        setTouchEnd(e.targetTouches[0].clientX);
    };

    const onTouchEnd = () => {
        if (!touchStart || !touchEnd) return;
        const distance = touchStart - touchEnd;
        const isLeftSwipe = distance > minSwipeDistance;
        const isRightSwipe = distance < -minSwipeDistance;

        if (isLeftSwipe) {
            handleNextDay();
        }
        if (isRightSwipe) {
            handlePreviousDay();
        }
    };

    if (!isMounted) {
        return (
            <div className="flex items-center justify-between p-4 bg-background/80 backdrop-blur-md border-b sticky top-0 z-10">
                <Button variant="ghost" size="icon" disabled>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="w-[240px] justify-start text-left font-normal text-lg" disabled>
                        <CalendarIcon className="mr-2 h-5 w-5" />
                        <span>Loading...</span>
                    </Button>
                </div>
                <Button variant="ghost" size="icon" disabled>
                    <ChevronRight className="h-6 w-6" />
                </Button>
            </div>
        );
    }

    return (
        <div
            className="flex items-center justify-between p-4 bg-background/80 backdrop-blur-md border-b sticky top-0 z-10"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
        >
            <Button variant="ghost" size="icon" onClick={handlePreviousDay}>
                <ChevronLeft className="h-6 w-6" />
            </Button>

            <div className="flex items-center gap-2">
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            variant={"outline"}
                            className={cn(
                                "w-[240px] justify-start text-left font-normal text-lg",
                                !selectedDate && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="mr-2 h-5 w-5" />
                            {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="center">
                        <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={(date) => date && setSelectedDate(date)}
                            initialFocus
                        />
                    </PopoverContent>
                </Popover>
                {isToday(selectedDate) && (
                    <span className="text-sm font-medium text-primary bg-primary/10 px-2 py-1 rounded-full">
                        Today
                    </span>
                )}
            </div>

            <Button
                variant="outline"
                size="sm"
                onClick={() => window.location.href = '/kiosk'}
                className="gap-2"
            >
                <Monitor className="w-4 h-4" />
                Kiosk Mode
            </Button>

            <Button variant="ghost" size="icon" onClick={handleNextDay}>
                <ChevronRight className="h-6 w-6" />
            </Button>
        </div>
    );
}
