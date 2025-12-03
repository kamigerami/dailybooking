import { create } from 'zustand';
import { Booking } from './types';
import { format } from 'date-fns';

interface BookingState {
    selectedDate: Date;
    bookings: Booking[];
    companies: string[];
    loading: boolean;
    error: string | null;
    setSelectedDate: (date: Date) => void;
    fetchBookings: () => Promise<void>;
    fetchCompanies: () => Promise<void>;
    addBooking: (booking: Omit<Booking, 'id'>) => Promise<void>;
    removeBooking: (id: string) => Promise<void>;
    checkInBooking: (id: string) => Promise<void>;
    isSlotBooked: (date: string, time: string) => boolean;
    addCompany: (name: string) => Promise<void>;
    removeCompany: (name: string) => Promise<void>;
}

export const useBookingStore = create<BookingState>((set, get) => ({
    selectedDate: new Date(),
    bookings: [],
    companies: [],
    loading: false,
    error: null,

    setSelectedDate: (date) => set({ selectedDate: date }),

    fetchBookings: async () => {
        set({ loading: true, error: null });
        try {
            const response = await fetch('/api/bookings');
            if (!response.ok) throw new Error('Failed to fetch bookings');
            const bookings = await response.json();
            set({ bookings, loading: false });
        } catch (error) {
            set({ error: String(error), loading: false });
        }
    },

    fetchCompanies: async () => {
        try {
            const response = await fetch('/api/companies');
            if (!response.ok) throw new Error('Failed to fetch companies');
            const companies = await response.json();
            set({ companies });
        } catch (error) {
            set({ error: String(error) });
        }
    },

    addBooking: async (booking) => {
        // Optimistic update
        const tempId = Math.random().toString(36).substr(2, 9);
        const newBooking = { ...booking, id: tempId };
        set((state) => ({ bookings: [...state.bookings, newBooking] }));

        try {
            const response = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(booking),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to create booking');
            }

            const createdBooking = await response.json();

            // Replace temp booking with real one
            set((state) => ({
                bookings: state.bookings.map((b) =>
                    b.id === tempId ? createdBooking : b
                ),
            }));
        } catch (error) {
            // Rollback on error
            set((state) => ({
                bookings: state.bookings.filter((b) => b.id !== tempId),
                error: String(error),
            }));
            throw error;
        }
    },

    removeBooking: async (id) => {
        // Optimistic update
        const previousBookings = get().bookings;
        set((state) => ({
            bookings: state.bookings.filter((b) => b.id !== id),
        }));

        try {
            const response = await fetch(`/api/bookings?id=${id}`, {
                method: 'DELETE',
            });

            if (!response.ok) throw new Error('Failed to delete booking');
        } catch (error) {
            // Rollback on error
            set({ bookings: previousBookings, error: String(error) });
            throw error;
        }
    },

    checkInBooking: async (id) => {
        // Optimistic update
        const previousBookings = get().bookings;
        const now = new Date().toISOString();

        set((state) => ({
            bookings: state.bookings.map((b) =>
                b.id === id ? { ...b, checkedInAt: now } : b
            ),
        }));

        try {
            const response = await fetch('/api/bookings/check-in', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id }),
            });

            if (!response.ok) throw new Error('Failed to check in');

            // Update with actual server timestamp
            const data = await response.json();
            set((state) => ({
                bookings: state.bookings.map((b) =>
                    b.id === id ? { ...b, checkedInAt: data.checkedInAt } : b
                ),
            }));
        } catch (error) {
            // Rollback on error
            set({ bookings: previousBookings, error: String(error) });
            throw error;
        }
    },

    isSlotBooked: (date, time) => {
        return get().bookings.some((b) => {
            if (b.date !== date) return false;
            return time >= b.startTime && time < b.endTime;
        });
    },

    addCompany: async (name) => {
        // Optimistic update
        set((state) => ({ companies: [...state.companies, name] }));

        try {
            const response = await fetch('/api/companies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to add company');
            }
        } catch (error) {
            // Rollback on error
            set((state) => ({
                companies: state.companies.filter((c) => c !== name),
                error: String(error),
            }));
            throw error;
        }
    },

    removeCompany: async (name) => {
        // Optimistic update
        const previousCompanies = get().companies;
        set((state) => ({
            companies: state.companies.filter((c) => c !== name),
        }));

        try {
            const response = await fetch(`/api/companies?name=${encodeURIComponent(name)}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to remove company');
            }
        } catch (error) {
            // Rollback on error
            set({ companies: previousCompanies, error: String(error) });
            throw error;
        }
    },
}));
