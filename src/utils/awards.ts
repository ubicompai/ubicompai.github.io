import awards from "../data/awards.json";
import capstoneTeams from "../data/capstone-teams.json";
import members from "../data/members.json";

export interface Award {
    id: string;
    name: string;
    name_ko?: string | null;
    recipients: string[];
    publication_ids?: string[];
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
    publication_only?: boolean;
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
    return events
        .filter(event => !event.publication_only)
        .sort((a, b) => b.year - a.year);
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


// A compact view compatible with the existing PublicationItem and
// faculty profile components. The title is always taken from Award.name.
export interface AwardSummary {
    id: string;
    title: string;
    title_ko: string | null;
    date: string;
    event: string;
}

function summarizeAward(event: AwardEvent, award: Award): AwardSummary {
    return {
        id: award.id,
        title: award.name,
        title_ko: award.name_ko ?? null,
        date: String(event.year),
        event: event.title
    };
}

// Include publication-only recognitions as well as the visible Awards page.
export function getAwardsByPublication(publicationId: string): AwardSummary[] {
    return [...events]
        .sort((a, b) => b.year - a.year)
        .flatMap(event => event.awards
            .filter(award => award.publication_ids?.includes(publicationId))
            .map(award => summarizeAward(event, award)));
}

// Preserve compatibility with member/profile pages that use this lookup.
export function getAwardsByMember(memberId: string): AwardSummary[] {
    const member = members.find(item => item.id === memberId);
    if (!member) return [];

    const normalize = (name: string) => name.trim().toLowerCase();
    const names = new Set([normalize(member.name)]);
    if (member.name_ko) names.add(normalize(member.name_ko));

    return getAwards().flatMap(event => event.awards
        .filter(award => award.recipients.some(recipient =>
            names.has(normalize(recipient.replace(/\s+and (?:his|her|their) joint team$/i, "")))
        ))
        .map(award => summarizeAward(event, award)));
}
