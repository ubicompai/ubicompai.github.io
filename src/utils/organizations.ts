import organizations from "../data/organizations.json";


export type Organization = (typeof organizations)[number];


export function getOrganization(
    id: string | null | undefined
): Organization | null {

    if (!id) {
        return null;
    }

    return organizations.find(
        organization => organization.id === id
    ) ?? null;
}


export function getOrganizationName(
    id: string | null | undefined
): string | null {

    return getOrganization(id)?.name ?? null;
}


export function resolveOrganizationName(
    id: string | null | undefined,
    fallback: string | null | undefined = null
): string | null {

    return getOrganizationName(id) ?? fallback ?? null;
}


export function getOrganizationHierarchy(
    id: string | null | undefined
): Organization[] {

    const hierarchy: Organization[] = [];
    const visited = new Set<string>();

    let current = getOrganization(id);

    while (current && !visited.has(current.id)) {

        hierarchy.unshift(current);

        visited.add(current.id);

        current = getOrganization(current.parent_id);
    }

    return hierarchy;
}