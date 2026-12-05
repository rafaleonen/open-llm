import { ImageToTextPipeline, pipeline } from "@huggingface/transformers";

// https://huggingface.co/Xenova/vit-gpt2-image-captioning
const MODEL = "Xenova/vit-gpt2-image-captioning";

export class ImageCaptioner {
    static captioner: ImageToTextPipeline | null = null;

    static async getCaptioner(): Promise<ImageToTextPipeline> {
        if (this.captioner) {
            return this.captioner;
        }

        this.captioner = await pipeline("image-to-text", MODEL, {
            dtype: "q8", // 8 bits
        });

        return this.captioner;
    }

    static async generateCaption(imageSource: string): Promise<string> {
        const captioner = await this.getCaptioner();

        try {
            const result = await captioner(imageSource);

            if (!Array.isArray(result)) {
                return "Fail to generate caption.";
            }

            return result[0].generated_text;
        } catch {
            return "Fail to generate caption.";
        }
    }

    static handleError() {
        throw new Error("Fail to generate caption.");
    }
}
