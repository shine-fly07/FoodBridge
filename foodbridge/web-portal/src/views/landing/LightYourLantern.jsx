import React, { useState, useEffect } from "react";
import { Flame, Download, ShieldCheck, CheckCircle2, Lock, Sparkles } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../components/ui/Toast";
import { issueLanternCertificate } from "../../services/api";

const LANTERNS = [
  { id: "hope", name: "Hope", tagline: "A brighter path forward", color: "#D97706", bg: "#FEF3C7" },
  { id: "kindness", name: "Kindness", tagline: "Small acts, lasting warmth", color: "#DC2626", bg: "#FEE2E2" },
  { id: "community", name: "Community", tagline: "Together, meals reach home", color: "#2F5D3A", bg: "#DCFCE7" },
  { id: "gratitude", name: "Gratitude", tagline: "Thank you for showing up", color: "#7B1FA2", bg: "#F3E5F5" },
  { id: "courage", name: "Courage", tagline: "Care in motion", color: "#0369A1", bg: "#E0F2FE" },
  { id: "care", name: "Care", tagline: "A little light goes far", color: "#C24823", bg: "#FFEDD5" },
];

function LanternIcon({ color, size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill={color} fillOpacity="0.14" />
      <path d="M18 5V8" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <rect x="12" y="8" width="12" height="3" rx="1.5" fill={color} />
      <rect x="10" y="11" width="16" height="15" rx="5" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="2" />
      <path d="M18 14C19.8 16.2 20.5 18 20.5 19.5C20.5 21 19.4 22.2 18 22.2C16.6 22.2 15.5 21 15.5 19.5C15.5 18 16.2 16.2 18 14Z" fill={color} />
      <rect x="13" y="26" width="10" height="3" rx="1.5" fill={color} />
    </svg>
  );
}

function generateCertificatePng({ name, lantern, role, certificateId }) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#FFF8EC";
  ctx.fillRect(0, 0, 1200, 800);

  ctx.strokeStyle = "#2F5D3A";
  ctx.lineWidth = 14;
  ctx.strokeRect(36, 36, 1128, 728);

  ctx.strokeStyle = lantern.color;
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, 1088, 688);

  ctx.fillStyle = "#2F5D3A";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("FOODBRIDGE • SOCIAL SERVICE RECOGNITION", 600, 130);

  ctx.fillStyle = "#1F3326";
  ctx.font = "bold 54px Georgia, serif";
  ctx.fillText("Official E-Certificate", 600, 210);

  ctx.fillStyle = "#566E5E";
  ctx.font = "24px sans-serif";
  ctx.fillText(`Awarded to a verified ${role.toUpperCase()} contributor for lighting the ${lantern.name} Lantern`, 600, 275);

  ctx.fillStyle = lantern.color;
  ctx.font = "bold 60px Georgia, serif";
  ctx.fillText(name, 600, 385);

  ctx.fillStyle = "#1F3326";
  ctx.font = "italic 26px Georgia, serif";
  ctx.fillText(`"${lantern.tagline}"`, 600, 455);

  ctx.fillStyle = "#566E5E";
  ctx.font = "20px sans-serif";
  ctx.fillText("Zero Food Waste • SDG 2 (Zero Hunger) & SDG 12 (Responsible Consumption)", 600, 560);

  ctx.fillStyle = "#2F5D3A";
  ctx.font = "bold 18px monospace";
  ctx.fillText(`Certificate ID: ${certificateId}  •  Issued ${new Date().toLocaleDateString()}`, 600, 650);

  return canvas.toDataURL("image/png");
}

function generateBadgePng({ name, lantern, role }) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#FFF8EC";
  ctx.fillRect(0, 0, 640, 640);

  ctx.beginPath();
  ctx.arc(320, 320, 260, 0, Math.PI * 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.lineWidth = 18;
  ctx.strokeStyle = "#2F5D3A";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(320, 320, 232, 0, Math.PI * 2);
  ctx.lineWidth = 5;
  ctx.strokeStyle = lantern.color;
  ctx.stroke();

  ctx.fillStyle = lantern.color;
  ctx.font = "bold 26px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`${lantern.name.toUpperCase()} LANTERN`, 320, 195);

  ctx.fillStyle = "#1F3326";
  ctx.font = "bold 40px Georgia, serif";
  ctx.fillText("FoodBridge", 320, 265);

  ctx.fillStyle = "#2F5D3A";
  ctx.font = "bold 32px sans-serif";
  ctx.fillText(name.slice(0, 22), 320, 345);

  ctx.fillStyle = "#566E5E";
  ctx.font = "22px sans-serif";
  ctx.fillText(`Verified ${role.toUpperCase()} Impact`, 320, 405);

  ctx.fillStyle = "#8C652D";
  ctx.font = "italic 20px Georgia, serif";
  ctx.fillText(lantern.tagline, 320, 465);

  return canvas.toDataURL("image/png");
}

