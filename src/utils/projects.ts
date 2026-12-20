
import projects from "../data/projects.json";


export type Project = (typeof projects)[number];


// ==========================================
// 1. Basic Project Retrieval
// ==========================================

export function getProject(
    id: string | null | undefined
): Project | null {

    if (!id) {
        return null;
    }

    return projects.find(
        project => project.id === id
    ) ?? null;
}


// ==========================================
// 2. Sorted Projects
// ==========================================

export function getProjects(): Project[] {

    return [...projects].sort(

        (a, b) => b.start_date.localeCompare(
            a.start_date
        )

    );
}


// ==========================================
// 3. Projects by Member
// ==========================================

export function getProjectsByMember(
    memberId: string
): Project[] {

    return getProjects().filter(

        project => project.participants.some(

            participant =>
                participant.member_id === memberId

        )

    );
}


// ==========================================
// 4. Featured Projects
// ==========================================

export function getFeaturedProjects(): Project[] {

    return getProjects().filter(

        project => project.featured

    );
}
