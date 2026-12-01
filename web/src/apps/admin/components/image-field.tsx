import type { ImageChange } from "@/shared/forms/image-field";
import { api, uploadImage } from "@/apps/admin/lib/api";

export {
  ImageField,
  NO_CHANGE,
  type ImageChange,
} from "@/shared/forms/image-field";

/** Applies a change to `<path>`, the record's image endpoint. */
export async function saveImage(path: string, change: ImageChange) {
  if (change.file) await uploadImage(path, change.file);
  else if (change.remove) await api(path, { method: "DELETE" });
}
