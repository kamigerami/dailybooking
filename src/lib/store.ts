import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Booking, INITIAL_COMPANY_NAMES } from './types';
import { addDays, format } from 'date-fns';

interface BookingState {
    selectedDate: Date;
    bookings: Booking[];
    companies: string[];
    setSelectedDate: (date: Date) => void;
    addBooking: (booking: Omit<Booking, 'id'>) => void;
    removeBooking: (id: string) => void;
    isSlotBooked: (date: string, time: string) => boolean;
    addCompany: (name: string) => void;
    removeCompany: (name: string) => void;
}

export const useBookingStore = create<BookingState>()(
    persist(
        (set, get) => ({
            selectedDate: new Date(),
            bookings: [],
            companies: INITIAL_COMPANY_NAMES,
            setSelectedDate: (date) => set({ selectedDate: date }),
            addBooking: (booking) => set((state) => ({
                bookings: [...state.bookings, { ...booking, id: Math.random().toString(36).substr(2, 9) }]
            })),
            removeBooking: (id) => set((state) => ({
                bookings: state.bookings.filter((b) => b.id !== id)
            })),
            isSlotBooked: (date, time) => {
                return get().bookings.some(b => {
                    if (b.date !== date) return false;
                    return time >= b.startTime && time < b.endTime;
                });
            },
            addCompany: (name) => set((state) => ({
                companies: [...state.companies, name]
            })),
            removeCompany: (name) => set((state) => ({
                companies: state.companies.filter((c) => c !== name)
            })),
        }),
        {
            name: 'booking-storage',
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                bookings: state.bookings,
                companies: state.companies
            }), // Only persist bookings and companies
        }
    )
);
