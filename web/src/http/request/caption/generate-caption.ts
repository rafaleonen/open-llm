import { ImageCaptioner } from "../../../models/image-captioner";

export function generateCaption(imageSource: string): Promise<string> {
    return ImageCaptioner.generateCaption(imageSource);
}
