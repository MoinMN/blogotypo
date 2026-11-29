"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";

// Tiny CSS spinner (replaces react-bootstrap's Spinner)
export const Spinner = ({ className = "" }) => (
  <span
    aria-hidden="true"
    className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
  />
);

// Page layout shared by login, register and OTP.
// - dvh + safe-area padding so it fits mobile browsers / notches
// - no backdrop-blur: it is heavy on low-end phones
export const AuthShell = ({ title, subtitle, wide = false, children }) => (
  <main
    className="min-h-screen min-h-[100dvh] w-full bg-gradient-to-br from-theme_3 via-theme_4 to-theme_5 flex items-center justify-center px-4 py-8"
    style={{
      paddingTop: "max(2rem, env(safe-area-inset-top))",
      paddingBottom: "max(2rem, env(safe-area-inset-bottom))",
    }}
  >
    <div
      className={`w-full ${wide ? "max-w-2xl" : "max-w-md"} rounded-3xl border border-white/15 bg-black/25 shadow-2xl p-5 sm:p-8`}
    >
      <header className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-sm sm:text-base text-gray-300 leading-relaxed">
            {subtitle}
          </p>
        )}
      </header>

      {children}
    </div>
  </main>
);

const EyeIcon = ({ off }) => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" />}
  </svg>
);

// Labeled input with error / hint text and a show-password toggle.
// text-base (16px) stops iOS Safari from zooming in on focus.
export const AuthField = ({ label, name, type = "text", error, hint, ...props }) => {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium text-gray-200">
        {label}
      </label>

      <div className="relative">
        <input
          id={name}
          name={name}
          type={isPassword && show ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`w-full min-h-12 rounded-xl bg-white/10 px-4 py-3 text-base text-white placeholder-gray-400 outline-none border transition focus-visible:ring-2 ${error
            ? "border-red-400 focus-visible:ring-red-400/40"
            : "border-white/20 focus-visible:border-white/60 focus-visible:ring-white/30"
            } ${isPassword ? "pr-12" : ""}`}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-gray-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            <EyeIcon off={show} />
          </button>
        )}
      </div>

      {error ? (
        <p id={`${name}-error`} role="alert" className="text-sm text-red-300">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-gray-400">{hint}</p>
      )}
    </div>
  );
};

export const SubmitButton = ({ loading, loadingText, children, className = "" }) => (
  <button
    type="submit"
    disabled={loading}
    className={`flex w-full min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-base font-semibold text-gray-900 transition hover:bg-gray-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${className}`}
  >
    {loading ? (
      <>
        <Spinner />
        {loadingText}
      </>
    ) : (
      children
    )}
  </button>
);

export const Divider = ({ children }) => (
  <div className="my-6 flex items-center gap-3">
    <div className="h-px flex-1 bg-white/15" />
    <span className="text-sm text-gray-300">{children}</span>
    <div className="h-px flex-1 bg-white/15" />
  </div>
);

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
  </svg>
);

const GithubIcon = () => (
  <svg viewBox="0 0 16 16" width="20" height="20" fill="currentColor" aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
  </svg>
);

// Google / GitHub buttons. Inline icons: no external image requests.
export const SocialButtons = ({ callbackUrl = "/dashboard" }) => {
  const [loading, setLoading] = useState("");

  const handleClick = async (provider) => {
    if (loading) return;
    setLoading(provider);
    try {
      await signIn(provider, { callbackUrl });
    } catch {
      setLoading("");
    }
  };

  const base =
    "flex min-h-12 items-center justify-center gap-2.5 rounded-xl bg-white px-3 py-3 text-base font-medium text-gray-900 transition hover:bg-gray-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60";

  return (
    <div className="grid grid-cols-2 gap-3">
      <button type="button" onClick={() => handleClick("google")} disabled={Boolean(loading)} className={base}>
        {loading === "google" ? <Spinner /> : <GoogleIcon />}
        Google
      </button>

      <button type="button" onClick={() => handleClick("github")} disabled={Boolean(loading)} className={base}>
        {loading === "github" ? <Spinner /> : <GithubIcon />}
        GitHub
      </button>
    </div>
  );
};

export const GuestLink = () => (
  <div className="mt-5 text-center">
    <Link
      href="/dashboard"
      className="text-sm text-gray-300 no-underline hover:text-white hover:underline"
    >
      Continue as guest
    </Link>
  </div>
);