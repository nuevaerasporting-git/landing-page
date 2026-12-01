"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

interface ImageUploaderProps {
  formId: string;
  value?: string | null;
  label?: string;
  disabled?: boolean;
  required?: boolean;
  onRemove?: () => void;
  removeLabel?: string;
  onSelectionChange?: (file: File | null) => void;
}

const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp,image/avif";

export function ImageUploader({
  formId,
  value,
  label = "Imagen",
  disabled = false,
  required = false,
  onRemove,
  removeLabel = "Quitar imagen",
  onSelectionChange,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  function selectFile(file: File) {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const objectUrl = URL.createObjectURL(file);
    objectUrlRef.current = objectUrl;
    setSelectedFile(file);
    setLocalPreviewUrl(objectUrl);
    onSelectionChange?.(file);
  }

  function discardSelection() {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    if (inputRef.current) inputRef.current.value = "";
    setSelectedFile(null);
    setLocalPreviewUrl(null);
    onSelectionChange?.(null);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) selectFile(file);
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    if (!disabled) setIsDragging(true);
  }

  function handleDragLeave() {
    setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = event.dataTransfer.files[0];
    if (!file) return;

    const transfer = new DataTransfer();
    transfer.items.add(file);
    if (inputRef.current) inputRef.current.files = transfer.files;
    selectFile(file);
  }

  function handleRemove() {
    if (selectedFile) {
      discardSelection();
      return;
    }
    onRemove?.();
  }

  return (
    <section className="space-y-3" aria-label={label}>
      <label
        htmlFor={`${formId}-image`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-red-500 px-4 py-6 text-center transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand ${
          isDragging ? "border-brand bg-surface" : "border-line bg-surface"
        } ${disabled ? "cursor-not-allowed opacity-70" : ""}`}
      >
        <input
          ref={inputRef}
          id={`${formId}-image`}
          name="image"
          type="file"
          form={formId}
          accept={ACCEPTED_TYPES}
          required={required}
          disabled={disabled}
          onChange={handleChange}
          className="sr-only"
        />
        <span className="text-sm font-semibold text-ink">
          {selectedFile
            ? selectedFile.name
            : "Arrastrá una imagen o elegí un archivo"}
        </span>
        <span className="text-xs text-muted">
          JPEG, PNG, WebP o AVIF · hasta 5 MB
        </span>
        <span className="text-xs text-muted">
          La vista previa es local; se sube al guardar.
        </span>
      </label>

      {localPreviewUrl || value ? (
        <div className="space-y-2">
          <div className="relative aspect-[4/3] w-full max-w-sm overflow-hidden rounded-lg border border-line bg-surface">
            <Image
              src={localPreviewUrl ?? value ?? ""}
              alt={`Vista previa de ${label.toLowerCase()}`}
              fill
              sizes="(max-width: 640px) 100vw, 384px"
              className="object-cover"
              unoptimized={Boolean(localPreviewUrl)}
            />
          </div>
          {selectedFile || (value && onRemove) ? (
            <button
              type="button"
              onClick={handleRemove}
              disabled={disabled}
              className="inline-flex min-h-11 items-center rounded-md border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand disabled:cursor-not-allowed disabled:opacity-60"
            >
              {selectedFile ? "Descartar selección" : removeLabel}
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
