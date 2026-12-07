import { httpApi } from "./http";
import { mockApi } from "./mock";

/** true: in-browser demo backend. false: real services behind NEXT_PUBLIC_API_URL. */
export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

export const api = USE_MOCK ? mockApi : httpApi;
export { ApiError } from "./http";
export { clearAccessToken, getAccessToken, setAccessToken } from "./tokens";
