const SERVER_URL = "http://localhost:8000";

interface TranslateTextResult {
    translation: string;
}

export async function translateText(text: string): Promise<string> {
    try {
        const result = await fetch(`${SERVER_URL}/translate`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                text: text,
            }),
        });

        const response: TranslateTextResult = await result.json();

        return response.translation;
    } catch (err) {
        console.log(err);
        throw new Error("Erro ao traduzir texto", { cause: err });
    }
}
