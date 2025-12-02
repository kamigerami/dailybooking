"use client";

import * as React from "react";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useBookingStore } from "@/lib/store";

interface BookingModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (companyName: string) => void;
    timeSlot: string | null;
    dateStr: string;
}

export function BookingModal({
    isOpen,
    onClose,
    onConfirm,
    timeSlot,
    dateStr,
}: BookingModalProps) {
    const { companies } = useBookingStore();
    const [selectedCompany, setSelectedCompany] = React.useState<string>("");

    const handleConfirm = () => {
        if (selectedCompany) {
            onConfirm(selectedCompany);
            setSelectedCompany(""); // Reset
            onClose();
        }
    };

    return (
        <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DrawerContent>
                <div className="mx-auto w-full max-w-sm">
                    <DrawerHeader>
                        <DrawerTitle>Book Meeting Room</DrawerTitle>
                        <DrawerDescription>
                            Booking for {dateStr} at {timeSlot}
                        </DrawerDescription>
                    </DrawerHeader>
                    <div className="p-4 pb-0 space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                Select Company
                            </label>
                            <Select onValueChange={setSelectedCompany} value={selectedCompany}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a company" />
                                </SelectTrigger>
                                <SelectContent>
                                    {companies.map((name) => (
                                        <SelectItem key={name} value={name}>
                                            {name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DrawerFooter>
                        <Button onClick={handleConfirm} disabled={!selectedCompany}>
                            Confirm Booking
                        </Button>
                        <DrawerClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </DrawerClose>
                    </DrawerFooter>
                </div>
            </DrawerContent>
        </Drawer>
    );
}
