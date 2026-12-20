import research from "../data/research.json";


export type Research = (typeof research)[number];


export function getResearch(
    id: string | null | undefined
): Research | null {

    if (!id) {
        return null;
    }

    return research.find(
        area => area.id === id
    ) ?? null;
}


export function getResearchName(
    id: string | null | undefined
): string | null {

    return getResearch(id)?.name ?? null;
}


export function getResearchAreas(): Research[] {

    return [...research].sort(
        (a, b) => a.order - b.order
    );
}