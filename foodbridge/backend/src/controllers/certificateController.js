import crypto from "crypto";
import { z } from "zod";
import { pool } from "../config/db.js";
import { AppError } from "../middleware/errors.js";
import { FIELD_LIMITS } from "../../../shared/fieldLimits.js";

export const issueCertificateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(
      FIELD_LIMITS.certificateNameMin,
      `Enter a name of at least ${FIELD_LIMITS.certificateNameMin} characters.`
    )
    .max(
      FIELD_LIMITS.certificateNameMax,
      `Keep the certificate name under ${FIELD_LIMITS.certificateNameMax} characters.`
    ),
  lanternId: z.enum(["hope", "kindness", "community", "gratitude", "courage", "care"]),
  role: z.enum(["donor", "volunteer", "ngo"]).optional(),
});

function formatCertificate(row) {
  return {
    id: row.id,
    userId: row.user_id ?? null,
    name: row.name,
    lanternId: row.lantern_id,
    role: row.role,
    verified: Boolean(row.verified),
    issuedAt: row.issued_at,
  };
}

/**
 * Issue a verified FoodBridge Lantern E-Certificate.
 * POST /api/certificates (Authenticated)
 */
export async function issueCertificate(req, res, next) {
  try {
    const parsed = issueCertificateSchema.safeParse(req.body);
    if (!parsed.success) {
      const issues = parsed.error.issues || parsed.error.errors || [];
      const details = issues.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      }));
      return next(new AppError("VALIDATION_ERROR", 422, details[0]?.message || "Invalid certificate payload.", details));
    }

    const { name, lanternId } = parsed.data;
    const role = req.user?.role || parsed.data.role || "donor";
    const id = `FB-${lanternId.toUpperCase()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    const { rows } = await pool.query(
      `INSERT INTO certificates (id, user_id, name, lantern_id, role, verified)
       VALUES ($1, $2, $3, $4, $5, true)
       RETURNING *`,
      [id, req.user?.id ?? null, name, lanternId, role]
    );

    const cert = formatCertificate(rows[0]);
    res.status(201).json({
      verified: true,
      certificate: cert,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Verify and retrieve a certificate by ID.
 * GET /api/certificates/:id (Public)
 */
export async function getCertificateById(req, res, next) {
  try {
    const id = String(req.params.id || "").trim();
    if (!id || id.length > 64 || !/^[A-Za-z0-9_-]+$/.test(id)) {
      return next(new AppError("VALIDATION_ERROR", 400, "Invalid certificate identifier."));
    }

    const { rows } = await pool.query(
      `SELECT id, user_id, name, lantern_id, role, verified, issued_at
       FROM certificates
       WHERE id = $1`,
      [id]
    );

    if (!rows || rows.length === 0) {
      return next(new AppError("NOT_FOUND", 404, "Certificate not found."));
    }

    const cert = formatCertificate(rows[0]);
    res.json({
      verified: true,
      certificate: cert,
    });
  } catch (err) {
    next(err);
  }
}
