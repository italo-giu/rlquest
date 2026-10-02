import type {
    CreateCurriculumRequest,
    CurriculumSummary
} from "../types/Curriculum";


const API_URL = "http://localhost:8080/api/curricula";

export async function getCurricula():
    Promise<CurriculumSummary[]> {

    const response =
        await fetch(
            API_URL
        );


    if (!response.ok) {

        throw new Error(
            `Could not load curricula: ${response.status}`
        );
    }


    return response.json();
}


export async function createCurriculum(
    request: CreateCurriculumRequest
): Promise<CurriculumSummary> {

    const response =
        await fetch(
            API_URL,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body:
                    JSON.stringify(
                        request
                    )
            }
        );


    if (!response.ok) {

        throw new Error(
            `Could not create curriculum: ${response.status}`
        );
    }


    return response.json();
}


export async function getCurriculum(
    id: number
): Promise<CurriculumSummary> {

    const response =
        await fetch(
            `${API_URL}/${id}`
        );


    if (!response.ok) {

        throw new Error(
            `Could not load curriculum: ${response.status}`
        );
    }


    return response.json();
}