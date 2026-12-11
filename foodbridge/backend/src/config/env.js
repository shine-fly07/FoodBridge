const INSECURE_JWT_DEFAULTS = new Set([
  "change-me",
  "secret",
  "dev-secret",
  "placeholder",
  "your-secure-jwt-secret-at-least-32-characters",
  "foodbridge-super-secret-jwt-dev-key-2026-min32chars",
]);

const INSECURE_AUDIT_KEY_DEFAULTS = new Set([
  "change-me",
  "foodbridge-secret-key-2026",
]);

/**
 * Validates critical environment variables at boot.
 * Refuses to boot in production with missing, short, or default secrets, or DEMO_MODE=true.
 */
export function validateEnvironment(env = process.env, { exitOnFailure = true } = {}) {
  const isProd = env.NODE_ENV === "production";

  if (!env.PORT && (!isProd || env.VERCEL === "1")) {
    env.PORT = "4000";
  }

  if (!isProd) {
    if (!env.JWT_SECRET) {
      env.JWT_SECRET = "foodbridge-super-secret-jwt-dev-key-2026-min32chars";
    }
    if (!env.AUDIT_API_KEY) {
      env.AUDIT_API_KEY = "foodbridge-secret-key-2026";
    }
  }

  const required = isProd
    ? ["PORT", "DATABASE_URL", "JWT_SECRET", "AUDIT_API_KEY", "CORS_ORIGIN"]
    : ["PORT"];

  const missing = required.filter((key) => !env[key] || !String(env[key]).trim());
  const errors = [];

  if (missing.length > 0) {
    errors.push(`Missing required environment variable(s): ${missing.join(", ")}`);
  }

  if (isProd) {
    if (env.DEMO_MODE === "true") {
      errors.push("DEMO_MODE=true is forbidden when NODE_ENV=production.");
    }
    if (env.JWT_SECRET) {
      const trimmedJwt = env.JWT_SECRET.trim();
      if (trimmedJwt.length < 32) {
        errors.push("JWT_SECRET must be at least 32 characters long in production.");
      }
      if (INSECURE_JWT_DEFAULTS.has(trimmedJwt)) {
        errors.push("JWT_SECRET cannot use a default or placeholder value in production.");
      }
    }
    if (env.AUDIT_API_KEY && INSECURE_AUDIT_KEY_DEFAULTS.has(env.AUDIT_API_KEY.trim())) {
      errors.push("AUDIT_API_KEY cannot use a default or placeholder value in production.");
    }
  }

  if (errors.length > 0) {
    if (exitOnFailure) {
      for (const msg of errors) {
        console.error(`\n[FATAL] ${msg}`);
      }
      process.exit(1);
    }
    throw new Error(errors.join(" "));
  }
}
