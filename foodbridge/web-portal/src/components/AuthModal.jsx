import React, { useState, useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { Modal } from "./ui/Modal";
import { Button } from "./ui/Button";
import { Input, Select } from "./ui/FormField";
import { useAuth } from "../context/AuthContext";
import { useToast } from "./ui/Toast";
import { extractFieldErrors } from "../services/adapters";
import { FIELD_LIMITS } from "../../../shared/fieldLimits";

export function AuthModal({ isOpen, onClose, options = {} }) {
  const { login, signup } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState("quick");
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  const demoAccounts = [
    {
      name: "Campus Canteen Manager",
      role: "donor",
      org: "Green Valley Dining Hall",
      email: "donor@foodbridge.org",
      id: 1,
    },
    {
      name: "Courier Alex",
      role: "volunteer",
      roleLabel: "Delivery partner",
      org: "Swift Rescue Network",
      email: "volunteer@foodbridge.org",
      id: 2,
    },
    {
      name: "Hope Shelter Staff",
      role: "ngo",
      org: "Hope Community Shelter",
      email: "ngo@foodbridge.org",
      id: 3,
    },
  ];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("donor");
  const [org, setOrg] = useState("");
  const [phone, setPhone] = useState("");
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormError("");
      setFieldErrors({});
      if (options.role) setRole(options.role);
      if (options.tab) setTab(options.tab);
    }
  }, [isOpen, options]);

  async function handleQuickSelect(acc) {
    try {
      setLoading(true);
      setFormError("");
      setFieldErrors({});
      await login({ demoRole: acc.role });
      toast.success(`Signed in as ${acc.name} (${acc.role}).`);
      if (options.onLoginSuccess) {
        try {
          await options.onLoginSuccess(acc);
        } catch (_e) {}
      }
    } catch (err) {
      const msg = err.message || "Could not sign in with that profile. Try signing in with email instead.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    const nextFields = {};

    if (isRegisterMode) {
      if (!name.trim() || name.trim().length < FIELD_LIMITS.signupNameMin) {
        nextFields.name = `Enter a name of at least ${FIELD_LIMITS.signupNameMin} characters.`;
      } else if (name.trim().length > FIELD_LIMITS.signupNameMax) {
        nextFields.name = `Keep your name under ${FIELD_LIMITS.signupNameMax} characters.`;
      }
      if (!email.trim() || !email.includes("@")) {
        nextFields.email = "Enter a valid email address (for example, name@organization.org).";
      } else if (email.trim().length > FIELD_LIMITS.signupEmailMax) {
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
      if (!email.trim()) nextFields.email = "Enter your email address.";
      if (!password) nextFields.password = "Enter your password.";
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
          email: email.trim(),
          password,
          role,
          org: org.trim() || undefined,
          phone: phone.trim() || undefined,
        });
        toast.success(`Account created. Welcome, ${registeredUser.name}.`);
        if (options.onLoginSuccess) {
          try {
            await options.onLoginSuccess(registeredUser);
          } catch (_e) {}
        }
      } else {
        const loggedInUser = await login({ email: email.trim(), password });
        toast.success(`Signed in as ${loggedInUser.name}.`);
        if (options.onLoginSuccess) {
          try {
            await options.onLoginSuccess(loggedInUser);
          } catch (_e) {}
        }
      }
    } catch (err) {
      const apiFields = extractFieldErrors(err);
      if (Object.keys(apiFields).length > 0) {
        setFieldErrors(apiFields);
      } else {
        const msg = err.message || "Sign-in failed. Check your email and password and try again.";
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
    <Modal isOpen={isOpen} onClose={onClose} title="Sign in to FoodBridge" maxWidth="max-w-md">
      <div className="space-y-4">
        {options.message && (
          <div className="p-3 bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] rounded-[8px] flex items-start gap-2 text-xs text-[var(--status-warning-text)]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{options.message}</span>
          </div>
        )}

        {formError && (
          <div role="alert" className="p-3 bg-[var(--status-error-bg)] border border-[var(--status-error-border)] rounded-[8px] flex items-start gap-2 text-xs text-[var(--status-error-text)]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-1.5 p-1 bg-[var(--secondary-soft)] rounded-[8px] border border-[var(--border)]">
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
            Demo profiles
          </button>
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
        </div>

        {tab === "quick" ? (
          <div className="space-y-2.5 pt-1">
            <p className="text-xs text-[var(--text-secondary)]">
              Select a demonstration role to test donor posting, volunteer pickups, and shelter confirmation:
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
                    {acc.org} &bull; <span className="capitalize font-medium text-[var(--link-and-focus)]">{acc.roleLabel || acc.role}</span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-[8px] text-xs font-semibold bg-[var(--secondary-soft)] text-[var(--text-on-secondary)] border border-[var(--border)]">
                  Select
                </span>
              </button>
            ))}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 pt-1" noValidate>
            {isRegisterMode && (
              <Input
                label="Full name"
                placeholder="e.g. Maria Gonzalez"
                value={name}
                maxLength={FIELD_LIMITS.signupNameMax}
                showCounter
                error={fieldErrors.name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                }}
                required
              />
            )}

            <Input
              label="Email address"
              type="email"
              placeholder="you@organization.org"
              value={email}
              maxLength={FIELD_LIMITS.signupEmailMax}
              error={fieldErrors.email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
              }}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder={isRegisterMode ? "At least 8 characters" : "Enter your password"}
              value={password}
              maxLength={FIELD_LIMITS.signupPasswordMax}
              helperText={isRegisterMode ? `Use ${FIELD_LIMITS.signupPasswordMin} to ${FIELD_LIMITS.signupPasswordMax} characters.` : undefined}
              error={fieldErrors.password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
              }}
              required
            />

            {isRegisterMode && (
              <>
                <Select label="Role" value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="donor">Food donor (canteen, dining hall, or restaurant)</option>
                  <option value="volunteer">Volunteer courier (pickup and delivery)</option>
                  <option value="ngo">NGO or shelter hub (recipient facility)</option>
                </Select>

                <Input
                  label="Organization or kitchen name"
                  placeholder="e.g. Green Valley Dining Hall"
                  value={org}
                  maxLength={FIELD_LIMITS.signupOrgMax}
                  showCounter
                  error={fieldErrors.org}
                  onChange={(e) => {
                    setOrg(e.target.value);
                    if (fieldErrors.org) setFieldErrors((p) => ({ ...p, org: undefined }));
                  }}
                />

                <Input
                  label="Contact phone for handoffs (optional)"
                  placeholder="e.g. +91 98765 43210"
                  value={phone}
                  maxLength={FIELD_LIMITS.signupPhoneMax}
                  showCounter
                  error={fieldErrors.phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }));
                  }}
                />
              </>
            )}

            <Button type="submit" variant="primary" loading={loading} className="w-full mt-2">
              {isRegisterMode ? "Create account" : "Sign in"}
            </Button>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode(!isRegisterMode);
                  setFormError("");
                  setFieldErrors({});
                }}
                className="text-xs font-semibold text-[var(--link-and-focus)] hover:underline cursor-pointer"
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
