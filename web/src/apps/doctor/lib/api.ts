import { createApi } from "@/shared/lib/api";

export { ApiError, errorMessage, type Query } from "@/shared/lib/api";

/** The doctor portal's calls, through its own proxy under /doctor. */
export const { api, uploadImage } = createApi({
  basePath: "/doctor/api/backend",
  loginPath: "/doctor/login",
});
