import { createMetadata } from "@lib/metadataClient";
import Link from "next/link";

export const metadata = createMetadata({
  title: "Privacy Policy - Blogotypo",
  description:
    "Learn how Blogotypo collects, uses, protects, and manages your personal information, data privacy, and account security.",
  slug: "/docs/privacy-policy",
});

const PrivacyPolicy = () => {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-xl md:text-3xl font-bold text-center mb-6 montserrat_alternates_font">Privacy Policy</h1>

      <div className="space-y-6 text-sm md:text-base text-gray-800">
        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">1. Introduction</h2>
          <p>
            At <strong>Blogotypo</strong>, we value your privacy and are committed to protecting the personal data you share with us. This Privacy Policy explains how we collect, use, store, and protect your data when you use our services.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">2. Information We Collect</h2>
          <p>
            When you use our services, we collect the following types of information:
          </p>
          <ul className="list-disc ml-6">
            <li><strong>Name:</strong> The name you provide during registration.</li>
            <li><strong>Email Address:</strong> The email you use to sign up or communicate with us.</li>
            <li><strong>Profile Information:</strong> Information you provide to complete your user profile.</li>
            <li><strong>Account Creation Date:</strong> The date when your account was created.</li>
            <li><strong>Authentication Provider:</strong> The provider you use to authenticate your account (Google, GitHub, or Credentials).</li>
            <li><strong>Moderation Information:</strong> If your blogs or account are banned, we store the ban status, the date, and the reason.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">3. How We Use Your Data</h2>
          <p>
            The data we collect is used for the following purposes:
          </p>
          <ul className="list-disc ml-6">
            <li>To provide and maintain our services.</li>
            <li>To communicate with you about your account, blog posts, or any service updates, including email notices when your account is banned or restored.</li>
            <li>To improve our platform and ensure a better user experience.</li>
            <li>To keep your account secure and to prevent unauthorized access.</li>
            <li>To detect and prevent spam, fraud, and illegal activity, and to enforce our Terms and Conditions.</li>
            <li>To provide analytics and development insights for improving our services.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">4. Spam, Illegal Activity, and Account Bans</h2>
          <p>
            To keep Blogotypo safe, we review content that is published on the platform. Spam and illegal activity are not allowed, as described in our <strong><Link href="/docs/term-and-conditions" className="text-blue-600">Terms and Conditions</Link></strong>.
          </p>
          <p className="mt-2">
            If <strong>3 of your blogs</strong> are banned for breaking our terms, your account is automatically banned and all of your blogs are banned too. We may also ban an account right away for serious violations. When this happens, we keep the related information (your account details, the banned content, and the ban reason) so we can enforce our terms and prevent repeat abuse.
          </p>
          <p className="mt-2">
            Where the law requires it, we may share relevant information with the authorities.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">5. Data Security</h2>
          <p>
            We take your data security seriously. Your password is encrypted and stored securely, meaning developers do not have access to your account credentials. However, please be aware that no method of online transmission or electronic storage is 100% secure.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">6. Data Retention</h2>
          <p>
            We retain your data for as long as necessary to fulfill the purposes outlined in this Privacy Policy. Your data may be retained for development, analysis, and improvement of the platform. Ban records may be kept even after you ask us to delete your account, so that banned users cannot easily come back.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">7. Your Rights</h2>
          <p>
            You have the right to request access to or deletion of your data. If you wish to request the deletion of your account and all associated data, you can do so by contacting us through the <strong><Link href="/contact" className="text-blue-600">Contact Us</Link></strong> page.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">8. Sharing Your Data</h2>
          <p>
            We do not share your personal data with third parties unless it is necessary to fulfill the purposes of our service or required by law. We may share aggregated, non-personally identifiable data for analytical or development purposes.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">9. Changes to This Privacy Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. Any changes will be posted on this page, and we encourage you to review it periodically to stay informed about how we are protecting your data.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">10. Contact Us</h2>
          <p>
            If you have any questions about this Privacy Policy or our data practices, please contact us through the <strong><Link href="/contact" className="text-blue-600">Contact Us</Link></strong> page.
          </p>
        </section>
      </div>
    </div>
  );
};

export default PrivacyPolicy;