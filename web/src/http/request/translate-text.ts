const SERVER_NODE_URL = "http://localhost:3333";

interface TranslateTextResult {
    translated_text: string;
}

export async function translateText(text: string): Promise<string> {
    try {
        const result = await fetch(`${SERVER_NODE_URL}/translate`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                text: text,
            }),
        });

        const response: TranslateTextResult = await result.json();

        return response.translated_text;
    } catch (err) {
        console.log(err);
        return "Fail to generate caption.";
    }
}
