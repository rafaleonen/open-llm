import { useEffect, useState, type DragEvent, type FormEvent } from "react";
import { generateCaption } from "./http/request/generate-caption";
import { translateText } from "./http/request/translate-text";

const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_SIZE_MB = 10;

export default function App() {
    const [file, setFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [caption, setCaption] = useState<string | null>(null);
    const [isLoadingCaption, setIsLoadingCaption] = useState(false);
    const [translatedCaption, setTranslatedCaption] = useState<string | null>(
        null,
    );
    const [isLoadingTranslation, setIsLoadingTranslation] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Libera a URL de pré-visualização ao desmontar o componente
    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    function selectFile(selected: File | undefined) {
        if (!selected) return;

        if (!ACCEPTED_TYPES.includes(selected.type)) {
            setError("Formato não suportado. Use PNG, JPG, WEBP ou GIF.");
            return;
        }
        if (selected.size > MAX_SIZE_MB * 1024 * 1024) {
            setError(`A imagem deve ter no máximo ${MAX_SIZE_MB} MB.`);
            return;
        }

        setError(null);
        setCaption(null);
        setTranslatedCaption(null);
        setFile(selected);
        setPreviewUrl(URL.createObjectURL(selected));
    }

    function handleDrop(event: DragEvent<HTMLLabelElement>) {
        event.preventDefault();
        setIsDragging(false);
        selectFile(event.dataTransfer.files[0]);
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!file || !previewUrl || isLoadingCaption || isLoadingTranslation)
            return;

        setIsLoadingCaption(true);
        setIsLoadingTranslation(true);
        setError(null);
        setCaption(null);
        setTranslatedCaption(null);

        let generatedCaption: string;

        try {
            // previewUrl é uma blob URL (blob:http://...) criada a partir do
            // File; o transformers.js consegue carregar a imagem a partir dela.
            generatedCaption = await generateCaption(previewUrl);
            setCaption(generatedCaption);
        } catch (err) {
            console.log(err);
            setError("Não foi possível gerar a legenda. Tente novamente.");
            setIsLoadingTranslation(false);
            return;
        } finally {
            setIsLoadingCaption(false);
        }

        try {
            const translated = await translateText(generatedCaption);
            setTranslatedCaption(translated);
        } catch {
            setError("Não foi possível traduzir a legenda. Tente novamente.");
        } finally {
            setIsLoadingTranslation(false);
        }
    }

    const isLoading = isLoadingCaption || isLoadingTranslation;

    return (
        <main className="main-page">
            <header className="header">
                <h1>Caption Generator</h1>
                <p>Envie uma imagem e gere uma legenda automaticamente.</p>
            </header>

            <form className="caption-card" onSubmit={handleSubmit}>
                <label
                    className={`dropzone${isDragging ? " is-dragging" : ""}${previewUrl ? " has-image" : ""}`}
                    onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                >
                    <input
                        type="file"
                        accept={ACCEPTED_TYPES.join(",")}
                        className="sr-only"
                        disabled={isLoading}
                        onChange={(e) => {
                            selectFile(e.target.files?.[0]);
                            e.target.value = "";
                        }}
                    />

                    {previewUrl ? (
                        <>
                            <img
                                src={previewUrl}
                                alt={caption ?? "Imagem selecionada"}
                            />
                            {!isLoading && (
                                <span className="dropzone-overlay">
                                    Trocar imagem
                                </span>
                            )}
                        </>
                    ) : (
                        <span className="dropzone-hint">
                            <svg
                                width="40"
                                height="40"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden
                            >
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="17 8 12 3 7 8" />
                                <line x1="12" y1="3" x2="12" y2="15" />
                            </svg>
                            <strong>Clique para escolher</strong> ou arraste uma
                            imagem
                            <small>
                                PNG, JPG, WEBP ou GIF · até {MAX_SIZE_MB} MB
                            </small>
                        </span>
                    )}
                </label>

                {file && (
                    <p className="file-name" title={file.name}>
                        {file.name}
                    </p>
                )}

                <div className="caption-box">
                    <section
                        className="caption-section"
                        aria-live="polite"
                        aria-busy={isLoadingCaption}
                    >
                        <span className="caption-lang" lang="en">
                            EN · Inglês
                        </span>
                        {isLoadingCaption ? (
                            <>
                                <div className="skeleton-line" />
                                <div className="skeleton-line short" />
                            </>
                        ) : caption ? (
                            <p className="caption" lang="en">
                                {caption}
                            </p>
                        ) : (
                            <p className="caption-placeholder">
                                A legenda aparecerá aqui
                            </p>
                        )}
                    </section>

                    <hr className="caption-divider" />

                    <section
                        className="caption-section"
                        aria-live="polite"
                        aria-busy={isLoadingTranslation}
                    >
                        <span className="caption-lang">PT · Português</span>
                        {isLoadingTranslation ? (
                            <>
                                <div className="skeleton-line" />
                                <div className="skeleton-line short" />
                            </>
                        ) : translatedCaption ? (
                            <p className="caption" lang="pt-BR">
                                {translatedCaption}
                            </p>
                        ) : (
                            <p className="caption-placeholder">
                                A tradução aparecerá aqui
                            </p>
                        )}
                    </section>
                </div>

                {error && (
                    <p className="error" role="alert">
                        {error}
                    </p>
                )}

                <button type="submit" disabled={!file || isLoading}>
                    {isLoading ? (
                        <>
                            <span className="spinner" aria-hidden />{" "}
                            {isLoadingCaption ? "Gerando..." : "Traduzindo..."}
                        </>
                    ) : (
                        "Gerar legenda"
                    )}
                </button>
            </form>
        </main>
    );
}
