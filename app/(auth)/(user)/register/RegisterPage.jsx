"use client";

import { useState } from "react";
import Link from "next/link";

import OtpInputBox from "@app/(auth)/_components/OtpInputBox";
import {
  AuthShell,
  AuthField,
  SubmitButton,
  Divider,
  SocialButtons,
  GuestLink,
} from "@app/(auth)/_components/AuthUI";
import { useUI } from "@context/UIContext";
import { generateOTP } from "@actions/auth/sendOTP";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_REGEX = /^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u;

const RegisterPage = () => {
  const { showAlert } = useUI();

  const [userData, setUserData] = useState({
    name: "",
    email: "",
    password: "",
    confirm_password: "",
  });
  const [error, setError] = useState({});
  const [startOtpVerification, setStartOtpVerification] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
    setError((prev) => ({ ...prev, [name]: "" }));
  };

  // returns an object with an error message per invalid field
  const validate = ({ name, email, password, confirm_password }) => {
    const e = {};

    if (!name) e.name = "Enter your name.";
    else if (name.length < 2) e.name = "Name must be at least 2 characters.";
    else if (name.length > 30) e.name = "Name can't be longer than 30 characters.";
    else if (!NAME_REGEX.test(name)) e.name = "Enter a valid name.";

    if (!email) e.email = "Enter your email.";
    else if (!EMAIL_REGEX.test(email)) e.email = "Enter a valid email address.";

    if (!password) e.password = "Create a password.";
    else if (password.length < 8) e.password = "Use at least 8 characters.";

    if (!confirm_password) e.confirm_password = "Confirm your password.";
    else if (password !== confirm_password) e.confirm_password = "Passwords don't match.";

    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const name = userData.name.trim();
    const email = userData.email.trim();

    const nextError = validate({ ...userData, name, email });
    if (Object.keys(nextError).length) {
      setError(nextError);
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await generateOTP({ email });

      if (result.success) {
        showAlert(result.msg, "success", "top-right");
        setUserData((prev) => ({ ...prev, name, email })); // keep the cleaned values
        setStartOtpVerification(true);
      } else {
        showAlert(result.msg, "danger", "top-right");
      }
    } catch (err) {
      console.error(err);
      showAlert("Something went wrong. Try again.", "danger", "top-right");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (startOtpVerification) {
    return (
      <OtpInputBox
        userData={userData}
        onBack={() => setStartOtpVerification(false)}
      />
    );
  }

  return (
    <AuthShell
      wide
      title="Create your account"
      subtitle="Join Blogotypo and start sharing your ideas."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <AuthField
            label="Name"
            name="name"
            value={userData.name}
            onChange={handleChange}
            error={error.name}
            placeholder="John Parker"
            autoComplete="name"
            enterKeyHint="next"
          />

          <AuthField
            label="Email"
            name="email"
            type="email"
            value={userData.email}
            onChange={handleChange}
            error={error.email}
            placeholder="john@gmail.com"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
          />

          <AuthField
            label="Password"
            name="password"
            type="password"
            value={userData.password}
            onChange={handleChange}
            error={error.password}
            hint="At least 8 characters."
            placeholder="Create a password"
            autoComplete="new-password"
            enterKeyHint="next"
          />

          <AuthField
            label="Confirm password"
            name="confirm_password"
            type="password"
            value={userData.confirm_password}
            onChange={handleChange}
            error={error.confirm_password}
            placeholder="Repeat your password"
            autoComplete="new-password"
            enterKeyHint="go"
          />
        </div>

        <SubmitButton loading={isSubmitting} loadingText="Sending code...">
          Create account
        </SubmitButton>

        <p className="text-center text-xs sm:text-sm text-gray-300">
          By creating an account, you agree to Blogotypo&apos;s{" "}
          <Link
            href="/docs/term-and-conditions"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-white underline"
          >
            Terms &amp; Conditions
          </Link>
          .
        </p>
      </form>

      <Divider>or sign up with</Divider>

      <SocialButtons />

      <p className="mt-6 text-center text-sm text-gray-300">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-white no-underline hover:underline"
        >
          Log in
        </Link>
      </p>

      <GuestLink />
    </AuthShell>
  );
};

export default RegisterPage;