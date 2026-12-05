import { pipeline, TranslationPipeline } from "@huggingface/transformers";

// https://huggingface.co/OptimaMT/en-pt
const MODEL = "OptimaMT/en-pt";

export class Translator {
    // Guarda a Promise (e não o pipeline pronto) para que requisições
    // simultâneas durante o carregamento reutilizem o mesmo carregamento
    // em vez de baixar/carregar o modelo várias vezes.
    static translatorPromise: Promise<TranslationPipeline> | null = null;

    static getTranslator(): Promise<TranslationPipeline> {
        if (!this.translatorPromise) {
            this.translatorPromise = pipeline("translation", MODEL, {
                dtype: "q8",
                session_options: {
                    extra: { session: { disable_quant_qdq: "1" } },
                },
            }).catch((err) => {
                // Permite tentar de novo se o carregamento falhar
                this.translatorPromise = null;
                throw err;
            });
        }

        return this.translatorPromise;
    }

    static async translate(text: string) {
        const translator = await this.getTranslator();

        return await translator(`>>pt_br<< ${text}`);
    }
}
