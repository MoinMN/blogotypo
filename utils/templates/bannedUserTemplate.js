const bannedTemplate = (userName) => {
  const baseUrl = process.env.NEXT_PUBLIC_NEXTAUTH_URL;
  const termsUrl = `${baseUrl}/docs/term-and-conditions`; // change to your real route
  const privacyUrl = `${baseUrl}/docs/privacy-policy`; // change to your real route

  // Hardcoded reason shown to every banned user
  const reason = "Your account did not comply with Blogotypo's company policy.";

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your Blogotypo Account Has Been Banned</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          background-color: #4c1d95; /* Tailwind purple-900 */
          color: #ffffff;
          margin: 0;
          padding: 0;
        }
        .email-container {
          max-width: 600px;
          margin: 40px auto;
          background-color: #6b21a8; /* Tailwind purple-700 */
          padding: 30px;
          border-radius: 8px;
          text-align: center;
          box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.2);
        }
        .header {
          font-size: 30px;
          font-weight: bold;
          color: #e9d5ff; /* Light purple for better contrast */
          margin-bottom: 20px;
        }
        .content {
          font-size: 18px;
          line-height: 1.6;
          color: #f5f3ff; /* Soft gray-100 for readability */
        }
        .reason-box {
          margin: 22px 0;
          padding: 16px 20px;
          background-color: #4c1d95; /* Tailwind purple-900 */
          border-left: 4px solid #f87171; /* Red accent for the warning */
          border-radius: 6px;
          text-align: left;
          font-size: 16px;
          line-height: 1.6;
          color: #f5f3ff;
        }
        .reason-title {
          font-size: 14px;
          font-weight: bold;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: #fca5a5; /* Soft red */
          margin: 0 0 6px 0;
        }
        .cta-button {
          display: inline-block;
          margin: 6px 6px 0 6px;
          padding: 12px 24px;
          background-color: #e9d5ff; /* Lighter purple for contrast */
          color: #4c1d95; /* Deep purple text */
          font-size: 16px;
          font-weight: bold;
          text-decoration: none;
          border-radius: 6px;
        }
        .cta-button:hover {
          background-color: #d8b4fe; /* Slightly lighter on hover */
        }
        .footer {
          margin-top: 25px;
          font-size: 14px;
          color: #f3e8ff; /* Softer shade for better contrast */
        }
      </style>
    </head>
    <body>
      <div class="email-container">
        <div class="header">🚫 Account Banned 🚫</div>
        <div class="content">
          <p>Hi <strong>${userName}</strong>,</p>
          <p>We’re writing to let you know that your Blogotypo account has been banned by our admin team.</p>

          <div class="reason-box">
            <p class="reason-title">Reason</p>
            ${reason}
          </div>

          <p>Because of this, your blogs are no longer visible to other users, and you can no longer view or edit them. You can still delete your blogs from your dashboard if you wish.</p>
          <p>To understand what is and isn’t allowed on Blogotypo, please read our policies:</p>

          <a href="${termsUrl}" class="cta-button">Terms &amp; Conditions</a>
          <a href="${privacyUrl}" class="cta-button">Privacy Policy</a>

          <p style="margin-top: 24px;">If you believe this was a mistake, please reach out to our support team.</p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} <strong>Blogotypo</strong>. All Rights Reserved.
        </div>
      </div>
    </body>
    </html>
  `;
};

export default bannedTemplate;