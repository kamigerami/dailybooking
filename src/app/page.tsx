import { DateNavigator } from "@/components/DateNavigator";
import { BookingTimeline } from "@/components/BookingTimeline";
import { AdminPanel } from "@/components/AdminPanel";

export default function Home() {
  return (
    <main className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
      <DateNavigator />
      <BookingTimeline />
      <AdminPanel />
    </main>
  );
}
