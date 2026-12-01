import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { UploadCloudIcon, UserIcon } from "../Workspace/icons";

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_STORED_BYTES = 350 * 1024;
const MAX_IMAGE_DIMENSION = 800;
const ACCEPTED_TYPES = ["image/jpeg", "image/png"];

interface AvatarUploaderProps {
  value: string;
  onChange: (image: string) => void;
}

async function optimizeImage(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  try {
    let dimension = Math.min(
      MAX_IMAGE_DIMENSION,
      Math.max(image.width, image.height),
    );

    while (dimension >= 1) {
      const scale = dimension / Math.max(image.width, image.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Unable to process this image.");

      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      let quality = 0.84;
      let result = canvas.toDataURL("image/jpeg", quality);
      const getSize = (dataUrl: string) =>
        Math.ceil((dataUrl.length - dataUrl.indexOf(",") - 1) * 0.75);

      while (getSize(result) > MAX_STORED_BYTES && quality > 0.54) {
        quality = Math.max(0.54, quality - 0.1);
        result = canvas.toDataURL("image/jpeg", quality);
      }

      if (getSize(result) <= MAX_STORED_BYTES) return result;
      dimension = Math.floor(dimension * 0.75);
    }

    throw new Error("This image could not be compressed to a safe size.");
  } finally {
    image.close();
  }
}

export default function AvatarUploader({
  value,
  onChange,
}: AvatarUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Please choose a JPG or PNG image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("The image must be 5MB or smaller.");
      return;
    }

    setError("");
    setIsProcessing(true);
    try {
      onChange(await optimizeImage(file));
    } catch (imageError) {
      setError(
        imageError instanceof Error
          ? imageError.message
          : "Unable to process this image.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemove = () => {
    onChange("");
    setError("");
  };

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
      <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-dashed border-folio-soft bg-[#f3f1fc]">
        {value ? (
          <img src={value} alt="Profile preview" className="size-full object-cover" />
        ) : (
          <UserIcon className="size-12 text-folio-muted" />
        )}
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-5">
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg"
            onChange={handleChange}
            className="sr-only"
            tabIndex={-1}
            aria-label="Upload profile image"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isProcessing}
            className="inline-flex items-center gap-2 rounded-lg border border-folio-purple px-4 py-2.5 text-sm font-medium text-folio-purple transition hover:bg-folio-purple/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-folio-purple disabled:cursor-wait disabled:opacity-60"
          >
            <UploadCloudIcon className="size-4" />
            {isProcessing ? "Processing image..." : "Upload Image"}
          </button>
          <button
            type="button"
            onClick={handleRemove}
            disabled={!value || isProcessing}
            className="rounded-md text-sm font-medium text-red-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            Remove
          </button>
        </div>

        <p className="mt-3 text-xs text-folio-ink">
          Recommended: JPG or PNG, min 400×400px. Max 5MB. Clear background works
          best for dark/light themes.
        </p>
        {isProcessing && (
          <p className="mt-2 text-sm text-folio-purple" role="status">
            Optimizing your profile image...
          </p>
        )}
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
