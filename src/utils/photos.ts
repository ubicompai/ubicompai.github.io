import photos from "../data/photos.json";

// Optional display-only controls for each individual photograph.
export interface PhotoStyle {
    position?: string;
    zoom?: number;
    aspect_ratio?: string;
}

export interface Photo {
    image: string;
    caption?: string | null;
    alt?: string | null;
    width?: number;
    height?: number;
    photo_style?: PhotoStyle | null;
}

export interface PhotoEvent {
    id: string;
    title: string;
    date: string;
    location?: string | null;
    photos: Photo[];
}

const events: PhotoEvent[] = photos;

// ISO dates (YYYY-MM-DD) sort naturally in reverse chronological order.
export function getPhotos(): PhotoEvent[] {
    return [...events].sort((a, b) => b.date.localeCompare(a.date));
}

export function getPhotosByYear(): { year: string; events: PhotoEvent[] }[] {
    const groups = new Map<string, PhotoEvent[]>();

    for (const event of getPhotos()) {
        const year = event.date.slice(0, 4);
        const group = groups.get(year) ?? [];
        group.push(event);
        groups.set(year, group);
    }

    return Array.from(groups, ([year, events]) => ({ year, events }));
}

export function formatPhotoDate(date: string): string {
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!parts) return date;

    // Use UTC to avoid shifting the supplied calendar date in other time zones.
    const parsed = new Date(`${date}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime())) return date;

    return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC"
    }).format(parsed);
}
