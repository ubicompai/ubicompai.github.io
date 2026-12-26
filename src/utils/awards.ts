import awards from "../data/awards.json";
import capstoneTeams from "../data/capstone-teams.json";

export interface Award {
    id: string;
    name: string;
    name_ko?: string | null;
    recipients: string[];
}

export interface AwardEvent {
    id: string;
    year: number;
    title: string;
    title_ko?: string | null;
    category?: string | null;
    category_ko?: string | null;
    hosts_ko?: string | null;
    organizers_ko?: string | null;
    awards: Award[];
    image?: { src: string; alt?: string; width?: number; height?: number } | null;
    links?: { label: string; url: string }[];
}

export interface CapstoneTeam {
    year: number;
    members: string[];
    id?: string;
    name?: string;
    award_ids?: string[];
}

const events: AwardEvent[] = awards;
const teams: CapstoneTeam[] = capstoneTeams;

// Keep original order for events within a year; the source specifies only years.
export function getAwards(): AwardEvent[] {
    return [...events].sort((a, b) => b.year - a.year);
}

export function getAwardsByYear(): { year: number; events: AwardEvent[] }[] {
    const groups = new Map<number, AwardEvent[]>();
    for (const event of getAwards()) {
        const group = groups.get(event.year) ?? [];
        group.push(event);
        groups.set(event.year, group);
    }
    return Array.from(groups, ([year, events]) => ({ year, events }));
}

export function getAward(id: string): { event: AwardEvent; award: Award } | null {
    for (const event of events) {
        const award = event.awards.find(item => item.id === id);
        if (award) return { event, award };
    }
    return null;
}

export function getAwardHref(id: string): string {
    return `/awards/#${encodeURIComponent(id)}`;
}

export function getCapstoneTeamForAward(id: string): CapstoneTeam | undefined {
    return teams.find(team => team.award_ids?.includes(id));
}
