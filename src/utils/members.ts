
import members from "../data/members.json";


export interface MemberPhotoStyle {
    position?: string;
    zoom?: number;
}

export type Member = (typeof members)[number] & {
    photo_style?: MemberPhotoStyle;
};


export interface MemberGroup {

    id: string;

    title: string;

    members: Member[];
}


// ==========================================
// 1. Basic Member Retrieval
// ==========================================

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


// ==========================================
// 2. Role and Status Filtering
// ==========================================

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


// ==========================================
// 3. Member Categories
// ==========================================

export function getFacultyMembers(): Member[] {

    return getActiveMembersByRole("faculty");
}


export function getGraduateStudents(): Member[] {

    const graduateRoles = [
        "phd",
        "integrated",
        "ms"
    ];

    return getActiveMembers().filter(
        member => graduateRoles.includes(member.role)
    );
}


export function getUndergraduateStudents(): Member[] {

    return getActiveMembersByRole("undergraduate");
}


// ==========================================
// 4. Graduate Student Groups
// ==========================================

export function getGraduateStudentGroups(): MemberGroup[] {

    const groupDefinitions = [

        {
            id: "phd",
            title: "Ph.D. Students"
        },

        {
            id: "integrated",
            title: "Integrated M.S./Ph.D. Students"
        },

        {
            id: "ms",
            title: "M.S. Students"
        }

    ];


    const graduateStudents = getGraduateStudents();


    return groupDefinitions

        .map(group => ({

            id: group.id,

            title: group.title,

            members: graduateStudents.filter(
                member => member.role === group.id
            )

        }))

        .filter(group => group.members.length > 0);
}
