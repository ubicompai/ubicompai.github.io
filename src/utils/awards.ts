import awardData from "../data/awards.json";

export interface Award {
    id: string;
    title: string;
    title_ko: string | null;
    // YYYY or YYYY-MM-DD, depending on available information.
    date: string;
    category: string;
    awarding_organization_id: string | null;
    event: string | null;
    description: string | null;
    recipients: {
        name: string;
        member_id: string | null;
    }[];
    publication_ids: string[];
    project_ids: string[];
    album_ids: string[];
    image: string | null;
    url: string | null;
    featured: boolean;
}

const awards: Award[] = awardData;

// 1. Basic Award Retrieval

export function getAward(
    id: string | null | undefined
): Award | null {
    if (!id) {
        return null;
    }

    return awards.find(award => award.id === id) ?? null;
}

// 2. Sorted Awards

export function getAwards(): Award[] {
    return [...awards].sort(
        (a, b) => b.date.localeCompare(a.date)
    );
}

// 3. Awards by Member

export function getAwardsByMember(memberId: string): Award[] {
    return getAwards().filter(award =>
        award.recipients.some(
            recipient => recipient.member_id === memberId
        )
    );
}

// 4. Featured Awards

export function getFeaturedAwards(): Award[] {
    return getAwards().filter(award => award.featured);
}

// 5. Awards by Publication

export function getAwardsByPublication(publicationId: string): Award[] {
    return getAwards().filter(award =>
        award.publication_ids.includes(publicationId)
    );
}
