import type {
    CreateEnvironmentRequest,
    CreateEnvironmentVersionRequest,
    EnvironmentSummary,
    EnvironmentVersion
} from "../types/Environment";

const API_URL = "http://localhost:8080/api/environments";

export async function getEnvironments(): Promise<EnvironmentSummary[]> {
    const response = await fetch(API_URL);

    return readJson(
        response,
        "Could not load environments"
    );
}

export async function getLatestEnvironmentVersion(
    environmentId: number
): Promise<EnvironmentVersion> {
    const response = await fetch(
        `${API_URL}/${environmentId}/versions/latest`
    );

    return readJson(
        response,
        "Could not load environment"
    );
}

export async function getEnvironmentVersion(
    environmentId: number,
    versionId: number
): Promise<EnvironmentVersion> {
    const response = await fetch(
        `${API_URL}/${environmentId}/versions/${versionId}`
    );

    return readJson(
        response,
        "Could not load environment version"
    );
}

export async function createEnvironment(
    request: CreateEnvironmentRequest
): Promise<EnvironmentVersion> {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(request)
    });

    return readJson(
        response,
        "Could not create environment"
    );
}

export async function createEnvironmentVersion(
    environmentId: number,
    request: CreateEnvironmentVersionRequest
): Promise<EnvironmentVersion> {
    const response = await fetch(
        `${API_URL}/${environmentId}/versions`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(request)
        }
    );

    return readJson(
        response,
        "Could not save environment version"
    );
}

async function readJson<T>(
    response: Response,
    message: string
): Promise<T> {
    if (!response.ok) {
        let serverMessage = "";

        try {
            const body = await response.json() as {
                message?: string;
            };

            if (body.message) {
                serverMessage = `: ${body.message}`;
            }
        } catch {
            // Response did not contain JSON.
        }

        throw new Error(
            `${message} (${response.status})${serverMessage}`
        );
    }

    return response.json() as Promise<T>;
}