import members from "../data/members.json";


export type Member = (typeof members)[number];


export function getMember(
    id: string | null | undefined
): Member | null {

    if (!id) {
        return null;
    }

    return members.find(
        member => member.id === id
    ) ?? null;
}


export function getMemberName(
    id: string | null | undefined
): string | null {

    return getMember(id)?.name ?? null;
}


export function getMembersByRole(
    role: string
): Member[] {

    return members
        .filter(member => member.role === role)
        .sort((a, b) => a.order - b.order);
}


export function getActiveMembers(): Member[] {

    return members
        .filter(member => member.status === "active")
        .sort((a, b) => a.order - b.order);
}


export function getAlumni(): Member[] {

    return members
        .filter(member => member.status === "alumni")
        .sort((a, b) => a.order - b.order);
}


export function getActiveMembersByRole(
    role: string
): Member[] {

    return getActiveMembers().filter(
        member => member.role === role
    );
}