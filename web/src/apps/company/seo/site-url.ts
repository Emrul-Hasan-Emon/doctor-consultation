/*
 * The website's own address, e.g. https://example.com. It is set only on the
 * public server: without it search engines are told to stay away.
 */
export const SITE_URL = process.env.SITE_URL || "http://localhost:3000";

export const IS_PUBLIC_SITE = Boolean(process.env.SITE_URL);
