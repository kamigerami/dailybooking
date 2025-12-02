// Generate consistent colors for companies
const COMPANY_COLORS = [
    { bg: 'bg-blue-500/20', border: 'border-blue-500/40', text: 'text-blue-700 dark:text-blue-300', solid: 'bg-blue-500' },
    { bg: 'bg-purple-500/20', border: 'border-purple-500/40', text: 'text-purple-700 dark:text-purple-300', solid: 'bg-purple-500' },
    { bg: 'bg-emerald-500/20', border: 'border-emerald-500/40', text: 'text-emerald-700 dark:text-emerald-300', solid: 'bg-emerald-500' },
    { bg: 'bg-amber-500/20', border: 'border-amber-500/40', text: 'text-amber-700 dark:text-amber-300', solid: 'bg-amber-500' },
    { bg: 'bg-rose-500/20', border: 'border-rose-500/40', text: 'text-rose-700 dark:text-rose-300', solid: 'bg-rose-500' },
    { bg: 'bg-cyan-500/20', border: 'border-cyan-500/40', text: 'text-cyan-700 dark:text-cyan-300', solid: 'bg-cyan-500' },
    { bg: 'bg-indigo-500/20', border: 'border-indigo-500/40', text: 'text-indigo-700 dark:text-indigo-300', solid: 'bg-indigo-500' },
    { bg: 'bg-pink-500/20', border: 'border-pink-500/40', text: 'text-pink-700 dark:text-pink-300', solid: 'bg-pink-500' },
    { bg: 'bg-teal-500/20', border: 'border-teal-500/40', text: 'text-teal-700 dark:text-teal-300', solid: 'bg-teal-500' },
    { bg: 'bg-orange-500/20', border: 'border-orange-500/40', text: 'text-orange-700 dark:text-orange-300', solid: 'bg-orange-500' },
];

// Map to store company -> color index
const companyColorMap = new Map<string, number>();
let nextColorIndex = 0;

export function getCompanyColor(companyName: string) {
    if (!companyColorMap.has(companyName)) {
        companyColorMap.set(companyName, nextColorIndex % COMPANY_COLORS.length);
        nextColorIndex++;
    }

    const colorIndex = companyColorMap.get(companyName)!;
    return COMPANY_COLORS[colorIndex];
}

export function getAllCompanyColors(companies: string[]) {
    return companies.map(company => ({
        company,
        color: getCompanyColor(company)
    }));
}
