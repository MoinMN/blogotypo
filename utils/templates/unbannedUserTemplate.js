const unbannedTemplate = (userName) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your Blogotypo Account Has Been Restored</title>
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
        .info-box {
          margin: 22px 0;
          padding: 16px 20px;
          background-color: #4c1d95; /* Tailwind purple-900 */
          border-left: 4px solid #4ade80; /* Green accent for good news */
          border-radius: 6px;
          text-align: left;
          font-size: 16px;
          line-height: 1.6;
          color: #f5f3ff;
        }
        .info-title {
          font-size: 14px;
          font-weight: bold;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: #86efac; /* Soft green */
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
        <div class="header">🎉 Welcome Back to Blogotypo! 🎉</div>
        <div class="content">
          <p>Hi <strong>${userName}</strong>,</p>
          <p>Great news! Your Blogotypo account has been reviewed and your ban has been lifted by our admin team.</p>

          <div class="info-box">
            <p class="info-title">Account Restored</p>
            You can log in again, and your blogs are visible to everyone once more.
          </div>

          <p>To keep your account in good standing, please make sure your future activity follows our policies:</p>

          <a href="${process.env.NEXT_PUBLIC_NEXTAUTH_URL + "/terms-and-conditions"}" class="cta-button">Terms &amp; Conditions</a>
          <a href="${process.env.NEXT_PUBLIC_NEXTAUTH_URL + "/privacy-policy"}" class="cta-button">Privacy Policy</a>

          <p style="margin-top: 24px;">We’re glad to have you back. Head to your dashboard and keep sharing your stories!</p>

          <a href="${process.env.NEXT_PUBLIC_NEXTAUTH_URL + "/dashboard"}" class="cta-button">Go to Dashboard</a>
        </div>
        <div class="footer">
          &copy; 2025 <strong>Blogotypo</strong>. All Rights Reserved.
        </div>
      </div>
    </body>
    </html>
  `;
};

export default unbannedTemplate;