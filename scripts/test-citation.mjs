import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';

import { Cite, plugins } from '@citation-js/core';
import '@citation-js/plugin-bibtex';
import '@citation-js/plugin-csl';

// Read data files
const dataDir = new URL('../src/data/', import.meta.url);

const bib = readFileSync(
    new URL('publications.bib', dataDir),
    'utf8'
);

const metadataFile = [
    'publications.next.json',
    'publication.next.json'
]
    .map(name => new URL(name, dataDir))
    .find(path => existsSync(path));

assert.ok(metadataFile, 'Missing publication metadata file');

const metadata = JSON.parse(
    readFileSync(metadataFile, 'utf8')
);

// Parse BibTeX
const cite = new Cite(bib, {
    forceType: '@biblatex/text',
    generateGraph: false
});

const entries = cite.data;

// Create a lookup table
const byId = new Map(
    entries.map(entry => [entry.id, entry])
);

// Validate publication IDs
assert.equal(
    byId.size,
    entries.length,
    'Duplicate BibTeX keys'
);

assert.equal(
    new Set(metadata.map(item => item.id)).size,
    metadata.length,
    'Duplicate metadata IDs'
);

assert.equal(
    entries.length,
    metadata.length,
    'Publication count mismatch'
);

// Validate author relationships
let authorCount = 0;
let linkedCount = 0;

for (const item of metadata) {

    const entry = byId.get(item.id);

    assert.ok(
        entry,
        `Missing BibTeX record: ${item.id}`
    );

    assert.equal(
        entry.author.length,
        item.author_member_ids.length,
        `Author count mismatch: ${item.id}`
    );

    authorCount += entry.author.length;

    linkedCount += item.author_member_ids
        .filter(id => id !== null).length;
}

console.log('Parsed publications:', entries.length);
console.log('Author occurrences:', authorCount);
console.log('Linked author occurrences:', linkedCount);
console.log('Metadata alignment: OK');

// Register IEEE citation style
const ieeeStyle = readFileSync(
    new URL('csl/ieee.csl', dataDir),
    'utf8'
);

plugins.config
    .get('@csl')
    .styles.add('ieee', ieeeStyle);

// Test three publication types
const testIds = [
    'MsigwaG-ieeeiotj26',
    'MsigwaC-neurips26',
    'MsigwaC-iot24'
];

for (const id of testIds) {

    const entry = byId.get(id);

    assert.ok(entry, `Missing sample record: ${id}`);

    console.log('\nCitation key:', entry.id);
    console.log('Type:', entry.type);

    console.log(
        'Authors:',
        entry.author
            .map(a => [a.given, a.family]
                .filter(Boolean)
                .join(' '))
            .join(', ')
    );

    console.log(
        'Year:',
        entry.issued?.['date-parts']?.[0]?.[0]
    );

    console.log('Pages:', entry.page ?? '(none)');
    console.log('Article number:', entry.number ?? '(none)');

    // Generate IEEE reference
    const ieee = new Cite([entry]).format(
        'bibliography',
        {
            format: 'text',
            style: 'ieee',
            lang: 'en-US'
        }
    );

    console.log('IEEE:', ieee.trim());
}

console.log('\nCitation.js test passed.');