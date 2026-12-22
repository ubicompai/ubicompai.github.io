// Run from the Astro repository root:
//   node scripts/add-publication-links.mjs
//   node scripts/add-publication-links.mjs --apply
//
// Source: the lab's existing public Google Sites publications page.
// https://sites.google.com/view/ubicomplab/publications
// Existing values are preserved. Conflicting values stop the migration.
// The default is a preview; no files are written without --apply.

import fs from "node:fs";

const DOI = {
    "MsigwaG-ieeeiotj26": "10.1109/JIOT.2025.3631631",
    "BernardD-kbs25": "10.1016/j.knosys.2025.114628",
    "AnM-ieeeiotj25": "10.1109/JIOT.2025.3591268",
    "MsigwaC-iot24": "10.1016/j.iot.2024.101405",
    "JiG-ieeeiotj24": "10.1109/JIOT.2024.3400509",
    "MsigwaG-eaai24": "10.1016/j.engappai.2024.108607",
    "BernardD-ieeeiotj23": "10.1109/JIOT.2022.3222477",
    "YunJ-eaai23": "10.1016/j.engappai.2022.105508",
    "JiG-bigcomp23": "10.1109/BigComp57234.2023.00074",
    "MsigwaC-sensors22": "10.3390/s22051745",
    "YunJ-ieeeiotj21": "10.1109/JIOT.2020.3038862",
    "WooJ-sustainability20": "10.3390/su12125074",
    "DinhH-ieeeaccess20": "10.1109/ACCESS.2020.2979189",
    "YunJ-ieeeiotj20": "10.1109/JIOT.2019.2963326",
    "AnJ-ieeeiotj19": "10.1109/JIOT.2019.2905275",
    "YunJ-sensors19": "10.3390/s19204567",
    "YunJ-ieeesensors19": "10.1109/SENSORS43011.2019.8956570",
    "KimJ-ppna18": "10.1007/s12083-016-0505-9",
    "FattahS-sensors17": "10.3390/s17102311",
    "KovacsE-ieeecommag16": "10.1109/MCOM.2016.1600460CM",
    "KimJ-sensors16": "10.3390/s16101645",
    "YunJ-ictc16": "10.1109/ICTC.2016.7763511"
};

const virtualId = "MsigwaC-neurips26";
const virtualLink = {
    type: "virtual",
    label: "Virtual",
    url: "https://neurips.cc/virtual/2026/loc/sydney/poster/154481"
};

const args = process.argv.slice(2);
if (args.some(arg => arg !== "--apply")) {
    throw new Error("Only --apply is supported.");
}

const apply = args.includes("--apply");
const bibPath = "src/data/publications.bib";
const utility = fs.readFileSync("src/utils/publications.ts", "utf8");
const matches = [...utility.matchAll(
    /["']\.\.\/data\/(publications(?:\.next)?\.json)["']/g
)];
if (matches.length !== 1) {
    throw new Error("Cannot identify the active publication metadata file.");
}
const metadataPath = "src/data/" + matches[0][1];
const oldBib = fs.readFileSync(bibPath, "utf8");
const oldMetadata = fs.readFileSync(metadataPath, "utf8");
const records = JSON.parse(oldMetadata);
if (!Array.isArray(records) || !records.every(
    record => Array.isArray(record.author_member_ids) && Array.isArray(record.links)
)) {
    throw new Error("The active metadata file does not use the new publication schema.");
}

const normalizeDOI = s => s.trim()
    .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, "").toLowerCase();

const seen = new Set();
let added = 0;
let preserved = 0;

// The existing project uses BibTeX entries with the closing brace on
// its own line. Only mapped cite keys are edited.
const newBib = oldBib.replace(
    /^(@\w+\{([^,\r\n]+),)([\s\S]*?)^(\})(?=\r?$)/gm,
    (entry, header, id, body, closingBrace) => {
        if (!Object.hasOwn(DOI, id)) return entry;

        if (seen.has(id)) throw new Error("Duplicate BibTeX entry: " + id);
        seen.add(id);

        if (/^[ \t]*doi[ \t]*=/im.test(body)) {
            const existing = body.match(
                /^[ \t]*doi[ \t]*=[ \t]*(?:\{([^{}]*)\}|"([^"]*)"|([^,\s]+))/im
            );
            if (!existing || normalizeDOI(existing[1] ?? existing[2] ?? existing[3]) !== normalizeDOI(DOI[id])) {
                throw new Error("Existing DOI differs for " + id + "; review manually.");
            }
            console.log("Keep DOI: " + id);
            preserved++;
            return entry;
        }

        const eol = entry.includes("\r\n") ? "\r\n" : "\n";
        const content = body.trimEnd().replace(/,?$/, ",");
        console.log("Add DOI: " + id + " -> " + DOI[id]);
        added++;
        return header + content + eol +
            "    doi       = {" + DOI[id] + "}" + eol + closingBrace;
    }
);

const missing = Object.keys(DOI).filter(id => !seen.has(id));
if (missing.length) {
    throw new Error("BibTeX keys missing or not recognized: " + missing.join(", "));
}

const matchingRecords = records.filter(record => record.id === virtualId);
if (matchingRecords.length !== 1) throw new Error("Expected one metadata entry: " + virtualId);

const virtualRecord = matchingRecords[0];
let addVirtual = false;

const existingVirtual = virtualRecord.links.filter(link =>
    link.type === "virtual" || (link.label ?? "").toLowerCase() === "virtual"
);
if (existingVirtual.some(link => link.url !== virtualLink.url)) {
    throw new Error("Existing Virtual link differs; review manually.");
}
if (!virtualRecord.links.some(link => link.url === virtualLink.url)) {
    virtualRecord.links.push(virtualLink);
    addVirtual = true;
    console.log("Add Virtual: " + virtualId);
} else {
    console.log("Keep Virtual: " + virtualId);
}

console.log("\nMetadata: " + metadataPath);
console.log("DOIs to add: " + added + "; already present: " + preserved);
console.log("Virtual link to add: " + Number(addVirtual));

if (apply) {
    if (added > 0) fs.writeFileSync(bibPath, newBib);
    if (addVirtual) {
        fs.writeFileSync(metadataPath, JSON.stringify(records, null, 2) + "\n");
    }
    console.log("Done. Review git diff and run npm run build.");
} else {
    console.log("Preview only. Use --apply to write the changes.");
}
