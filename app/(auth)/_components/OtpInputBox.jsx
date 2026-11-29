"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { useUI } from "@context/UIContext";
import { registerUser } from "@actions/auth/register";
import { generateOTP } from "@actions/auth/sendOTP";
import { AuthShell, SubmitButton, GuestLink } from "@app/(auth)/_components/AuthUI";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;
const EMPTY_OTP = Array(OTP_LENGTH).fill("");

const OtpInputBox = ({ userData, onBack }) => {
  const router = useRouter();
  const { showAlert } = useUI();

  const [digits, setDigits] = useState(EMPTY_OTP);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_SECONDS); // a code was just sent
  const inputsRef = useRef([]);

  const maskedEmail = useMemo(() => {
    const [name = "", domain = ""] = (userData?.email || "").split("@");
    return name.length <= 2 ? `****@${domain}` : `${name.slice(0, 2)}****@${domain}`;
  }, [userData?.email]);

  const focusAt = (i) =>
    inputsRef.current[Math.max(0, Math.min(OTP_LENGTH - 1, i))]?.focus();

  useEffect(() => {
    focusAt(0);
  }, []);

  // resend countdown
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // write digits starting at box `start` (used for typing, paste and SMS autofill)
  const fillFrom = (start, text) => {
    const chars = text.replace(/\D/g, "").slice(0, OTP_LENGTH - start).split("");
    if (!chars.length) return;

    setDigits((prev) => {
      const next = [...prev];
      chars.forEach((c, k) => {
        next[start + k] = c;
      });
      return next;
    });
    focusAt(start + chars.length);
  };

  const handleChange = (i, e) => {
    const value = e.target.value.replace(/\D/g, "");

    if (!value) {
      setDigits((prev) => {
        const next = [...prev];
        next[i] = "";
        return next;
      });
      return;
    }

    fillFrom(i, value);
  };

  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      e.preventDefault();
      setDigits((prev) => {
        const next = [...prev];
        next[i - 1] = "";
        return next;
      });
      focusAt(i - 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusAt(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusAt(i + 1);
    }
  };

  const handlePaste = (i, e) => {
    e.preventDefault();
    fillFrom(i, e.clipboardData.getData("text"));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const otp = digits.join("");

    if (otp.length < OTP_LENGTH) {
      showAlert(`Enter the ${OTP_LENGTH}-digit code.`, "danger", "top-right");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await registerUser({
        name: userData?.name,
        email: userData?.email,
        password: userData?.password,
        otp,
      });

      if (result.success) {
        showAlert(result.msg || "Account created!", "success", "top-right");
        router.push("/login");
        return; // stay in "submitting" while the page changes
      }

      showAlert(result.msg || "Couldn't verify the code.", "danger", "top-right");
      setDigits(EMPTY_OTP);
      focusAt(0);
    } catch (err) {
      console.error(err);
      showAlert("Something went wrong. Try again.", "danger", "top-right");
    }

    setIsSubmitting(false);
  };

  const handleResend = async () => {
    if (cooldown > 0 || isResending) return;
    setIsResending(true);

    try {
      const result = await generateOTP({ email: userData?.email });
      showAlert(result.msg, result.success ? "success" : "danger", "top-right");

      if (result.success) {
        setCooldown(RESEND_SECONDS);
        setDigits(EMPTY_OTP);
        focusAt(0);
      }
    } catch (err) {
      console.error(err);
      showAlert("Couldn't send a new code. Try again.", "danger", "top-right");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthShell
      title="Check your email"
      subtitle={
        <>
          We sent a {OTP_LENGTH}-digit code to{" "}
          <span className="font-medium text-white">{maskedEmail}</span>.
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div
          role="group"
          aria-label={`${OTP_LENGTH}-digit verification code`}
          className="grid grid-cols-6 gap-2 sm:gap-3"
        >
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => (inputsRef.current[i] = el)}
              value={digit}
              onChange={(e) => handleChange(i, e)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={(e) => handlePaste(i, e)}
              onFocus={(e) => e.target.select()} // typing replaces the digit
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete={i === 0 ? "one-time-code" : "off"} // SMS/email autofill
              aria-label={`Digit ${i + 1}`}
              className={`h-14 w-full min-w-0 rounded-xl border bg-white/10 text-center text-xl font-semibold text-white outline-none transition focus-visible:border-white focus-visible:ring-2 focus-visible:ring-white/40 sm:h-16 sm:text-2xl ${digit ? "border-white/50" : "border-white/20"
                }`}
            />
          ))}
        </div>

        <SubmitButton loading={isSubmitting} loadingText="Verifying...">
          Verify and create account
        </SubmitButton>
      </form>

      <div className="mt-6 flex flex-col items-center gap-3 text-sm text-gray-300">
        <p>
          Didn&apos;t get the code?{" "}
          {cooldown > 0 ? (
            <span className="text-gray-400">Resend in {cooldown}s</span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending}
              className="font-semibold text-white underline disabled:opacity-60"
            >
              {isResending ? "Sending..." : "Resend code"}
            </button>
          )}
        </p>

        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="text-gray-300 underline hover:text-white"
          >
            Use a different email
          </button>
        )}
      </div>

      <GuestLink />
    </AuthShell>
  );
};

export default OtpInputBox;