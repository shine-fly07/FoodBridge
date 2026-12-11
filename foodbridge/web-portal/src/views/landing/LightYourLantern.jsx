import React, { useState, useEffect } from "react";
import { Flame, Download, ShieldCheck, CheckCircle2, Lock } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../components/ui/Toast";
import { issueLanternCertificate } from "../../services/api";
import { extractFieldErrors } from "../../services/adapters";
import { FIELD_LIMITS } from "../../../../shared/fieldLimits";

const LANTERNS = [
  { id: "hope", name: "Hope", tagline: "A steadier path forward", cssVar: "--lantern-hope" },
  { id: "kindness", name: "Kindness", tagline: "Small acts, lasting warmth", cssVar: "--lantern-kindness" },
  { id: "community", name: "Community", tagline: "Together, meals reach home", cssVar: "--lantern-community" },
  { id: "gratitude", name: "Gratitude", tagline: "Consistent civic care", cssVar: "--lantern-gratitude" },
  { id: "courage", name: "Courage", tagline: "Reliability in motion", cssVar: "--lantern-courage" },
  { id: "care", name: "Care", tagline: "Dignity in every meal", cssVar: "--lantern-care" },
];

function readThemePalette(lanternCssVar) {
  const styles = typeof window !== "undefined" ? getComputedStyle(document.documentElement) : null;
  const get = (name, fallback) => styles?.getPropertyValue(name)?.trim() || fallback;
  return {
    background: get("--background", "#fbf4ef"),
    surface: get("--surface", "#ffffff"),
    text: get("--text", "#22070f"),
    textSecondary: get("--text-secondary", "#5e4650"),
    primary: get("--link-and-focus", "#7b1935"),
    accent: get("--accent", "#b57e26"),
    accentText: get("--accent-text", "#22070f"),
    lanternColor: get(lanternCssVar, get("--link-and-focus", "#7b1935")),
  };
}

function LanternIcon({ cssVar, size = 28 }) {
  const colorRef = `var(${cssVar})`;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill={colorRef} fillOpacity="0.14" />
      <path d="M18 5V8" stroke={colorRef} strokeWidth="2" strokeLinecap="round" />
      <rect x="12" y="8" width="12" height="3" rx="1.5" fill={colorRef} />
      <rect x="10" y="11" width="16" height="15" rx="4" fill={colorRef} fillOpacity="0.2" stroke={colorRef} strokeWidth="2" />
      <path
        d="M18 14C19.8 16.2 20.5 18 20.5 19.5C20.5 21 19.4 22.2 18 22.2C16.6 22.2 15.5 21 15.5 19.5C15.5 18 16.2 16.2 18 14Z"
        fill={colorRef}
      />
      <rect x="13" y="26" width="10" height="3" rx="1.5" fill={colorRef} />
    </svg>
  );
}

function generateCertificatePng({ name, lantern, role, certificateId }) {
  const palette = readThemePalette(lantern.cssVar);
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, 1200, 800);

  ctx.fillStyle = palette.surface;
  ctx.fillRect(36, 36, 1128, 728);

  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 10;
  ctx.strokeRect(36, 36, 1128, 728);

  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, 1088, 688);

  ctx.fillStyle = palette.primary;
  ctx.font = "bold 22px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("FOODBRIDGE • SOCIAL SERVICE RECOGNITION", 600, 130);

  ctx.fillStyle = palette.text;
  ctx.font = "bold 52px Fraunces, Georgia, serif";
  ctx.fillText("Certificate of Contribution", 600, 210);

  ctx.fillStyle = palette.textSecondary;
  ctx.font = "22px Inter, sans-serif";
  ctx.fillText(`Issued to a verified ${role.toUpperCase()} contributor for lighting the ${lantern.name} Lantern`, 600, 275);

  ctx.fillStyle = palette.lanternColor;
  ctx.font = "bold 56px Fraunces, Georgia, serif";
  ctx.fillText(name, 600, 385);

  ctx.fillStyle = palette.text;
  ctx.font = "italic 26px Fraunces, Georgia, serif";
  ctx.fillText(`"${lantern.tagline}"`, 600, 455);

  ctx.fillStyle = palette.textSecondary;
  ctx.font = "18px Inter, sans-serif";
  ctx.fillText("Zero Hunger | Responsible Consumption", 600, 560);

  ctx.fillStyle = palette.primary;
  ctx.font = "bold 18px monospace";
  ctx.fillText(`Certificate ID: ${certificateId}  •  Issued ${new Date().toLocaleDateString()}`, 600, 650);

  return canvas.toDataURL("image/png");
}

