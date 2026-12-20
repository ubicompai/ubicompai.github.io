
import news from "../data/news.json";
import site from "../data/site.json";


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
