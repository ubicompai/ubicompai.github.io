import site from "../data/site.json";
import organizations from "../data/organizations.json";

interface Organization {
    id: string;
    name: string;
    name_ko?: string | null;
    short_name?: string | null;
    website?: string | null;
    logo?: string | null;
}

const files = import.meta.glob<Organization[]>(
    "../data/organizations.json",
    {
        eager: true,
        import: "default"
    }
);

export function getOrganization(
    id: string | null | undefined
) {
    if (!id) {
        return null;
    }

    return organizations.find(
        organization => organization.id === id
    ) ?? null;
}

export function resolveOrganizationName(
    id: string | null | undefined,
    fallback: string | null | undefined
): string | null {

    const organization = getOrganization(id);

    return organization?.name ?? fallback ?? null;
}

export function getOrganizationName(
    id: string | null | undefined
): string | null {

    return getOrganization(id)?.name ?? null;
}

export function getOrganizationHierarchy(
    id: string | null | undefined
) {
    const hierarchy: typeof organizations = [];
    const visited = new Set<string>();

    let current = getOrganization(id);

    while (current) {
        if (visited.has(current.id)) {
            throw new Error(
                `Circular organization hierarchy: ${current.id}`
            );
        }

        visited.add(current.id);
        hierarchy.push(current);

        current = getOrganization(current.parent_id);
    }

    return hierarchy;
}