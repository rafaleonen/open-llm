/**
 * Baixa o áudio a partir da URL devolvida pelo `synthesize` e retorna uma
 * blob URL (blob:http://...) pronta para ser usada em um <audio> / new Audio().
 *
 * Quem chamar é responsável por liberar a URL com URL.revokeObjectURL
 * quando ela não for mais necessária.
 */
export async function getAudio(url: string): Promise<string> {
    let result: Response;

    try {
        result = await fetch(url);
    } catch (err) {
        console.log(err);
        throw new Error("Erro ao baixar audio", { cause: err });
    }

    if (!result.ok) {
        throw new Error(`Erro ao baixar audio (status ${result.status})`);
    }

    const blob = await result.blob();

    return URL.createObjectURL(blob);
}