function generateBadgePng({ name, lantern, role }) {
  const palette = readThemePalette(lantern.cssVar);
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, 640, 640);

  ctx.beginPath();
  ctx.arc(320, 320, 260, 0, Math.PI * 2);
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.lineWidth = 16;
  ctx.strokeStyle = palette.primary;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(320, 320, 232, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.strokeStyle = palette.accent;
  ctx.stroke();

  ctx.fillStyle = palette.lanternColor;
  ctx.font = "bold 24px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`${lantern.name.toUpperCase()} LANTERN`, 320, 195);

  ctx.fillStyle = palette.text;
  ctx.font = "bold 40px Fraunces, Georgia, serif";
  ctx.fillText("FoodBridge", 320, 265);

  ctx.fillStyle = palette.primary;
  ctx.font = "bold 30px Inter, sans-serif";
  ctx.fillText(name.slice(0, 22), 320, 345);

  ctx.fillStyle = palette.textSecondary;
  ctx.font = "20px Inter, sans-serif";
  ctx.fillText(`Verified ${role.toUpperCase()} Impact`, 320, 405);

  ctx.fillStyle = palette.text;
  ctx.font = "italic 20px Fraunces, Georgia, serif";
  ctx.fillText(lantern.tagline, 320, 465);

  return canvas.toDataURL("image/png");
}

