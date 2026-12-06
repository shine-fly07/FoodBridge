import React, { useState, useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { Modal } from "./ui/Modal";
import { Button } from "./ui/Button";
import { Input, Select } from "./ui/FormField";
import { useAuth } from "../context/AuthContext";
import { useToast } from "./ui/Toast";

export function AuthModal({ isOpen, onClose, options = {} }) {
  const { login, signup } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState("quick"); // "quick" | "account"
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
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormError("");
      if (options.role) {
        setRole(options.role);
      }
      if (options.tab) {
        setTab(options.tab);
      }
    }
  }, [isOpen, options]);

  async function handleQuickSelect(acc) {
    try {
      setLoading(true);
      setFormError("");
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

    try {
      setLoading(true);

      if (isRegisterMode) {
        if (!name.trim()) {
          setFormError("Enter your full name to register your account.");
          return;
        }
        if (!email.trim() || !email.includes("@")) {
          setFormError("Enter a valid email address (for example, name@organization.org).");
          return;
        }
        if (!password || password.length < 8) {
          setFormError("Choose a password of at least 8 characters.");
          return;
        }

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
        if (!email.trim() || !password) {
          setFormError("Enter both your email address and password to continue.");
          return;
        }

        const loggedInUser = await login({
          email: email.trim(),
          password,
        });

        toast.success(`Signed in as ${loggedInUser.name}.`);
        if (options.onLoginSuccess) {
          try {
            await options.onLoginSuccess(loggedInUser);
          } catch (_e) {}
        }
      }
    } catch (err) {
      const msg = err.message || "Sign-in failed. Check your email and password and try again.";
      setFormError(msg);
      toast.error(msg);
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
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}

            <Input
              label="Email address"
              type="email"
              placeholder="you@organization.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder={isRegisterMode ? "At least 8 characters" : "Enter your password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
                  onChange={(e) => setOrg(e.target.value)}
                />

                <Input
                  label="Contact phone for handoffs (optional)"
                  placeholder="e.g. +91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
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
