import publications from "../data/publications.json";


export type Publication = (typeof publications)[number];


export function getPublication(
    id: string | null | undefined
): Publication | null {

    if (!id) {
        return null;
    }

    return publications.find(
        publication => publication.id === id
    ) ?? null;
}


export function getPublications(): Publication[] {

    return [...publications].sort(
        (a, b) => b.year - a.year
    );
}


export function getPublicationsByYear(
    year: number
): Publication[] {

    return getPublications().filter(
        publication => publication.year === year
    );
}


export function getPublicationsByMember(
    memberId: string
): Publication[] {

    return getPublications().filter(
        publication => publication.authors.some(
            author => author.member_id === memberId
        )
    );
}


export function getPublicationsByResearch(
    researchId: string
): Publication[] {

    return getPublications().filter(
        publication => publication.research_ids.some(
            id => id === researchId
        )
    );
}


export function getPublicationsByProject(
    projectId: string
): Publication[] {

    return getPublications().filter(
        publication => publication.project_ids.some(
            id => id === projectId
        )
    );
}


export function getFeaturedPublications(): Publication[] {

    return getPublications().filter(
        publication => publication.featured
    );
}