export function LightYourLantern({ listings = [] }) {
  const { currentUser, isAuthenticated, openAuthModal } = useAuth();
  const toast = useToast();

  const [selectedLanternId, setSelectedLanternId] = useState("hope");
  const [participantName, setParticipantName] = useState("");
  const [nameError, setNameError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [issuedCert, setIssuedCert] = useState(null);

  useEffect(() => {
    if (currentUser?.name && !participantName) {
      setParticipantName(currentUser.name);
    }
  }, [currentUser, participantName]);

  const selectedLantern = LANTERNS.find((l) => l.id === selectedLanternId) || LANTERNS[0];
  const effectiveRole = currentUser?.role || null;

  const hasDonorActivity = Boolean(
    currentUser && listings.some((l) => l.donor?.id === currentUser.id || l.donor_id === currentUser.id)
  );
  const hasVolunteerActivity = Boolean(
    currentUser &&
      listings.some(
        (l) =>
          (l.status === "delivered" || l.status === "distributed" || l.status === "collected") &&
          (l.volunteer?.id === currentUser.id || l.volunteer_id === currentUser.id)
      )
  );
  const hasNgoActivity = Boolean(
    currentUser &&
      listings.some(
        (l) =>
          (l.status === "accepted" || l.status === "delivered" || l.status === "distributed") &&
          (l.ngo?.id === currentUser.id || l.ngo_id === currentUser.id)
      )
  );

  const roleRequirementText = !effectiveRole
    ? "Sign in with your donor, volunteer courier, or shelter account to generate a verified recognition certificate."
    : effectiveRole === "volunteer"
    ? "Requires at least one completed rescue delivery on your volunteer account."
    : effectiveRole === "ngo"
    ? "Requires at least one accepted or confirmed order on your shelter account."
    : "Requires at least one surplus batch posted by your donor account.";

  const roleLoginLabel =
    effectiveRole === "volunteer"
      ? "Volunteer courier"
      : effectiveRole === "ngo"
      ? "NGO or shelter"
      : effectiveRole === "donor"
      ? "Food donor"
      : "Not signed in";

  const handleLightLantern = async (e) => {
    e.preventDefault();
    if (!isAuthenticated || !currentUser) {
      toast.info("Sign in with a verified Donor, Volunteer, or NGO account to generate a certificate.");
      openAuthModal({
        message: "Sign in to verify your rescue activity and claim a recognition certificate.",
      });
      return;
    }

    const cleanName = participantName.trim() || currentUser.name;
    if (!cleanName || cleanName.length < FIELD_LIMITS.certificateNameMin) {
      setNameError(`Enter a name of at least ${FIELD_LIMITS.certificateNameMin} characters for your certificate.`);
      return;
    }
    if (cleanName.length > FIELD_LIMITS.certificateNameMax) {
      setNameError(`Keep the certificate name under ${FIELD_LIMITS.certificateNameMax} characters.`);
      return;
    }

    const eligible =
      (effectiveRole === "donor" && hasDonorActivity) ||
      (effectiveRole === "volunteer" && hasVolunteerActivity) ||
      (effectiveRole === "ngo" && hasNgoActivity);

    if (!eligible) {
      setNameError(roleRequirementText);
      return;
    }

    setNameError("");
    setSubmitting(true);
    try {
      const result = await issueLanternCertificate({
        name: cleanName,
        lanternId: selectedLantern.id,
        role: effectiveRole,
      });
      const certId = result?.id || `FB-${selectedLantern.id.toUpperCase()}-${Date.now().toString().slice(-6)}`;
      const certPng = generateCertificatePng({
        name: cleanName,
        lantern: selectedLantern,
        role: effectiveRole,
        certificateId: certId,
      });
      const badgePng = generateBadgePng({
        name: cleanName,
        lantern: selectedLantern,
        role: effectiveRole,
      });
      setIssuedCert({
        id: certId,
        name: cleanName,
        lantern: selectedLantern,
        role: effectiveRole,
        certPng,
        badgePng,
      });
      toast.success(`${selectedLantern.name} Lantern recorded. Your certificate and badge are ready to download.`);
    } catch (err) {
      const apiFields = extractFieldErrors(err);
      if (apiFields.name) {
        setNameError(apiFields.name);
      } else {
        toast.error(err.message || "Could not generate lantern certificate. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="light-your-lantern" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
      <div className="fb-card p-6 sm:p-8 space-y-8">
        <div className="text-center max-w-[60ch] mx-auto space-y-2">
          <span className="inline-flex items-center px-3 py-1 rounded-[8px] text-xs font-semibold bg-[var(--secondary-soft)] text-[var(--text-on-secondary)] border border-[var(--border)]">
            Community recognition
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
            Light your lantern
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed mx-auto max-w-[60ch]">
            Verified donors, volunteer couriers, and shelters can claim a downloadable recognition certificate and badge.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {LANTERNS.map((lantern) => {
                const isSelected = lantern.id === selectedLanternId;
                return (
                  <button
                    key={lantern.id}
                    type="button"
                    onClick={() => setSelectedLanternId(lantern.id)}
                    aria-pressed={isSelected}
                    className={`light-lantern-card p-3.5 text-center flex flex-col items-center gap-1.5 cursor-pointer ${
                      isSelected ? "is-selected" : ""
                    }`}
                  >
                    <LanternIcon cssVar={lantern.cssVar} size={32} />
                    <span className="font-display text-sm font-semibold text-[var(--text)]">
                      {lantern.name}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)] leading-tight">
                      {lantern.tagline}
                    </span>
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={handleLightLantern}
              className="p-5 rounded-[12px] bg-[var(--background)] border border-[var(--border)] space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
                <div className="text-xs text-[var(--text-secondary)] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[var(--link-and-focus)]" aria-hidden="true" />
                  {isAuthenticated && currentUser ? (
                    <span>
                      Signed in as <strong className="text-[var(--text)]">{currentUser.name}</strong> ({roleLoginLabel})
                    </span>
                  ) : (
                    <span>Status: <strong className="text-[var(--text)]">{roleLoginLabel}</strong></span>
                  )}
                </div>
                {!isAuthenticated && (
                  <button
                    type="button"
                    onClick={() =>
                      openAuthModal({
                        message: "Sign in to verify your rescue activity and claim a recognition certificate.",
                      })
                    }
                    className="px-3 py-1 rounded-[8px] bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] hover:bg-[var(--highlight-tint)] transition-colors cursor-pointer"
                  >
                    Sign in
                  </button>
                )}
              </div>

              <p className="text-xs text-[var(--text-secondary)]">{roleRequirementText}</p>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="lantern-participant-name" className="block text-xs font-semibold text-[var(--text)]">
                    Recipient name on certificate and badge
                  </label>
                  <span className="text-[11px] font-mono tabular-nums text-[var(--text-secondary)]">
                    {participantName.length}/{FIELD_LIMITS.certificateNameMax}
                  </span>
                </div>
                <input
                  id="lantern-participant-name"
                  type="text"
                  maxLength={FIELD_LIMITS.certificateNameMax}
                  aria-invalid={nameError ? "true" : undefined}
                  value={participantName}
                  onChange={(e) => {
                    setParticipantName(e.target.value);
                    if (nameError) setNameError("");
                  }}
                  placeholder="Enter your name"
                  className={`w-full px-3.5 py-2.5 rounded-[8px] border bg-[var(--surface)] text-sm text-[var(--text)] placeholder:text-[var(--text-secondary)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link-and-focus)] ${
                    nameError ? "border-[var(--status-error-text)]" : "border-[var(--border-input)]"
                  }`}
                />
                {nameError && (
                  <p role="alert" className="text-xs font-medium text-[var(--status-error-text)]">
                    {nameError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Verified against rescue activity</span>
                </span>
                <span className="font-semibold text-[var(--text)]">
                  {selectedLantern.name} Lantern
                </span>
              </div>

              <Button type="submit" variant="primary" loading={submitting} className="w-full">
                <Flame className="w-4 h-4" aria-hidden="true" />
                <span>Generate {selectedLantern.name} certificate</span>
              </Button>
            </form>
          </div>

          <div className="lg:col-span-6 flex">
            {issuedCert ? (
              <div className="w-full rounded-[12px] bg-[var(--background)] border border-[var(--border)] p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-2 text-center">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--status-success-bg)] text-[var(--status-success-text)] border border-[var(--status-success-border)] text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Verified credential • {issuedCert.id}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[var(--text)]">
                    {issuedCert.lantern.name} Lantern issued for {issuedCert.name}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Download PNG copies of your certificate and recognition badge below.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <figure className="space-y-2 text-center">
                    <img
                      src={issuedCert.certPng}
                      alt={`${issuedCert.lantern.name} certificate`}
                      className="w-full rounded-[8px] border border-[var(--border)]"
                    />
                    <a
                      href={issuedCert.certPng}
                      download={`foodbridge-${issuedCert.lantern.id}-certificate.png`}
                      className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-3 rounded-[8px] bg-[var(--primary-button)] hover:bg-[var(--primary-button-hover)] text-[var(--text-on-primary)] text-xs font-semibold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download certificate</span>
                    </a>
                  </figure>

                  <figure className="space-y-2 text-center">
                    <img
                      src={issuedCert.badgePng}
                      alt={`${issuedCert.lantern.name} badge`}
                      className="w-40 h-40 mx-auto rounded-full border border-[var(--border)]"
                    />
                    <a
                      href={issuedCert.badgePng}
                      download={`foodbridge-${issuedCert.lantern.id}-badge.png`}
                      className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-3 rounded-[8px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs font-semibold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download badge</span>
                    </a>
                  </figure>
                </div>
              </div>
            ) : (
              <div className="w-full rounded-[12px] bg-[var(--background)] border border-[var(--border)] p-8 flex flex-col items-center justify-center text-center space-y-4">
                <LanternIcon cssVar={selectedLantern.cssVar} size={52} />
                <div className="space-y-2 max-w-[46ch]">
                  <h3 className="font-display text-xl font-bold text-[var(--text)]">
                    Recognition for verified contributors
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    Contributors who have donated food, completed a courier delivery, or confirmed shelter receipt can generate an official recognition certificate.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[8px] text-xs font-medium bg-[var(--surface)] border border-[var(--border)] text-[var(--text)]">
                    <ShieldCheck
                      className={`w-3.5 h-3.5 ${hasDonorActivity ? "text-[var(--status-success-text)]" : "text-[var(--text-secondary)]"}`}
                      aria-hidden="true"
                    />
                    <span>Donor</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[8px] text-xs font-medium bg-[var(--surface)] border border-[var(--border)] text-[var(--text)]">
                    <ShieldCheck
                      className={`w-3.5 h-3.5 ${hasVolunteerActivity ? "text-[var(--status-success-text)]" : "text-[var(--text-secondary)]"}`}
                      aria-hidden="true"
                    />
                    <span>Volunteer</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[8px] text-xs font-medium bg-[var(--surface)] border border-[var(--border)] text-[var(--text)]">
                    <ShieldCheck
                      className={`w-3.5 h-3.5 ${hasNgoActivity ? "text-[var(--status-success-text)]" : "text-[var(--text-secondary)]"}`}
                      aria-hidden="true"
                    />
                    <span>Shelter</span>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
