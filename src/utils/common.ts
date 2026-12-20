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