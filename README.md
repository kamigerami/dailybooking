# Meeting Room Booking System

A modern, real-time meeting room booking application built with Next.js, featuring a full-screen Kiosk Mode for tablets and comprehensive booking management.

## Features

### 📅 Full Booking Interface
- **Interactive Timeline**: 30-minute time slots from 08:00 to 18:00
- **Multi-slot Selection**: Click and drag to book multiple consecutive slots
- **Company Color Coding**: Visual distinction between different companies
- **Real-time Sync**: Automatic updates every 10 seconds
- **Admin Panel**: Manage company names and bookings

![Full Schedule View](./docs/screenshots/main_with_kiosk_button.png)

### 📱 Kiosk Mode
- **High-Contrast Display**: Green (Available) / Red (Busy) status
- **Quick Booking**: One-tap booking for 15m, 30m, or 60m
- **Current Meeting Display**: Shows active booking details
- **Next Meeting Preview**: Countdown to upcoming bookings
- **Touch-Optimized**: Designed for tablets mounted outside meeting rooms

![Kiosk Mode](./docs/screenshots/kiosk_free_state.png)

### ✅ Check-in System
- **Ghost Booking Prevention**: Users must check in within 15 minutes of meeting start
- **Auto-Release**: Unclaimed bookings become available for others
- **Claim Feature**: Take over abandoned bookings instantly
- **Visual Status**: Checkmark icon for confirmed bookings

![Checkin Mode](./docs/screenshots/kiosk_checkin_state.png)


## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **State Management**: Zustand
- **Database**: Vercel Postgres (Neon)
- **Deployment**: Vercel

## Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database (Vercel Postgres recommended)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd prime-radiation
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file with your database credentials:
```env
DATABASE_URL=your_postgres_connection_string
```

4. Initialize the database:
```bash
# Visit http://localhost:3000/api/init-db after starting the dev server
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) to use the app

## Usage

### Regular Booking View
1. Select a date using the date navigator
2. Click on a time slot to start booking
3. Click on another slot to select a range
4. Choose a company from the dropdown
5. Confirm the booking

### Kiosk Mode
1. Click "Kiosk Mode" button in the header
2. For quick bookings: tap 15m, 30m, or 60m buttons
3. For full schedule: tap "📅 Full Schedule" to return to regular view

### Check-in
- Check-in buttons appear 10 minutes before meeting start
- Must check in within 15 minutes of start time
- Unchecked bookings show "Claim" button for others to take over

## API Routes

- `GET /api/bookings` - Fetch all bookings
- `POST /api/bookings` - Create a new booking
- `DELETE /api/bookings?id={id}` - Delete a booking
- `POST /api/bookings/check-in` - Check in to a booking
- `GET /api/companies` - Fetch all companies
- `POST /api/companies` - Add a new company
- `DELETE /api/companies?name={name}` - Remove a company

## Project Structure

```
src/
├── app/
│   ├── api/          # API routes
│   ├── kiosk/        # Kiosk mode page
│   └── page.tsx      # Main booking page
├── components/       # React components
├── lib/
│   ├── db.ts         # Database connection
│   ├── store.ts      # Zustand state management
│   └── types.ts      # TypeScript types
└── styles/           # Global styles
```

## License

MIT
