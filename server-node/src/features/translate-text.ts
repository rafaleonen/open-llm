import type { FastifyReply, FastifyRequest } from "fastify";
import { Translator } from "../models/translator.ts";

const TRANSLATE_TIMEOUT_MS = 180_000;

class TimeoutError extends Error {}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
    let timer: NodeJS.Timeout;

    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(
            () => reject(new TimeoutError(`Timeout after ${ms}ms`)),
            ms,
        );
    });

    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export async function handleTranslateText(
    request: FastifyRequest<{ Body: { text?: unknown } }>,
    reply: FastifyReply,
) {
    const { text } = request.body ?? {};

    if (!text) {
        return reply.status(400).send({ error: "Campo text é obrigatório!" });
    }

    if (typeof text !== "string") {
        return reply
            .status(422)
            .send({ error: "Campo text deve ser do tipo string!" });
    }

    try {
        const result = await withTimeout(
            Translator.translate(text),
            TRANSLATE_TIMEOUT_MS,
        );

        if (!Array.isArray(result)) {
            return reply.status(502).send({ error: "Fail to translate" });
        }

        return reply.status(200).send({
            translated_text: (result[0] as { translation_text: string })
                .translation_text,
        });
    } catch (err) {
        if (err instanceof TimeoutError) {
            return reply.status(504).send({ error: "Translation timed out" });
        }

        console.error("Fail to translate error", err);
        return reply.status(502).send({ error: "Fail to translate" });
    }
}
