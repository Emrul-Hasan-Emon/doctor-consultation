import { FROM_APP } from "./from-app";
import { WEB } from "./web-only";

/** English text to Bangla. The mobile app's words first, then the web's own. */
export const BN: Record<string, string> = { ...FROM_APP, ...WEB };
