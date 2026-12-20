export function groupByYear<T>(
    items: T[],
    getYear: (item: T) => number
): { year: number; items: T[] }[] {

    const groups = new Map<number, T[]>();

    for (const item of items) {

        const year = getYear(item);

        if (!groups.has(year)) {
            groups.set(year, []);
        }

        groups.get(year)!.push(item);
    }

    return Array.from(groups.entries())
        .map(([year, items]) => ({
            year,
            items
        }))
        .sort((a, b) => b.year - a.year);
}


// Format an ISO date as YYYY.MM.DD

export function formatDate(
    date: string
): string {

    return date.replace(/-/g, ".");
}

// Extract the year from an ISO date

export function getYear(
    date: string
): number {

    return Number(date.slice(0, 4));
}


export function formatYearRange(

    startYear: number | null,

    endYear: number | null,

    current: boolean = false

): string | null {

    if (current) {

        return startYear

            ? `${startYear}–Present`

            : "Present";
    }


    if (startYear && endYear) {

        return startYear === endYear

            ? `${startYear}`

            : `${startYear}–${endYear}`;
    }


    if (endYear) {

        return `${endYear}`;
    }


    if (startYear) {

        return `${startYear}`;
    }


    return null;
}