export function LightYourLantern({ listings = [] }) {
  const { currentUser, isAuthenticated, activeRole, openAuthModal } = useAuth();
  const toast = useToast();

  const [selectedLanternId, setSelectedLanternId] = useState("hope");
  const [participantName, setParticipantName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [issuedCert, setIssuedCert] = useState(null);

  useEffect(() => {
    if (currentUser?.name && !participantName) {
      setParticipantName(currentUser.name);
    }
  }, [currentUser, participantName]);

  const selectedLantern = LANTERNS.find((l) => l.id === selectedLanternId) || LANTERNS[0];
  const effectiveRole = currentUser?.role || activeRole || "donor";

  const hasDonorActivity = listings.some(
    (l) => !currentUser || l.donor?.id === currentUser.id || l.donor_id === currentUser.id
  );
  const hasVolunteerActivity = listings.some(
    (l) =>
      (l.status === "delivered" || l.status === "distributed" || l.status === "collected") &&
      (!currentUser || l.volunteer?.id === currentUser.id || l.volunteer_id === currentUser.id)
  );
  const hasNgoActivity = listings.some(
    (l) =>
      (l.status === "accepted" || l.status === "delivered" || l.status === "distributed") &&
      (!currentUser || l.ngo?.id === currentUser.id || l.ngo_id === currentUser.id)
  );

  const roleRequirementText =
    effectiveRole === "volunteer"
      ? "Requires at least 1 surplus rescue delivery completed by your Volunteer account."
      : effectiveRole === "ngo"
      ? "Requires at least 1 surplus food order accepted or confirmed by your NGO account."
      : "Requires at least 1 surplus food donation posted by your Donor account.";

  const roleLoginLabel =
    effectiveRole === "volunteer" ? "Delivery Partner" : effectiveRole === "ngo" ? "NGO / Shelter" : "Food Donor";

  const handleLightLantern = async (e) => {
    e.preventDefault();
    if (!isAuthenticated || !currentUser) {
      toast.info("Please sign in with a verified Donor, Volunteer, or NGO account to light a lantern.");
      openAuthModal({ role: effectiveRole, tab: "quick" });
      return;
    }

    const cleanName = participantName.trim() || currentUser.name;
    if (!cleanName || cleanName.length < 2) {
      toast.error("Please enter your name for the E-Certificate & E-Badge.");
      return;
    }

    const eligible =
      (effectiveRole === "donor" && hasDonorActivity) ||
      (effectiveRole === "volunteer" && hasVolunteerActivity) ||
      (effectiveRole === "ngo" && hasNgoActivity);

    if (!eligible) {
      toast.error(roleRequirementText);
      return;
    }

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
      toast.success(`${selectedLantern.name} Lantern lit! Your E-Certificate & E-Badge are ready.`);
    } catch (err) {
      toast.error(err.message || "Could not issue lantern certificate.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="light-your-lantern" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="fb-card-3d rounded-[28px] bg-[var(--color-bg-surface)] border border-[var(--color-border)] p-6 sm:p-10 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[var(--color-mustard-alpha)] text-[var(--color-bamboo-dark)] border border-[var(--color-mustard)]/40 font-['Quicksand']">
            <Sparkles className="w-3.5 h-3.5 text-[var(--color-mustard-dark)]" />
            <span>Social Service Recognition</span>
          </span>
          <h2 className="font-['Fraunces'] text-3xl sm:text-4xl font-extrabold text-[var(--color-forest-text)]">
            Light Your Lantern
          </h2>
          <p className="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
            Donors who made a donation, Volunteers who delivered an order, and NGOs who accepted an order can select a lantern, enter their name, and claim their official FoodBridge E-Certificate &amp; E-Badge images.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Lantern Grid & Claim Form */}
          <div className="lg:col-span-6 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {LANTERNS.map((lantern) => {
                const isSelected = lantern.id === selectedLanternId;
                return (
                  <button
                    key={lantern.id}
                    type="button"
                    onClick={() => setSelectedLanternId(lantern.id)}
                    className={`light-lantern-card p-3.5 rounded-[var(--radius-md)] text-center flex flex-col items-center gap-1.5 cursor-pointer ${
                      isSelected ? "is-selected ring-2 ring-[var(--color-mustard)]/50" : "hover:border-[var(--color-leaf-green)]"
                    }`}
                  >
                    <LanternIcon color={lantern.color} size={32} />
                    <span className="font-['Fraunces'] text-sm font-bold text-[var(--color-forest-text)]">
                      {lantern.name}
                    </span>
                    <span className="text-[11px] text-[var(--color-text-muted)] leading-tight">
                      {lantern.tagline}
                    </span>
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={handleLightLantern}
              className="p-4 sm:p-5 rounded-[var(--radius-lg)] bg-[var(--color-bg-subtle)]/70 border border-[var(--color-border)] space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--color-border)]">
                <div className="text-xs text-[var(--color-text-muted)] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[var(--color-leaf-green)]" />
                  <span>Login Type:</span>
                  <strong className="text-[var(--color-forest-text)]">{roleLoginLabel}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => openAuthModal({ role: effectiveRole, tab: "quick" })}
                  className="px-3 py-1 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border)] text-[11px] font-bold font-['Quicksand'] text-[var(--color-forest-text)] hover:border-[var(--color-leaf-green)] transition-colors cursor-pointer"
                >
                  {isAuthenticated ? `Switch Account (${currentUser?.name})` : "Sign In (Donor / Volunteer / NGO)"}
                </button>
              </div>

              <p className="text-[11px] text-[var(--color-text-muted)]">{roleRequirementText}</p>

              <div className="space-y-1.5">
                <label
                  htmlFor="lantern-participant-name"
                  className="block text-xs font-bold font-['Quicksand'] text-[var(--color-forest-text)]"
                >
                  Your Name on E-Certificate &amp; E-Badge
                </label>
                <input
                  id="lantern-participant-name"
                  type="text"
                  value={participantName}
                  onChange={(e) => setParticipantName(e.target.value)}
                  placeholder="Sign in and enter your account name"
                  className="w-full px-3.5 py-2.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-sm text-[var(--color-forest-text)] placeholder:text-[var(--color-text-light)] outline-none focus:border-[var(--color-leaf-green)]"
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-[var(--color-text-muted)] pt-0.5">
                <span className="inline-flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  <span>Authentic registry verification</span>
                </span>
                <span className="font-semibold text-[var(--color-forest-text)]">
                  Selected: {selectedLantern.name} Lantern
                </span>
              </div>

              <Button type="submit" variant="primary" loading={submitting} className="w-full rounded-full font-bold">
                <Flame className="w-4 h-4" />
                <span>Light {selectedLantern.name} Lantern</span>
              </Button>
            </form>
          </div>

          {/* Right: Recognition Preview / Issued E-Certificate & E-Badge */}
          <div className="lg:col-span-6 flex">
            {issuedCert ? (
              <div className="light-lantern-congrats w-full rounded-[var(--radius-lg)] bg-[var(--color-bg-subtle)]/60 border border-[var(--color-border)] p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-2 text-center">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Verified Credential • {issuedCert.id}</span>
                  </div>
                  <h3 className="font-['Fraunces'] text-2xl font-bold text-[var(--color-forest-text)]">
                    {issuedCert.lantern.name} Lantern Lit for {issuedCert.name}
                  </h3>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Download your official E-Certificate and E-Badge PNG images below.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <figure className="space-y-2 text-center">
                    <img
                      src={issuedCert.certPng}
                      alt={`${issuedCert.lantern.name} E-Certificate`}
                      className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] shadow-sm"
                    />
                    <a
                      href={issuedCert.certPng}
                      download={`foodbridge-${issuedCert.lantern.id}-certificate.png`}
                      className="fb-button-3d inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-full bg-[var(--color-leaf-green)] text-white text-xs font-bold"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download E-Certificate (PNG)</span>
                    </a>
                  </figure>

                  <figure className="space-y-2 text-center">
                    <img
                      src={issuedCert.badgePng}
                      alt={`${issuedCert.lantern.name} E-Badge`}
                      className="w-40 h-40 mx-auto rounded-full border border-[var(--color-border)] shadow-sm"
                    />
                    <a
                      href={issuedCert.badgePng}
                      download={`foodbridge-${issuedCert.lantern.id}-badge.png`}
                      className="fb-button-3d inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-full bg-[var(--color-mustard)] text-[#1F3326] text-xs font-bold"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download E-Badge (PNG)</span>
                    </a>
                  </figure>
                </div>
              </div>
            ) : (
              <div className="w-full rounded-[var(--radius-lg)] bg-[var(--color-bg-subtle)]/50 border border-[var(--color-border)] p-8 flex flex-col items-center justify-center text-center space-y-4">
                <LanternIcon color={selectedLantern.color} size={56} />
                <div className="space-y-2 max-w-md">
                  <h3 className="font-['Fraunces'] text-2xl font-bold text-[var(--color-forest-text)]">
                    A little light travels far.
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
                    Only verified contributors who donated food (Donor), delivered an order (Volunteer), or accepted an order (NGO) can light a lantern and receive their official FoodBridge E-Certificate &amp; E-Badge PNG images.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-[var(--color-bg-surface)] border border-[var(--color-border)] text-[var(--color-forest-text)]">
                    <ShieldCheck className={`w-3.5 h-3.5 ${hasDonorActivity ? "text-[var(--color-leaf-green)]" : "text-[var(--color-text-light)]"}`} />
                    <span>Donor (Donated)</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-[var(--color-bg-surface)] border border-[var(--color-border)] text-[var(--color-forest-text)]">
                    <ShieldCheck className={`w-3.5 h-3.5 ${hasVolunteerActivity ? "text-[var(--color-leaf-green)]" : "text-[var(--color-text-light)]"}`} />
                    <span>Volunteer (Delivered)</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-[var(--color-bg-surface)] border border-[var(--color-border)] text-[var(--color-forest-text)]">
                    <ShieldCheck className={`w-3.5 h-3.5 ${hasNgoActivity ? "text-[var(--color-leaf-green)]" : "text-[var(--color-text-light)]"}`} />
                    <span>NGO (Accepted)</span>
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
