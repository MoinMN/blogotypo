"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

import { useUI } from "@context/UIContext";
import {
  AuthShell,
  AuthField,
  SubmitButton,
  Divider,
  SocialButtons,
  GuestLink,
} from "@app/(auth)/_components/AuthUI";

// Only allow redirects inside the site (blocks ?callback=https://evil.com)
const getSafeCallback = (value) =>
  value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LoginPage = () => {
  const { showAlert } = useUI();
  const router = useRouter();
  const searchParams = useSearchParams();

  const callbackUrl = getSafeCallback(searchParams.get("callback"));

  const [userData, setUserData] = useState({ email: "", password: "" });
  const [error, setError] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
    setError((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const email = userData.email.trim();
    const { password } = userData;

    // validate everything at once
    const nextError = {};
    if (!email) nextError.email = "Enter your email.";
    else if (!EMAIL_REGEX.test(email)) nextError.email = "Enter a valid email address.";
    if (!password) nextError.password = "Enter your password.";

    if (Object.keys(nextError).length) {
      setError(nextError);
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
        role: "user",
      });

      if (result?.ok) {
        router.push(callbackUrl); // stay in "submitting" while the page changes
        return;
      }

      let msg;
      const err = result?.error || "";

      if (err === "data and hash arguments required") {
        msg = "This email uses Google or GitHub. Sign in with that instead.";
      } else if (err === "CredentialsSignin") {
        msg = "Incorrect email or password.";
      } else if (err.toLowerCase().includes("banned")) {
        msg = "Your account has been permanently banned.";
      }

      showAlert(msg || err || "Login failed. Try again.", "danger", "top-right");
      setIsSubmitting(false);
    } catch (err) {
      console.error("Login Error:", err);
      showAlert("Something went wrong while logging in.", "danger", "top-right");
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (searchParams.get("error") === "PermanentlyBanned") {
      showAlert("Your account has been permanently banned.", "danger", "top-right");
    }
  }, [searchParams]);

  return (
    <AuthShell title="Welcome back" subtitle="Log in to manage your blogs.">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
          placeholder="Your password"
          autoComplete="current-password"
          enterKeyHint="go"
        />

        <SubmitButton loading={isSubmitting} loadingText="Logging in...">
          Log in
        </SubmitButton>
      </form>

      <Divider>or continue with</Divider>

      <SocialButtons callbackUrl={callbackUrl} />

      <p className="mt-6 text-center text-sm text-gray-300">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-white no-underline hover:underline"
        >
          Create one
        </Link>
      </p>

      <GuestLink />
    </AuthShell>
  );
};

export default LoginPage;