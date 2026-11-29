import { createMetadata } from "@lib/metadataClient";
import Link from "next/link";

export const metadata = createMetadata({
  title: "Terms and Conditions - Blogotypo",
  description:
    "Read the Blogotypo terms and conditions covering platform usage, acceptable use, content moderation, user responsibilities, and legal agreements.",
  slug: "/docs/term-and-conditions",
});

const TermsAndConditions = () => {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-xl md:text-3xl font-bold text-center montserrat_alternates_font mb-6">Terms and Conditions</h1>

      <div className="space-y-6 text-sm md:text-base text-gray-800">
        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">1. Introduction</h2>
          <p>
            Welcome to <strong>Blogotypo</strong>, a blogging platform where users can create, publish, and manage blogs.
            By accessing or using the services provided by Blogotypo, you agree to comply with these terms and conditions.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">2. Acceptable Use</h2>
          <p>
            You are responsible for everything you publish on Blogotypo. When using our platform, you agree <strong>not</strong> to:
          </p>
          <ul className="list-disc ml-6">
            <li><strong>Spam:</strong> Publish repetitive, irrelevant, or mass-produced content, or use the platform mainly to advertise or promote products, services, links, or contact details (for example WhatsApp or Telegram links) in a misleading or unsolicited way.</li>
            <li><strong>Break the law:</strong> Use Blogotypo for any illegal activity, or publish content that promotes, sells, or helps with illegal goods, services, or actions.</li>
            <li><strong>Scam or deceive:</strong> Post fraudulent, misleading, or phishing content, or impersonate any person, company, or organization.</li>
            <li><strong>Harm others:</strong> Publish content that harasses, threatens, abuses, or promotes hatred or violence against any person or group.</li>
            <li><strong>Infringe rights:</strong> Publish content that you do not have the right to share, including copyrighted material posted without permission.</li>
            <li><strong>Attack the platform:</strong> Upload malware, attempt to hack or disrupt our services, or use bots or automated tools to create accounts or post content in bulk.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">3. Content Moderation and Account Bans</h2>
          <p>
            We may review, remove, or ban any blog that breaks these terms, at our discretion and without prior notice. A banned blog is hidden from other users, and you can no longer view or edit it. You can still delete it from your dashboard.
          </p>
          <p className="mt-2">
            <strong>Three-strike rule:</strong> if <strong>3 of your blogs</strong> are banned for breaking these terms, your account will be <strong>automatically banned</strong>, and <strong>all of your blogs</strong> will be banned along with it.
          </p>
          <p className="mt-2">
            We may also ban an account immediately, without waiting for three blogs, for serious violations such as illegal activity, fraud, or harassment. When an account is banned, you can no longer log in, and you will be notified by email.
          </p>
          <p className="mt-2">
            If you believe a ban was a mistake, you can reach out to us through the <strong><Link href="/contact" className="text-blue-600">Contact Us</Link></strong> page. We may review the request, but we are not required to reverse a ban.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">4. Data We Collect</h2>
          <p>
            We collect the following data when you use our services:
          </p>
          <ul className="list-disc ml-6">
            <li>Name</li>
            <li>Email Address</li>
            <li>Profile Information</li>
            <li>Account Creation Date</li>
            <li>Authentication Provider (Google, GitHub, or Credentials)</li>
            <li>Moderation information, such as ban status, date, and reason</li>
          </ul>
          <p className="mt-2">
            For more details, please read our <strong><Link href="/docs/privacy-policy" className="text-blue-600">Privacy Policy</Link></strong>.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">5. Data Security</h2>
          <p>
            Your password is encrypted for your security, and as such, developers do not have access to your account or password.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">6. Data Retention</h2>
          <p>
            Your data may be stored for an indefinite period of time. We may retain and use your data for development and analytical purposes to improve our services, and to enforce these terms, including keeping ban records to prevent abuse.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">7. Your Rights</h2>
          <p>
            You have the right to request the deletion of your account and all associated data. To request this, please reach out to us via the <strong><Link href="/contact" className="text-blue-600">Contact Us</Link></strong> page.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">8. Changes to These Terms</h2>
          <p>
            We reserve the right to modify these terms at any time. Any changes will be reflected on this page, and we encourage you to review these terms periodically.
          </p>
        </section>

        <section>
          <h2 className="text-base md:text-lg font-semibold montserrat_alternates_font">9. Contact Us</h2>
          <p>
            If you have any questions regarding these terms and conditions or our privacy policy, feel free to contact us through the <strong><Link href="/contact" className="text-blue-600">Contact Us</Link></strong> page.
          </p>
        </section>
      </div>
    </div>
  );
};

export default TermsAndConditions;