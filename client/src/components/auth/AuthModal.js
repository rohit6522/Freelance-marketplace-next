"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Modal from "@/components/ui/Modal";
import Icon from "@/components/ui/Icon";
import { FormAlert } from "./FormParts";
import { GithubIcon, GoogleIcon } from "./SocialIcons";
import { useAuth } from "@/hooks/useAuth";
import { signInWithOAuthProvider } from "@/lib/firebase";
import { cn } from "@/lib/utils";

export default function AuthModal({ open, initialMode = "login", title, onClose, onSuccess }) {
  const { login, register, loginWithFirebase } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState("client");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [oauthPending, setOauthPending] = useState(null); // { idToken, profile }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const resetAndClose = () => {
    setOauthPending(null);
    setError("");
    onClose();
  };

  const finishSuccess = (user) => {
    toast.success(`Welcome${user?.name ? `, ${user.name.split(" ")[0]}` : ""}!`);
    const cb = onSuccess;
    resetAndClose();
    cb?.(user);
  };

  const handleLocalSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      let user;
      if (mode === "login") {
        user = await login({ email: email.trim(), password, rememberMe: true });
      } else {
        if (!acceptTerms) throw new Error("Please accept the Terms of Service and Escrow Agreement.");
        user = await register({ name: name.trim(), email: email.trim(), password, role, acceptTerms: true });
      }
      finishSuccess(user);
    } catch (err) {
      setError(err.message || "Authentication failed");
    } finally {
      setBusy(false);
    }
  };

  const handleOAuth = async (provider) => {
    setError("");
    setBusy(true);
    try {
      const { idToken } = await signInWithOAuthProvider(provider);
      const res = await loginWithFirebase({ idToken, role: mode === "register" ? role : undefined });
      if (res.needsRole) {
        setOauthPending({ idToken, profile: res.profile });
      } else {
        finishSuccess(res.user);
      }
    } catch (err) {
      setError(err.message || "OAuth sign-in failed");
    } finally {
      setBusy(false);
    }
  };

  const completeOAuthRole = async (selectedRole) => {
    if (!oauthPending) return;
    setError("");
    setBusy(true);
    try {
      const res = await loginWithFirebase({ idToken: oauthPending.idToken, role: selectedRole });
      if (!res.needsRole) finishSuccess(res.user);
    } catch (err) {
      setError(err.message || "Could not complete registration");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={resetAndClose} labelledBy="auth-modal-title" className="max-w-2xl overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Left Brand Panel */}
        <div className="md:col-span-5 bg-surface-container-low p-space-lg border-b md:border-b-0 md:border-r border-outline-variant flex flex-col justify-between gap-space-md">
          <div>
            <span className="font-code-sm text-code-sm uppercase text-primary font-bold block mb-space-xs">
              GIGCRAFT // ESCROW ACCESS
            </span>
            <h2 id="auth-modal-title" className="font-headline-md text-headline-md text-on-surface font-bold uppercase">
              {title || (mode === "login" ? "Sign in to continue" : "Create free account")}
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-xs">
              Authenticate in place without losing your selected service, package, or conversation context.
            </p>
          </div>
          <ul className="space-y-space-xs font-body-sm text-body-sm text-on-surface">
            <li className="flex items-center gap-2">
              <Icon name="verified_user" className="text-primary text-base" />
              Milestone-backed escrow protection
            </li>
            <li className="flex items-center gap-2">
              <Icon name="chat" className="text-primary text-base" />
              Direct real-time seller messaging
            </li>
            <li className="flex items-center gap-2">
              <Icon name="receipt_long" className="text-primary text-base" />
              Instant checkout &amp; PDF invoices
            </li>
          </ul>
        </div>

        {/* Right Interactive Panel */}
        <div className="md:col-span-7 p-space-lg space-y-space-md">
          <div className="flex items-center justify-between border-b border-outline-variant pb-space-sm">
            <div className="flex gap-space-xs" role="tablist" aria-label="Authentication mode">
              {[
                { key: "login", label: "Sign In" },
                { key: "register", label: "Join" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={mode === tab.key}
                  onClick={() => {
                    setMode(tab.key);
                    setOauthPending(null);
                    setError("");
                  }}
                  className={cn(
                    "px-space-md py-1.5 font-label-sm text-label-sm uppercase font-bold transition-colors",
                    mode === tab.key
                      ? "bg-on-surface text-surface-container-lowest"
                      : "bg-surface-container-low text-on-surface-variant hover:text-on-surface"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Close authentication modal"
              className="p-1 text-on-surface-variant hover:text-on-surface"
            >
              <Icon name="close" className="text-body-lg" />
            </button>
          </div>

          {oauthPending ? (
            <div className="space-y-space-md">
              <div>
                <span className="font-code-sm text-code-sm uppercase text-primary font-bold">FINAL STEP // ROLE</span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface uppercase mt-1">
                  Welcome, {oauthPending.profile?.name}
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Choose how you want to use GigCraft with {oauthPending.profile?.email}.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => completeOAuthRole("client")}
                  className="p-space-md border-2 border-on-surface bg-surface-container-low hover:bg-surface-container text-left space-y-1 disabled:opacity-60"
                >
                  <Icon name="business_center" className="text-primary text-xl" />
                  <span className="font-label-md text-label-md uppercase font-bold block text-on-surface">
                    Client (Hire Talent)
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant block">
                    Order services &amp; manage milestones
                  </span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => completeOAuthRole("freelancer")}
                  className="p-space-md border-2 border-on-surface bg-surface-container-low hover:bg-surface-container text-left space-y-1 disabled:opacity-60"
                >
                  <Icon name="terminal" className="text-primary text-xl" />
                  <span className="font-label-md text-label-md uppercase font-bold block text-on-surface">
                    Freelancer (Sell)
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant block">
                    Publish gigs &amp; earn payouts
                  </span>
                </button>
              </div>
              {error && <FormAlert variant="error"><p>{error}</p></FormAlert>}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-space-xs">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleOAuth("google")}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 border border-on-surface bg-surface-container-lowest hover:bg-surface-container-low font-label-sm text-label-sm font-bold disabled:opacity-60"
                >
                  <GoogleIcon />
                  <span>Google</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleOAuth("github")}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 border border-on-surface bg-surface-container-lowest hover:bg-surface-container-low font-label-sm text-label-sm font-bold disabled:opacity-60"
                >
                  <GithubIcon className="w-4 h-4 fill-current" />
                  <span>GitHub</span>
                </button>
              </div>

              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-outline-variant" />
                <span className="absolute px-2 bg-surface-container-lowest font-code-sm text-[11px] text-on-surface-variant uppercase">
                  or with email
                </span>
              </div>

              <form onSubmit={handleLocalSubmit} className="space-y-space-sm">
                {mode === "register" && (
                  <>
                    <div className="grid grid-cols-2 gap-space-xs">
                      {[
                        { value: "client", label: "Hire (Client)" },
                        { value: "freelancer", label: "Sell (Freelancer)" },
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={role === opt.value}
                          onClick={() => setRole(opt.value)}
                          className={cn(
                            "py-1.5 px-2 font-label-sm text-label-sm uppercase border transition-colors",
                            role === opt.value
                              ? "border-primary bg-surface-container-low text-primary font-bold"
                              : "border-outline-variant text-on-surface-variant"
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    <div>
                      <label htmlFor="auth-modal-name" className="block font-label-sm text-label-sm uppercase mb-1">
                        Full Name
                      </label>
                      <input
                        id="auth-modal-name"
                        type="text"
                        required
                        minLength={2}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Morgan"
                        className="w-full bg-surface-container-lowest border border-outline-variant px-3 py-2 font-body-sm text-body-sm focus:border-on-surface focus:outline-none"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label htmlFor="auth-modal-email" className="block font-label-sm text-label-sm uppercase mb-1">
                    Email Address
                  </label>
                  <input
                    id="auth-modal-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="client@gigcraft.test"
                    className="w-full bg-surface-container-lowest border border-outline-variant px-3 py-2 font-body-sm text-body-sm focus:border-on-surface focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="auth-modal-password" className="block font-label-sm text-label-sm uppercase mb-1">
                    Password
                  </label>
                  <input
                    id="auth-modal-password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-surface-container-lowest border border-outline-variant px-3 py-2 font-body-sm text-body-sm focus:border-on-surface focus:outline-none"
                  />
                </div>

                {mode === "register" && (
                  <label className="flex items-start gap-2 text-body-sm font-body-sm text-on-surface-variant cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      className="mt-1 accent-primary"
                    />
                    <span>
                      I accept the{" "}
                      <Link href="/info/terms-of-service" target="_blank" className="underline text-on-surface">
                        Terms
                      </Link>{" "}
                      and{" "}
                      <Link href="/info/escrow-agreement" target="_blank" className="underline text-on-surface">
                        Escrow Agreement
                      </Link>
                      .
                    </span>
                  </label>
                )}

                {error && <FormAlert variant="error"><p>{error}</p></FormAlert>}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full bg-primary text-on-primary font-label-md text-label-md uppercase font-bold py-2.5 border border-primary hover:bg-primary-container transition-colors disabled:opacity-60"
                >
                  {busy ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}
