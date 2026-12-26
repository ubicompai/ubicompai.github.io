import researchData from "../data/research.json";


export interface RelatedPublication {
    id: string;
    label?: string;
    venue_label?: string;
    description?: string;
}


export interface ResearchTopic {
    title: string;
    description: string;
    publications?: RelatedPublication[];
}


export interface ResearchGroup {
    title: string;
    description: string;
    image: string;
    image_alt: string;
    image_width: number;
    image_height: number;
    topics: ResearchTopic[];
}


export interface Research {
    id: string;
    title: string;
    title_ko?: string;
    summary?: string;
    description: string;
    numbered?: boolean;
    groups: ResearchGroup[];
}


const research: Research[] = researchData;


// Retrieve a single research area by its stable ID.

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


// Retrieve the title of a research area.

export function getResearchName(
    id: string | null | undefined
): string | null {

    return getResearch(id)?.title ?? null;
}


// Preserve the display order defined in research.json.

export function getResearchAreas(): Research[] {

    return [...research];
}
