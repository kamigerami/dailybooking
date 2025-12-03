"use client";

import * as React from "react";
import { Plus, Trash2, Settings } from "lucide-react";
import { useBookingStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer";

export function AdminPanel() {
    const { companies, addCompany, removeCompany, fetchCompanies } = useBookingStore();
    const [newCompany, setNewCompany] = React.useState("");

    React.useEffect(() => {
        fetchCompanies();
    }, [fetchCompanies]);

    const handleAdd = async () => {
        if (newCompany.trim()) {
            try {
                await addCompany(newCompany.trim());
                setNewCompany("");
            } catch (error) {
                console.error('Failed to add company:', error);
            }
        }
    };

    return (
        <Drawer>
            <DrawerTrigger asChild>
                <Button variant="outline" size="icon" className="fixed bottom-4 right-4 z-50 rounded-full h-12 w-12 shadow-lg">
                    <Settings className="h-6 w-6" />
                </Button>
            </DrawerTrigger>
            <DrawerContent>
                <div className="mx-auto w-full max-w-md">
                    <DrawerHeader>
                        <DrawerTitle>Admin Panel</DrawerTitle>
                        <DrawerDescription>Manage company names for bookings.</DrawerDescription>
                    </DrawerHeader>
                    <div className="p-4 space-y-4">
                        <div className="flex gap-2">
                            <Input
                                placeholder="New company name"
                                value={newCompany}
                                onChange={(e) => setNewCompany(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                            />
                            <Button onClick={handleAdd} size="icon">
                                <Plus className="h-4 w-4" />
                            </Button>
                        </div>
                        <div className="max-h-[300px] overflow-y-auto space-y-2">
                            {companies.map((company) => (
                                <div
                                    key={company}
                                    className="flex items-center justify-between p-3 rounded-lg bg-secondary/50"
                                >
                                    <span className="font-medium">{company}</span>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                                        onClick={() => removeCompany(company)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                    <DrawerFooter>
                        <DrawerClose asChild>
                            <Button variant="outline">Close</Button>
                        </DrawerClose>
                    </DrawerFooter>
                </div>
            </DrawerContent>
        </Drawer>
    );
}
