
import facultyData from "../data/faculty.json";

import {
    getMember,
    type Member
} from "./members";


// ==========================================
// 1. Type Definitions
// ==========================================

export interface Education {

    degree: string;

    field: string | null;

    organization_id: string | null;

    organization_name: string | null;

    start_year: number | null;

    end_year: number | null;

    description: string | null;
}


export interface Experience {

    position: string;

    organization_id: string | null;

    organization_name: string | null;

    start_year: number | null;

    start_month?: number | null;

    end_year: number | null;

    end_month?: number | null;

    current: boolean;

    description: string | null;
}


export interface AcademicActivity {

    role: string;

    organization_id: string | null;

    organization_name: string | null;

    start_year: number | null;

    end_year: number | null;

    current: boolean;

    description: string | null;
}


export interface Teaching {

    undergraduate: string[];

    graduate: string[];

    previously_taught: string[];
}


export interface AcademicService {

    conferences: string[];

    other_conferences: boolean;

    journals: string[];

    other_journals: boolean;
}


export interface FacultyProfileLink {

    label: string;

    url: string;
}


export interface Faculty {

    member_id: string;

    degree: string | null;

    biography: string[];

    office: string | null;

    phone: string | null;

    cv: string | null;

    education: Education[];

    experience: Experience[];

    activities: AcademicActivity[];

    teaching?: Teaching;

    academic_service?: AcademicService;

    profile_links?: FacultyProfileLink[];

    contact_emails?: string[];
}


export interface FacultyProfile {

    member: Member;

    faculty: Faculty;
}


// ==========================================
// 2. Faculty Data
// ==========================================

const faculty: Faculty[] = facultyData;


// ==========================================
// 3. Faculty Retrieval
// ==========================================

export function getFaculty(
    memberId: string | null | undefined
): Faculty | null {

    if (!memberId) {
        return null;
    }

    return faculty.find(
        item => item.member_id === memberId
    ) ?? null;
}


// ==========================================
// 4. Complete Faculty Profile
// ==========================================

export function getFacultyProfile(
    memberId: string
): FacultyProfile | null {

    const member = getMember(memberId);

    const details = getFaculty(memberId);


    if (!member || !details) {
        return null;
    }


    if (member.role !== "faculty") {
        return null;
    }


    return {

        member: member,

        faculty: details

    };
}
