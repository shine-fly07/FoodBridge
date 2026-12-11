import React, { useState, useEffect, useId } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { Modal } from "./ui/Modal";
import { Button } from "./ui/Button";
import { Input, Select } from "./ui/FormField";
import { useAuth } from "../context/AuthContext";
import { useToast } from "./ui/Toast";
import { extractFieldErrors } from "../services/adapters";
import { FIELD_LIMITS } from "../../../shared/fieldLimits";

const ROLE_LABELS = {
  donor: "Food donor",
  volunteer: "Volunteer courier",
  ngo: "NGO / shelter",
};

export function AuthModal({ isOpen, onClose, options = {} }) {
  const { login, signup, isDemoBackend } = useAuth();
  const toast = useToast();
  const statusRegionId = useId();

  const [tab, setTab] = useState("account");
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  const demoAccounts = [
    {
      name: "Campus Canteen Manager (Demo)",
      role: "donor",
      org: "Green Valley Dining Hall [DEMO ONLY]",
      email: "donor@foodbridge.org",
      id: 1,
    },
    {
      name: "Courier Alex (Demo)",
      role: "volunteer",
      roleLabel: "Volunteer courier",
      org: "Swift Rescue Network [DEMO ONLY]",
      email: "volunteer@foodbridge.org",
      id: 2,
    },
    {
      name: "Hope Shelter Staff (Demo)",
      role: "ngo",
      org: "Hope Community Shelter [DEMO ONLY]",
      email: "ngo@foodbridge.org",
      id: 3,
    },
  ];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("donor");
  const [org, setOrg] = useState("");
  const [phone, setPhone] = useState("");
  const [formError, setFormError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormError("");
      setStatusMessage("");
      setFieldErrors({});
      setShowPassword(false);
      setIsRegisterMode(Boolean(options.registerMode));
      if (options.role) setRole(options.role);
      setTab(isDemoBackend && options.tab === "quick" ? "quick" : "account");
    }
  }, [isOpen, options, isDemoBackend]);

  async function completeAuthSuccess(authenticatedUser, isSignup) {
    if (options.onLoginSuccess) {
      await options.onLoginSuccess(authenticatedUser);
      return;
    }
    if (isSignup && options.onSignupRedirect) {
      options.onSignupRedirect(authenticatedUser);
    }
  }

  async function handleQuickSelect(acc) {
    if (!isDemoBackend) return;
    try {
      setLoading(true);
      setFormError("");
      setStatusMessage("");
      setFieldErrors({});
      const loggedInUser = await login({ demoRole: acc.role });
      setStatusMessage(`Signed in as ${loggedInUser.name}.`);
      toast.success(`Signed in as ${loggedInUser.name} (${ROLE_LABELS[loggedInUser.role] || loggedInUser.role}).`);
      await completeAuthSuccess(loggedInUser, false);
    } catch (err) {
      const msg = err.message || "Could not sign in with that demo profile.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    setStatusMessage("");
    const nextFields = {};
    const normalizedEmail = email.trim().toLowerCase();

    if (isRegisterMode) {
      if (!name.trim() || name.trim().length < FIELD_LIMITS.signupNameMin) {
        nextFields.name = `Enter a name of at least ${FIELD_LIMITS.signupNameMin} characters.`;
      } else if (name.trim().length > FIELD_LIMITS.signupNameMax) {
        nextFields.name = `Keep your name under ${FIELD_LIMITS.signupNameMax} characters.`;
      }
      if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        nextFields.email = "Enter a valid email address (for example, name@organization.org).";
      } else if (normalizedEmail.length > FIELD_LIMITS.signupEmailMax) {
        nextFields.email = `Keep email under ${FIELD_LIMITS.signupEmailMax} characters.`;
      }
      if (!password || password.length < FIELD_LIMITS.signupPasswordMin) {
        nextFields.password = `Choose a password of at least ${FIELD_LIMITS.signupPasswordMin} characters.`;
      } else if (password.length > FIELD_LIMITS.signupPasswordMax) {
        nextFields.password = `Keep password under ${FIELD_LIMITS.signupPasswordMax} characters.`;
      }
      if (org.trim().length > FIELD_LIMITS.signupOrgMax) {
        nextFields.org = `Keep organization name under ${FIELD_LIMITS.signupOrgMax} characters.`;
      }
      if (phone.trim().length > FIELD_LIMITS.signupPhoneMax) {
        nextFields.phone = `Keep phone number under ${FIELD_LIMITS.signupPhoneMax} characters.`;
      }
    } else {
      if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        nextFields.email = "Enter a valid email address.";
      }
      if (!password) {
        nextFields.password = "Enter your password.";
      }
    }

    if (Object.keys(nextFields).length > 0) {
      setFieldErrors(nextFields);
      return;
    }

    setFieldErrors({});
    try {
      setLoading(true);
      if (isRegisterMode) {
        const registeredUser = await signup({
          name: name.trim(),
          email: normalizedEmail,
          password,
          role,
          org: org.trim() || undefined,
          phone: phone.trim() || undefined,
        });
        setPassword("");
        setStatusMessage(`Account created for ${registeredUser.name}.`);
        toast.success(`Account created. Welcome, ${registeredUser.name}.`);
        await completeAuthSuccess(registeredUser, true);
      } else {
        const loggedInUser = await login({ email: normalizedEmail, password });
        setPassword("");
        setStatusMessage(`Signed in as ${loggedInUser.name}.`);
        toast.success(`Signed in as ${loggedInUser.name}.`);
        await completeAuthSuccess(loggedInUser, false);
      }
    } catch (err) {
      const apiFields = extractFieldErrors(err);
      if (Object.keys(apiFields).length > 0) {
        setFieldErrors(apiFields);
      } else {
        const msg = err.message || "Sign-in failed. Check your details and try again.";
        setFormError(msg);
        if (!err.status || err.status >= 500) {
          toast.error(msg);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isRegisterMode ? "Create a FoodBridge account" : "Sign in to FoodBridge"}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <div id={statusRegionId} aria-live="polite" className="sr-only">
          {loading
            ? isRegisterMode
              ? "Creating your account..."
              : "Signing in..."
            : statusMessage || formError}
        </div>

        {options.message && (
          <div
            role="status"
            className="p-3 bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] rounded-[8px] flex items-start gap-2 text-xs text-[var(--status-warning-text)]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{options.message}</span>
          </div>
        )}

        {statusMessage && !formError && (
          <div
            role="status"
            className="p-3 bg-[var(--status-success-bg)] border border-[var(--status-success-border)] rounded-[8px] flex items-start gap-2 text-xs text-[var(--status-success-text)]"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}

        {formError && (
          <div
            role="alert"
            aria-live="assertive"
            className="p-3 bg-[var(--status-error-bg)] border border-[var(--status-error-border)] rounded-[8px] flex items-start gap-2 text-xs text-[var(--status-error-text)]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        {isDemoBackend && (
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[var(--secondary-soft)] rounded-[8px] border border-[var(--border)]">
            <button
              type="button"
              onClick={() => {
                setTab("account");
                setFormError("");
                setFieldErrors({});
              }}
              className={`py-2 text-xs font-semibold rounded-[6px] transition-colors cursor-pointer ${
                tab === "account"
                  ? "bg-[var(--surface)] text-[var(--link-and-focus)] shadow-[var(--shadow-subtle)]"
                  : "text-[var(--text-on-secondary)] hover:bg-[var(--surface)]/50"
              }`}
            >
              {isRegisterMode ? "Create account" : "Email sign in"}
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("quick");
                setFormError("");
                setFieldErrors({});
              }}
              className={`py-2 text-xs font-semibold rounded-[6px] transition-colors cursor-pointer ${
                tab === "quick"
                  ? "bg-[var(--surface)] text-[var(--link-and-focus)] shadow-[var(--shadow-subtle)]"
                  : "text-[var(--text-on-secondary)] hover:bg-[var(--surface)]/50"
              }`}
            >
              Demo accounts (local)
            </button>
          </div>
        )}

        {isDemoBackend && tab === "quick" ? (
          <div className="space-y-2.5 pt-1">
            <p className="text-xs text-[var(--text-secondary)]">
              Local development demo accounts (authenticated via backend DEMO_MODE):
            </p>
            {demoAccounts.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => handleQuickSelect(acc)}
                disabled={loading}
                className="w-full p-3 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--highlight-tint)] hover:border-[var(--border-input)] transition-colors text-left flex items-center justify-between cursor-pointer disabled:opacity-50"
              >
                <div>
                  <div className="text-sm font-semibold text-[var(--text)]">{acc.name}</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {acc.org} &bull;{" "}
                    <span className="font-medium text-[var(--link-and-focus)]">
                      {acc.roleLabel || ROLE_LABELS[acc.role] || acc.role}
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-[8px] text-xs font-semibold bg-[var(--secondary-soft)] text-[var(--text-on-secondary)] border border-[var(--border)]">
                  Sign in
                </span>
              </button>
            ))}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 pt-1" noValidate>
            {isRegisterMode && (
              <Input
                label="Full name"
                name="name"
                autoComplete="name"
                placeholder="e.g. Maria Gonzalez"
                value={name}
                maxLength={FIELD_LIMITS.signupNameMax}
                showCounter
                error={fieldErrors.name}
                disabled={loading}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                }}
                required
              />
            )}

            <Input
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@organization.org"
              value={email}
              maxLength={FIELD_LIMITS.signupEmailMax}
              error={fieldErrors.email}
              disabled={loading}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
              }}
              required
            />

            <div className="relative">
              <Input
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isRegisterMode ? "new-password" : "current-password"}
                placeholder={isRegisterMode ? "At least 8 characters" : "Enter your password"}
                value={password}
                maxLength={FIELD_LIMITS.signupPasswordMax}
                helperText={
                  isRegisterMode
                    ? `Use ${FIELD_LIMITS.signupPasswordMin} to ${FIELD_LIMITS.signupPasswordMax} characters.`
                    : undefined
                }
                error={fieldErrors.password}
                disabled={loading}
                className="pr-10"
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                disabled={loading}
                className="absolute right-2.5 top-[30px] p-1.5 rounded-[6px] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--highlight-tint)] transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {isRegisterMode && (
              <>
                <Select
                  label="Role"
                  name="role"
                  value={role}
                  disabled={loading}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="donor">Food donor (canteen, dining hall, or restaurant)</option>
                  <option value="volunteer">Volunteer courier (pickup and delivery)</option>
                  <option value="ngo">NGO or shelter hub (recipient facility)</option>
                </Select>

                <Input
                  label="Organization or kitchen name (optional)"
                  name="org"
                  autoComplete="organization"
                  placeholder="e.g. Green Valley Dining Hall"
                  value={org}
                  maxLength={FIELD_LIMITS.signupOrgMax}
                  showCounter
                  error={fieldErrors.org}
                  disabled={loading}
                  onChange={(e) => {
                    setOrg(e.target.value);
                    if (fieldErrors.org) setFieldErrors((p) => ({ ...p, org: undefined }));
                  }}
                />

                <Input
                  label="Contact phone for handoffs (optional)"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="e.g. +91 98765 43210"
                  value={phone}
                  maxLength={FIELD_LIMITS.signupPhoneMax}
                  showCounter
                  error={fieldErrors.phone}
                  disabled={loading}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }));
                  }}
                />
              </>
            )}

            <Button type="submit" variant="primary" loading={loading} className="w-full mt-2">
              {loading
                ? isRegisterMode
                  ? "Creating account..."
                  : "Signing in..."
                : isRegisterMode
                ? "Create account"
                : "Sign in"}
            </Button>

            <div className="text-center pt-1">
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setIsRegisterMode(!isRegisterMode);
                  setFormError("");
                  setStatusMessage("");
                  setFieldErrors({});
                }}
                className="text-xs font-semibold text-[var(--link-and-focus)] hover:underline cursor-pointer disabled:opacity-50"
              >
                {isRegisterMode ? "Already have an account? Sign in" : "Need an account? Register here"}
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
