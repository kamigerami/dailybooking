export interface Booking {
  id: string;
  roomId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  companyName: string;
  checkedInAt?: string; // ISO timestamp
}

export interface TimeSlot {
  time: string; // HH:mm
  available: boolean;
  booking?: Booking;
}

export const INITIAL_COMPANY_NAMES = [
  "Code Labs",
];
