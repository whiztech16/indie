import { PHOTO_LIMITS } from "@indie/shared";
import { useState, type ChangeEvent } from "react";
import { buttonClass } from "../../../components/ui/buttonClass";
import { ApiError } from "../../../lib/api";
import { useObjectUrl } from "../../releases/components/FilePicker";
import { useRemovePhoto, useUploadPhoto } from "../hooks";

async function checkPhoto(file: File): Promise<string> {
  if (!["image/jpeg", "image/png"].includes(file.type)) return "Please choose a JPG or PNG image.";
  if (file.size > PHOTO_LIMITS.bytes) return "That image is too large. The limit is 5 MB.";
  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    bitmap.close();
    const min = PHOTO_LIMITS.minPixels;
    if (width < min || height < min) return `Your photo must be at least ${min} by ${min} pixels.`;
  } catch {
    return "We could not read that image. Please try another.";
  }
  return "";
}

export function PhotoUpload({ photoUrl, name }: { photoUrl: string | null; name: string }) {
  const upload = useUploadPhoto();
  const remove = useRemovePhoto();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const preview = useObjectUrl(file) ?? photoUrl;
  const busy = upload.isPending || remove.isPending;

  async function onChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const chosen = input.files?.[0];
    input.value = "";
    if (!chosen) return;

    const problem = await checkPhoto(chosen);
    setError(problem);
    if (problem) return;

    setFile(chosen);
    upload.mutate(chosen, {
      onSuccess: () => setFile(null),
      onError: (caught) => {
        setFile(null);
        setError(
          caught instanceof ApiError ? caught.message : "Something went wrong. Please try again.",
        );
      },
    });
  }

  function onRemove() {
    setError("");
    remove.mutate(undefined, {
      onSuccess: () => setFile(null),
      onError: (caught) => {
        setError(
          caught instanceof ApiError ? caught.message : "Something went wrong. Please try again.",
        );
      },
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-6">
      {preview ? (
        <img src={preview} alt={name} className="h-28 w-28 rounded-full object-cover" />
      ) : (
        <span className="flex h-28 w-28 items-center justify-center rounded-full bg-panel text-3xl font-semibold text-body">
          {name.charAt(0).toUpperCase()}
        </span>
      )}
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <label className={`${buttonClass("outline")} cursor-pointer focus-within:ring-2`}>
            {upload.isPending ? "Uploading..." : "Change photo"}
            <input
              type="file"
              accept="image/jpeg,image/png"
              className="sr-only"
              disabled={busy}
              onChange={(event) => {
                void onChange(event);
              }}
            />
          </label>
          {photoUrl && (
            <button
              type="button"
              disabled={busy}
              onClick={onRemove}
              className="cursor-pointer rounded-full px-4 py-2 text-sm font-medium text-subtle transition-colors hover:bg-panel hover:text-body disabled:opacity-50"
            >
              {remove.isPending ? "Removing..." : "Remove photo"}
            </button>
          )}
        </div>
        <p className="mt-2 text-sm text-subtle">JPG or PNG, at least 400 by 400, up to 5 MB.</p>
        {error && (
          <p role="alert" className="mt-1 text-sm text-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
