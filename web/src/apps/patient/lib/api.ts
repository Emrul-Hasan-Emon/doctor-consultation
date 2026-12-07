import { createApi } from "@/shared/lib/api";

export { ApiError, errorMessage, type Query } from "@/shared/lib/api";

/** The patient portal's calls, through its own proxy under /patient. */
export const { api } = createApi({
  basePath: "/patient/api/backend",
  loginPath: "/patient/login",
});
