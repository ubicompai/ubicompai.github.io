import { Cite, plugins } from '@citation-js/core';
import type { CSL, CSLName } from '@citation-js/core';
import '@citation-js/plugin-bibtex';
import '@citation-js/plugin-csl';

export interface CitationRecord {
    id: string;
    type: CSL['type'];
    title: string;
    authors: string[];
    venue: string;
    year: number;
    volume: string | null;
    issue: string | null;
    pages: string | null;
    articleNumber: string | null;
    doi: string | null;
    url: string | null;
    csl: CSL;
}

function text(
    value: string | number | undefined
): string | null {

    if (
        value === undefined ||
        String(value).trim() === ''
    ) {
        return null;
    }

    return String(value).trim();
}

// Format complete author names
function formatAuthor(author: CSLName): string {

    if (author.literal) {
        return author.literal;
    }

    return [
        author.given,
        author['dropping-particle'],
        author['non-dropping-particle'],
        author.family,
        author.suffix
    ].filter(Boolean).join(' ');
}

// Parse BibTeX into normalized publication records
export function parseBibTeX(
    bibtex: string
): CitationRecord[] {

    if (!bibtex.trim()) return [];

    const cite = new Cite(bibtex, {
        forceType: '@biblatex/text',
        generateGraph: false,
        strict: true,
        target: '@csl/list+object',
        maxChainLength: 10
    });

    const ids = new Set<string>();

    return cite.data.map(csl => {

        const id = String(csl.id);

        const year = Number(
            csl.issued?.['date-parts']?.[0]?.[0]
        );

        if (ids.has(id)) {
            throw new Error(
                `Duplicate publication ID: ${id}`
            );
        }

        ids.add(id);

        if (
            !csl.title ||
            !csl.author?.length ||
            !Number.isInteger(year)
        ) {
            throw new Error(
                `Missing title, authors or year: ${id}`
            );
        }

        return {
            id,
            type: csl.type,
            title: csl.title,
            authors: csl.author.map(formatAuthor),
            venue: csl['container-title'] ?? '',
            year,
            volume: text(csl.volume),
            issue: text(csl.issue),
            pages: text(csl.page),

            articleNumber:
                csl.type === 'article-journal'
                    ? text(csl.number)
                    : null,

            doi: text(csl.DOI),
            url: text(csl.URL),
            csl
        };
    });
}

// Format publication details for the website
export function formatPublicationDetails(
    record: CitationRecord
): string {

    const parts: string[] = [];

    if (record.volume) {
        parts.push(`vol. ${record.volume}`);
    }

    if (record.issue) {

        const isPart = /^part\s/i.test(record.issue);

        parts.push(
            isPart
                ? record.issue
                : `no. ${record.issue}`
        );
    }

    if (record.pages) {

        const pages = record.pages
            .replace(/--+/g, '–')
            .replace(/(\d)\s*-\s*(?=\d)/g, '$1–');

        const isRange = /[-–—,]/.test(pages);

        parts.push(
            `${isRange ? 'pp.' : 'p.'} ${pages}`
        );
    }

    if (record.articleNumber) {
        parts.push(`Art. no. ${record.articleNumber}`);
    }

    parts.push(String(record.year));

    return parts.join(', ');
}

// Generate our customized plain-text reference
export function formatLabReference(
    record: CitationRecord
): string {

    const title = record.title.trim().replace(/,+$/, '');

    const quoted = /[!?]$/.test(title)
        ? `“${title}”,`
        : `“${title},”`;

    const details = [
        record.venue,
        formatPublicationDetails(record)
    ].filter(Boolean).join(', ');

    return `${record.authors.join(', ')}, ${quoted} ${details}.`;
}

// Register the IEEE CSL style
export function registerIEEEStyle(
    style: string
): void {

    if (!style.trim()) {
        throw new Error('IEEE CSL style is empty.');
    }

    plugins.config
        .get('@csl')
        .styles.add('ieee', style);
}

// Generate a conventional IEEE reference
export function formatIEEEReference(
    record: CitationRecord
): string {

    if (!plugins.config.get('@csl').styles.has('ieee')) {
        throw new Error(
            'Register the IEEE CSL style first.'
        );
    }

    const cite = new Cite([record.csl]);

    const result = cite.format('bibliography', {
        format: 'text',
        style: 'ieee',
        lang: 'en-US'
    });

    if (typeof result !== 'string') {
        throw new Error(
            `Unable to format IEEE reference: ${record.id}`
        );
    }

    return result.trim();
}

// Retrieve the original BibTeX entry
export function getOriginalBibTeX(
    bibtex: string,
    id: string
): string | null {

    const header =
        /^[ \t]*@([a-z]+)\s*\{\s*([^,\s{}]+)\s*,/gim;

    for (const match of bibtex.matchAll(header)) {

        if (match[2] !== id) continue;

        const start =
            match.index! + match[0].indexOf('@');

        const open = bibtex.indexOf('{', start);

        let depth = 0;

        for (let i = open; i < bibtex.length; i++) {

            const char = bibtex[i];

            if (char === '\\') {
                i++;
                continue;
            }

            if (char === '{') depth++;

            if (char === '}') {

                depth--;

                if (depth === 0) {
                    return bibtex.slice(start, i + 1);
                }
            }
        }

        throw new Error(`Unclosed BibTeX entry: ${id}`);
    }

    return null;
}