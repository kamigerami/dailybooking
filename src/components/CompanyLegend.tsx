"use client";

import { useBookingStore } from "@/lib/store";
import { getAllCompanyColors } from "@/lib/companyColors";
import { cn } from "@/lib/utils";

export function CompanyLegend() {
    const { companies, bookings, selectedDate } = useBookingStore();
    const { format } = require("date-fns");

    // Get companies that have bookings on the selected date
    const dateStr = format(selectedDate, "yyyy-MM-dd");
    const activeCompanies = companies.filter(company =>
        bookings.some(b => b.date === dateStr && b.companyName === company)
    );

    if (activeCompanies.length === 0) {
        return null;
    }

    const companyColors = getAllCompanyColors(activeCompanies);

    return (
        <div className="px-4 py-3 bg-muted/30 border-b border-border">
            <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-medium text-muted-foreground mr-2">
                    Companies:
                </span>
                {companyColors.map(({ company, color }) => (
                    <div
                        key={company}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background border border-border"
                    >
                        <div className={cn(
                            "w-3 h-3 rounded-full",
                            color.solid
                        )} />
                        <span className="text-xs font-medium">{company}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
