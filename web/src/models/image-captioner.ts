import {
    ImageToTextPipeline,
    pipeline,
    type ImageToTextOutput,
} from "@huggingface/transformers";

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

    static async generateCaption(
        imageSource: string,
    ): Promise<ImageToTextOutput> {
        const captioner = await this.getCaptioner();

        return await captioner(imageSource);
    }

    static handleError() {
        throw new Error("Fail to generate caption.");
    }
}
