"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { api, uploadImage } from "@/apps/admin/lib/api";
import { cn } from "@/shared/lib/cn";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 2 * 1024 * 1024;

/** What to do with the image when the form is saved. */
export interface ImageChange {
  file: File | null;
  remove: boolean;
}

export const NO_CHANGE: ImageChange = { file: null, remove: false };

/** Applies a change to `<path>`, the record's image endpoint. */
export async function saveImage(path: string, change: ImageChange) {
  if (change.file) await uploadImage(path, change.file);
  else if (change.remove) await api(path, { method: "DELETE" });
}

interface Props {
  label: string;
  currentUrl: string | null | undefined;
  value: ImageChange;
  onChange: (value: ImageChange) => void;
  /** Wide box for signatures. */
  wide?: boolean;
}

/** Pick, preview or remove one image. Nothing is uploaded until save. */
export function ImageField({
  label,
  currentUrl,
  value,
  onChange,
  wide,
}: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Object URLs must be released.
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const pick = (file: File | undefined) => {
    if (!file) return;
    if (!TYPES.includes(file.type)) {
      setError("Use a JPG, PNG or WebP image");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Image must be 2 MB or smaller");
      return;
    }
    setError(null);
    setPreview(URL.createObjectURL(file));
    onChange({ file, remove: false });
  };

  const shown = value.file ? preview : value.remove ? null : currentUrl;

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-zinc-700">{label}</span>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => input.current?.click()}
          aria-label={`Choose ${label.toLowerCase()}`}
          className={cn(
            "flex h-24 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed border-zinc-300 bg-zinc-50 text-zinc-400 hover:border-teal-600 hover:text-teal-600",
            wide ? "w-56" : "w-24",
          )}
        >
          {shown ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shown} alt={label} className="size-full object-contain" />
          ) : (
            <ImagePlus className="size-6" aria-hidden />
          )}
        </button>
        <div className="flex flex-col items-start gap-1">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => input.current?.click()}
          >
            {shown ? "Replace" : "Choose file"}
          </Button>
          {shown && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setPreview(null);
                onChange({ file: null, remove: !!currentUrl });
              }}
            >
              <Trash2 className="size-4 text-red-600" aria-hidden />
              Remove
            </Button>
          )}
          <span className="text-xs text-zinc-500">
            JPG, PNG or WebP, up to 2 MB
          </span>
          {error && (
            <span role="alert" className="text-xs text-red-600">
              {error}
            </span>
          )}
        </div>
      </div>
      <input
        ref={input}
        type="file"
        accept={TYPES.join(",")}
        className="hidden"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
