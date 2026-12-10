import { createApi } from "@/shared/lib/api";

export { ApiError, errorMessage, type Query } from "@/shared/lib/api";

/** The admin portal's calls, through its own proxy under /admin. */
export const { api, uploadImage, download } = createApi({
  basePath: "/admin/api/backend",
  loginPath: "/admin/login",
});
