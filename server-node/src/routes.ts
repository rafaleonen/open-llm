import type { FastifyPluginAsync } from "fastify";
import { handleTranslateText } from "./features/translate-text.ts";

export const routes: FastifyPluginAsync = async (app) => {
    app.post("/translate", handleTranslateText);
};
