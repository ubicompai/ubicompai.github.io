
import news from "../data/news.json";
import site from "../data/site.json";

import { getPublication } from "./publications";
import { getActiveMembers, getAlumni, getMemberName } from "./members";


export type News = (typeof news)[number];


// Retrieve a single news record

export function getNewsItem(
    id: string | null | undefined
): News | null {

    if (!id) {
        return null;
    }

    return news.find(
        item => item.id === id
    ) ?? null;
}


// Retrieve all news in reverse chronological order

export function getNews(): News[] {

    return [...news].sort(
        (a, b) => b.date.localeCompare(a.date)
    );
}


// Retrieve recent news

export function getRecentNews(
    count: number = site.home.recent_news_count
): News[] {

    return getNews().slice(0, count);
}


// Retrieve available news years

export function getNewsYears(): number[] {

    const years = news.map(
        item => Number(item.date.slice(0, 4))
    );

    return [...new Set(years)].sort(
        (a, b) => b - a
    );
}


// Retrieve news from a particular year

export function getNewsByYear(
    year: number
): News[] {

    return getNews().filter(
        item => Number(item.date.slice(0, 4)) === year
    );
}


// Retrieve news by category

export function getNewsByCategory(
    category: string
): News[] {

    return getNews().filter(
        item => item.category === category
    );
}
// Format dates without inventing a day for month-only archive records.

export function formatNewsDate(date: string): string {

    const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(date);

    if (!match) {
        return date;
    }

    const [, year, month, day] = match;

    const isoDate = `${year}-${month}-${day ?? "01"}`;
    const parsed = new Date(`${isoDate}T00:00:00Z`);

    if (Number.isNaN(parsed.getTime()) ||
        parsed.toISOString().slice(0, 10) !== isoDate) {
        return date;
    }

    return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
        ...(day ? { day: "numeric" } : {}),
        timeZone: "UTC"
    }).format(parsed);
}


// In publication announcements, emphasize only the first author of each paper.
// In other announcements, emphasize all named laboratory members and alumni.
// Resolve identities using the publication and member utilities.

export interface NewsMessagePart {
    text: string;
    bold: boolean;
}


export function getNewsMessageParts(item: News): NewsMessagePart[] {

    const names = new Set<string>();

    const addName = (name: string | null | undefined) => {
        const value = name?.trim();
        if (value) names.add(value);
    };

    if (item.category === "publication") {

        // Only first authors are eligible for highlighting in paper news,
        // even if other coauthors are listed in member_ids.
        for (const id of item.publication_ids) {
            const author = getPublication(id)?.authors[0];
            if (!author) continue;

            addName(getMemberName(author.member_id));
            addName(author.name);
        }

    } else {

        // Match known laboratory members, including former members.
        // This also works when a historical announcement lacks member_ids.
        for (const member of [...getActiveMembers(), ...getAlumni()]) {
            addName(member.name);
            addName(member.name_ko);
        }

        // Include any explicitly associated members with another status.
        for (const id of item.member_ids) {
            addName(getMemberName(id));
        }
    }

    if (!names.size) {
        return [{ text: item.message, bold: false }];
    }

    const escapedNames = [...names]
        .sort((a, b) => b.length - a.length)
        .map(name => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

    // Match full names, including names followed by possessive punctuation.
    const pattern = new RegExp(
        `(?<![\\p{L}\\p{N}])(${escapedNames.join("|")})(?![\\p{L}\\p{N}])`,
        "gu"
    );

    return item.message
        .split(pattern)
        .filter(part => part.length > 0)
        .map(part => ({ text: part, bold: names.has(part) }));
}
