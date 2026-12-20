
import awards from "../data/awards.json";


export type Award = (typeof awards)[number];


// ==========================================
// 1. Basic Award Retrieval
// ==========================================

export function getAward(
    id: string | null | undefined
): Award | null {

    if (!id) {
        return null;
    }

    return awards.find(
        award => award.id === id
    ) ?? null;
}


// ==========================================
// 2. Sorted Awards
// ==========================================

export function getAwards(): Award[] {

    return [...awards].sort(

        (a, b) => b.date.localeCompare(a.date)

    );
}


// ==========================================
// 3. Awards by Member
// ==========================================

export function getAwardsByMember(
    memberId: string
): Award[] {

    return getAwards().filter(

        award => award.recipients.some(

            recipient =>
                recipient.member_id === memberId

        )

    );
}


// ==========================================
// 4. Featured Awards
// ==========================================

export function getFeaturedAwards(): Award[] {

    return getAwards().filter(

        award => award.featured

    );
}
