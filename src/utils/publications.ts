import bibtex from '../data/publications.bib?raw';
import ieeeStyle from '../data/csl/ieee.csl?raw';
import metadata from '../data/publications.next.json';
import members from '../data/members.json';

import {
    parseBibTeX,
    registerIEEEStyle,
    formatPublicationDetails,
    formatLabReference,
    formatIEEEReference,
    getOriginalBibTeX
} from './citation';
import type { CitationRecord } from './citation';

// Publication categories, in the required display order.
export const PUBLICATION_CATEGORIES = [
    'international_journal',
    'international_conference',
    'domestic_journal',
    'domestic_conference'
] as const;

export type PublicationCategory =
    (typeof PUBLICATION_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<PublicationCategory, string> = {
    international_journal: 'International Journal',
    international_conference: 'International Conference',
    domestic_journal: 'Domestic Journal',
    domestic_conference: 'Domestic Conference'
};

export interface PublicationLink {
    type: string;
    label: string;
    url: string;
}

interface PublicationMetadata {
    id: string;
    short_title?: string;
    short_venue?: string;
    category: PublicationCategory;
    author_member_ids: (string | null)[];
    highlight_author_indices?: number[];
    research_ids: string[];
    project_ids: string[];
    links: PublicationLink[];
    featured: boolean;
    order: number;
}

export interface PublicationAuthor {
    name: string;
    member_id: string | null;
    highlight: boolean;
}

// Preserve the fields used in the original Astro publication pages.
export interface Publication {
    id: string;
    title: string;
    short_title?: string;
    short_venue?: string;
    type: 'journal' | 'conference';
    year: number;
    venue: string;
    authors: PublicationAuthor[];
    doi: string | null;
    volume: string | null;
    issue: string | null;
    pages: string | null;
    research_ids: string[];
    project_ids: string[];
    links: {
        paper: string | null;
        code: string | null;
        project: string | null;
    };
    featured: boolean;

    // Additional fields for the new components.
    category: PublicationCategory;
    order: number;
    article_number: string | null;
    url: string | null;
    resource_links: PublicationLink[];
    citation: CitationRecord;
}

// Merge BibTeX records and site-specific metadata.
function createPublications(
    citations: CitationRecord[],
    records: PublicationMetadata[]
): Publication[] {

    const knownMembers = new Set<string>(members.map(m => m.id));
    const metadataById = new Map<string, PublicationMetadata>();

    for (const record of records) {
        if (metadataById.has(record.id)) {
            throw new Error(`Duplicate publication metadata ID: ${record.id}`);
        }

        if (!PUBLICATION_CATEGORIES.includes(record.category)) {
            throw new Error(`Invalid publication category: ${record.id}`);
        }

        if (!Number.isInteger(record.order) || record.order < 1) {
            throw new Error(`Invalid publication order: ${record.id}`);
        }

        metadataById.set(record.id, record);
    }

    if (citations.length !== metadataById.size) {
        throw new Error('BibTeX and publication metadata counts do not match.');
    }

    return citations.map(citation => {
        const record = metadataById.get(citation.id);

        if (!record) {
            throw new Error(`No metadata for publication: ${citation.id}`);
        }

        if (citation.authors.length !== record.author_member_ids.length) {
            throw new Error(`Author count mismatch: ${citation.id}`);
        }

        const highlights = new Set(record.highlight_author_indices ?? []);

        for (const index of highlights) {
            if (!Number.isInteger(index) || index < 0 ||
                index >= citation.authors.length) {
                throw new Error(`Invalid highlighted author index: ${citation.id}`);
            }
        }

        const authors = citation.authors.map((name, index) => {
            const member_id = record.author_member_ids[index];

            if (member_id !== null && !knownMembers.has(member_id)) {
                throw new Error(`Unknown member ${member_id} in ${citation.id}`);
            }

            return {
                name,
                member_id,
                highlight: member_id !== null || highlights.has(index)
            };
        });

        const type = record.category.endsWith('_journal')
            ? 'journal'
            : 'conference';

        if ((type === 'journal' && citation.type !== 'article-journal') ||
            (type === 'conference' && citation.type !== 'paper-conference')) {
            throw new Error(`Category and BibTeX type disagree: ${citation.id}`);
        }

        // Keep the flexible resource array and the legacy links object.
        const resource_links = [...record.links];

        if (citation.doi &&
            !resource_links.some(link => link.type === 'doi')) {

            const doi = citation.doi.replace(
                /^https?:\/\/(?:dx\.)?doi\.org\//i, ''
            );

            resource_links.unshift({
                type: 'doi',
                label: 'DOI',
                url: `https://doi.org/${doi.split('/').map(encodeURIComponent).join('/')}`
            });
        }

        const link = (...types: string[]): string | null =>
            resource_links.find(item => types.includes(item.type))?.url ?? null;

        return {
            id: citation.id,
            title: citation.title,
            short_title: record.short_title,
            short_venue: record.short_venue,
            type,
            year: citation.year,
            venue: citation.venue,
            authors,
            doi: citation.doi,
            volume: citation.volume,
            issue: citation.issue,
            pages: citation.pages,
            research_ids: record.research_ids,
            project_ids: record.project_ids,
            links: {
                paper: link('paper', 'pdf') ?? citation.url,
                code: link('code'),
                project: link('project', 'website')
            },
            featured: record.featured,
            category: record.category,
            order: record.order,
            article_number: citation.articleNumber,
            url: citation.url,
            resource_links,
            citation
        };
    });
}

registerIEEEStyle(ieeeStyle);

const publications = createPublications(
    parseBibTeX(bibtex),
    metadata as PublicationMetadata[]
).sort((a, b) =>
    b.year - a.year ||
    PUBLICATION_CATEGORIES.indexOf(a.category) -
        PUBLICATION_CATEGORIES.indexOf(b.category) ||
    a.order - b.order ||
    a.id.localeCompare(b.id)
);

const byId = new Map(publications.map(p => [p.id, p]));

// Existing functions: preserve their names and signatures.
export function getPublication(
    id: string | null | undefined
): Publication | null {
    return id ? byId.get(id) ?? null : null;
}

export function getPublications(): Publication[] {
    return [...publications];
}

export function getPublicationsByYear(year: number): Publication[] {
    return getPublications().filter(p => p.year === year);
}

export function getPublicationsByMember(memberId: string): Publication[] {
    return getPublications().filter(p =>
        p.authors.some(author => author.member_id === memberId)
    );
}

export function getPublicationsByResearch(researchId: string): Publication[] {
    return getPublications().filter(p => p.research_ids.includes(researchId));
}

export function getPublicationsByProject(projectId: string): Publication[] {
    return getPublications().filter(p => p.project_ids.includes(projectId));
}

export function getFeaturedPublications(): Publication[] {
    return getPublications().filter(p => p.featured);
}

// New functions for year/category grouping, formatting and exports.
export function getPublicationsByCategory(
    category: PublicationCategory
): Publication[] {
    return getPublications().filter(p => p.category === category);
}

export function getPublicationYears(): number[] {
    return [...new Set(publications.map(p => p.year))];
}

export function getPublicationsGroupedByYear() {
    return getPublicationYears().map(year => {
        const items = getPublicationsByYear(year);

        return {
            year,
            categories: PUBLICATION_CATEGORIES.map(category => ({
                category,
                label: CATEGORY_LABELS[category],
                publications: items.filter(p => p.category === category)
            })).filter(group => group.publications.length > 0)
        };
    });
}

export function getPublicationDetails(publication: Publication): string {
    return formatPublicationDetails(publication.citation);
}

export function getPublicationReference(id: string): string | null {
    const publication = getPublication(id);
    return publication ? formatLabReference(publication.citation) : null;
}

export function getPublicationIEEE(id: string): string | null {
    const publication = getPublication(id);
    return publication ? formatIEEEReference(publication.citation) : null;
}

export function getPublicationBibTeX(id: string): string | null {
    return getPublication(id) ? getOriginalBibTeX(bibtex, id) : null;
}
