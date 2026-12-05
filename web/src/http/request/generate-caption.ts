import { ImageCaptioner } from "../../models/image-captioner";

export async function generateCaption(imageSource: string): Promise<string> {
    try {
        const result = await ImageCaptioner.generateCaption(imageSource);

        if (!Array.isArray(result)) {
            return "Fail to generate caption.";
        }

        return result[0].generated_text;
    } catch {
        return "Fail to generate caption.";
    }
}
