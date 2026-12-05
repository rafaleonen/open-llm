const SERVER_URL = "http://localhost:8000";

interface SynthesizeResult {
    filename: string;
    url: string;
}

export async function synthesize(text: string): Promise<SynthesizeResult> {
    try {
        const result = await fetch(`${SERVER_URL}/audio/synthesize`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                text: text,
            }),
        });

        const response: SynthesizeResult = await result.json();

        return response;
    } catch (err) {
        console.log(err);
        throw new Error("Erro ao sintetizar audio", { cause: err });
    }
}
