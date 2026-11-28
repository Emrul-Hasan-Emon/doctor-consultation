import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/*
 * Each portal must stay separable into its own repository, so it may only use
 * its own code and src/shared. See src/README.md.
 */
const PORTAL_ROUTES = {
  admin: "src/app/admin/**",
  doctor: "src/app/doctor/**",
  patient: "src/app/patient/**",
  public: "src/app/(public)/**",
};

const boundary = (files, regex, message) => ({
  files,
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          { regex, message },
          // A relative path could step into another portal unnoticed.
          { regex: "^\\.\\./", message: "Use an @/ import." },
        ],
      },
    ],
  },
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...Object.entries(PORTAL_ROUTES).map(([name, routes]) =>
    boundary(
      [`src/apps/${name}/**`, routes],
      `^@/(app/|apps/(?!${name}/))`,
      `The ${name} portal may only import its own code and @/shared.`,
    ),
  ),
  boundary(
    ["src/shared/**"],
    "^@/(app|apps)/",
    "Shared code must not depend on a portal.",
  ),
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
