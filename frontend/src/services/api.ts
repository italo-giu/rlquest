import type {
    StartRunRequest,
    StartRunResponse
} from "../types/Run";


//export so that the function can be accessed from App.tsx
//Async because the function uses a network request, which isnt instant.
export async function startRun(
    request: StartRunRequest //Function takes in a StartRunRequest type
): Promise<StartRunResponse> { // Promises that, if it succeeds, it will eventually produce a StartRunResponse

    const response = await fetch( //await -> wait until the promise finishes and network responds
        "http://localhost:8080/api/runs",
        {
            method: "POST", //Post because it creates a new run
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(request) //JavaScript to JSON
        }
    );

    if (!response.ok) {
        throw new Error("Failed to start training run");
    }

    return response.json();
}