import fastify from "fastify";
import fastifyCors from "@fastify/cors";
import { routes } from "./routes.ts";
import { Translator } from "./models/translator.ts";
import { env } from "@huggingface/transformers";

env.cacheDir = "./.models-cache";

const server = fastify();

server.register(fastifyCors, { origin: "*" });

server.register(routes);

server.listen({ port: 3333, host: "0.0.0.0" }, (err) => {
    if (err) {
        console.log(err);
        console.error("Fail to initialize server-node....");
        process.exit(1);
    }

    console.log("Server node is running at port 3333");

    // Carrega o modelo já na inicialização, para a 1ª requisição não pagar
    // o custo de download/carregamento.
    console.time("Translator loaded");
    Translator.getTranslator()
        .then(() => console.timeEnd("Translator loaded"))
        .catch((err) => console.error("Fail to load translator", err));
});
