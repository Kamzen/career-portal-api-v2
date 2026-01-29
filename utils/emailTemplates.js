/**
 * Email Templates Utility
 * @module utils/emailTemplates
 */

/**
 * Generate email verification template
 * @param {string} firstName - User's first name
 * @param {string} lastName - User's last name
 * @param {string} verificationCode - 6-digit verification code
 * @returns {string} HTML email template
 */
const emailVerificationTemplate = (firstName, lastName, verificationCode) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
            
            <!-- Header with gradient -->
            <tr>
              <td style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); padding: 40px 20px; text-align: center;">
                <img src="${
                  process.env.API_URL
                }/uploads/white_logo_only.png" alt="FASSET Logo" style="width: 120px; height: 120px; margin-bottom: 20px;" />
                <h1 style="color: #ffffff; font-size: 28px; margin: 0; font-weight: 600;">Email Verification</h1>
              </td>
            </tr>

            <!-- Body Content -->
            <tr>
              <td style="padding: 40px 40px 30px 40px;">
                <p style="font-size: 18px; color: #333333; margin: 0 0 10px 0; font-weight: 500;">
                  Hello ${firstName} ${lastName},
                </p>
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 30px 0;">
                  Thank you for registering with the <strong>FASSET Career Portal</strong>. We're excited to have you on board! To complete your registration and activate your account, please verify your email address using the code below:
                </p>

                <!-- Verification Code Box -->
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td align="center" style="padding: 20px 0;">
                      <div style="background: linear-gradient(135deg, #f8f9ff 0%, #e8ecff 100%); border: 3px solid #163683; border-radius: 12px; padding: 30px; display: inline-block; box-shadow: 0 2px 8px rgba(22, 54, 131, 0.15);">
                        <p style="color: #666666; font-size: 13px; margin: 0 0 10px 0; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Your Verification Code</p>
                        <p style="font-size: 40px; font-weight: bold; color: #163683; letter-spacing: 10px; margin: 0; font-family: 'Courier New', monospace;">${verificationCode}</p>
                      </div>
                    </td>
                  </tr>
                </table>

                <!-- Info Box -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 30px;">
                  <tr>
                    <td style="background-color: #fff8e1; border-left: 4px solid #ffa726; padding: 15px 20px; border-radius: 6px;">
                      <p style="margin: 0; font-size: 14px; color: #e65100;">
                        <strong>⏰ Important:</strong> This verification code will expire in <strong>24 hours</strong>. Please verify your email as soon as possible.
                      </p>
                    </td>
                  </tr>
                </table>

                <p style="font-size: 14px; color: #888888; line-height: 1.6; margin: 30px 0 0 0;">
                  If you didn't create an account with FASSET Career Portal, you can safely ignore this email.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #f8f9fa; padding: 30px 40px; border-top: 1px solid #e0e0e0;">
                <p style="font-size: 14px; color: #666666; margin: 0 0 10px 0;">
                  Best regards,<br />
                  <strong style="color: #163683;">The FASSET Team</strong>
                </p>
                <p style="font-size: 12px; color: #999999; margin: 20px 0 0 0; text-align: center;">
                  © ${new Date().getFullYear()} FASSET. All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

/**
 * Generate password reset template
 * @param {string} firstName - User's first name
 * @param {string} lastName - User's last name
 * @param {string} resetToken - Password reset token
 * @returns {string} HTML email template
 */
const passwordResetTemplate = (firstName, lastName, resetToken) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
            
            <!-- Header with gradient -->
            <tr>
              <td style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); padding: 40px 20px; text-align: center;">
                <img src="${
                  process.env.API_URL
                }/uploads/white_logo_only.png" alt="FASSET Logo" style="width: 120px; height: 120px; margin-bottom: 20px;" />
                <h1 style="color: #ffffff; font-size: 28px; margin: 0; font-weight: 600;">Password Reset</h1>
              </td>
            </tr>

            <!-- Body Content -->
            <tr>
              <td style="padding: 40px 40px 30px 40px;">
                <p style="font-size: 18px; color: #333333; margin: 0 0 10px 0; font-weight: 500;">
                  Hello ${firstName} ${lastName},
                </p>
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 30px 0;">
                  We received a request to reset your password for your FASSET Career Portal account. Click the button below to create a new password:
                </p>

                <!-- Reset Button -->
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td align="center" style="padding: 20px 0;">
                      <a href="${
                        process.env.APP_URL
                      }/resetPassword/${resetToken}" 
                         style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); color: #ffffff; padding: 16px 50px; font-size: 16px; font-weight: 600; text-decoration: none; display: inline-block; border-radius: 30px; box-shadow: 0 4px 12px rgba(22, 54, 131, 0.3); transition: all 0.3s ease;">
                        🔐 Reset My Password
                      </a>
                    </td>
                  </tr>
                </table>

                <!-- Alternative Link -->
                <p style="font-size: 13px; color: #999999; text-align: center; margin: 20px 0;">
                  Or copy and paste this link into your browser:<br/>
                  <a href="${
                    process.env.APP_URL
                  }/resetPassword/${resetToken}" style="color: #163683; word-break: break-all;">${
                    process.env.APP_URL
                  }/resetPassword/${resetToken}</a>
                </p>

                <!-- Warning Box -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 30px;">
                  <tr>
                    <td style="background-color: #ffebee; border-left: 4px solid #f44336; padding: 15px 20px; border-radius: 6px;">
                      <p style="margin: 0; font-size: 14px; color: #c62828;">
                        <strong>⚠️ Security Notice:</strong> This link will expire in <strong>24 hours</strong>. If you didn't request this password reset, please ignore this email or contact support if you have concerns.
                      </p>
                    </td>
                  </tr>
                </table>

                <p style="font-size: 14px; color: #666666; line-height: 1.8; margin: 30px 0 0 0;">
                  Need a new link? Visit our <a href="${
                    process.env.APP_URL
                  }/forgotPassword" style="color: #163683; text-decoration: none; font-weight: 600;">password reset page</a> to request another one.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #f8f9fa; padding: 30px 40px; border-top: 1px solid #e0e0e0;">
                <p style="font-size: 14px; color: #666666; margin: 0 0 10px 0;">
                  Best regards,<br />
                  <strong style="color: #163683;">The FASSET Team</strong>
                </p>
                <p style="font-size: 12px; color: #999999; margin: 20px 0 0 0; text-align: center;">
                  © ${new Date().getFullYear()} FASSET. All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

/**
 * Generate welcome email template for employers (pending approval)
 * @param {string} firstName - User's first name
 * @param {string} lastName - User's last name
 * @param {string} companyName - Company name
 * @returns {string} HTML email template
 */
const employerPendingApprovalTemplate = (firstName, lastName, companyName) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
            
            <!-- Header with gradient -->
            <tr>
              <td style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); padding: 40px 20px; text-align: center;">
                <img src="${
                  process.env.API_URL
                }/uploads/white_logo_only.png" alt="FASSET Logo" style="width: 120px; height: 120px; margin-bottom: 20px;" />
                <h1 style="color: #ffffff; font-size: 28px; margin: 0; font-weight: 600;">Welcome to FASSET!</h1>
              </td>
            </tr>

            <!-- Body Content -->
            <tr>
              <td style="padding: 40px 40px 30px 40px;">
                <p style="font-size: 18px; color: #333333; margin: 0 0 10px 0; font-weight: 500;">
                  Hello ${firstName} ${lastName},
                </p>
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 20px 0;">
                  Thank you for registering <strong style="color: #163683;">${companyName}</strong> with the FASSET Career Portal. We're thrilled to have your organization join our platform!
                </p>

                <!-- Status Card -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                  <tr>
                    <td style="background: linear-gradient(135deg, #fff8e1 0%, #ffe8a1 100%); border-radius: 12px; padding: 25px; text-align: center; border: 2px solid #ffa726;">
                      <div style="font-size: 48px; margin-bottom: 10px;">⏳</div>
                      <h2 style="color: #e65100; font-size: 20px; margin: 0 0 10px 0; font-weight: 600;">Account Pending Approval</h2>
                      <p style="color: #666666; font-size: 14px; margin: 0; line-height: 1.6;">
                        Your registration is currently being reviewed by our administrator team.
                      </p>
                    </td>
                  </tr>
                </table>

                <!-- What's Next Section -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                  <tr>
                    <td style="background-color: #f8f9ff; border-radius: 8px; padding: 20px;">
                      <h3 style="color: #163683; font-size: 16px; margin: 0 0 15px 0;">📋 What happens next?</h3>
                      <ul style="margin: 0; padding-left: 20px; color: #666666; font-size: 14px; line-height: 1.8;">
                        <li style="margin-bottom: 8px;">Our team will review your registration details</li>
                        <li style="margin-bottom: 8px;">You'll receive an email notification once approved</li>
                        <li style="margin-bottom: 8px;">After approval, you can log in and start using the portal</li>
                      </ul>
                    </td>
                  </tr>
                </table>

                <!-- Info Box -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 25px;">
                  <tr>
                    <td style="background-color: #e8f5e9; border-left: 4px solid #4caf50; padding: 15px 20px; border-radius: 6px;">
                      <p style="margin: 0; font-size: 14px; color: #2e7d32;">
                        <strong>⚡ Typical Review Time:</strong> Most applications are reviewed within <strong>1-2 business days</strong>. We appreciate your patience!
                      </p>
                    </td>
                  </tr>
                </table>

                <p style="font-size: 14px; color: #888888; line-height: 1.6; margin: 30px 0 0 0;">
                  If you have any questions or need assistance, please don't hesitate to contact our support team.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #f8f9fa; padding: 30px 40px; border-top: 1px solid #e0e0e0;">
                <p style="font-size: 14px; color: #666666; margin: 0 0 10px 0;">
                  Best regards,<br />
                  <strong style="color: #163683;">The FASSET Team</strong>
                </p>
                <p style="font-size: 12px; color: #999999; margin: 20px 0 0 0; text-align: center;">
                  © ${new Date().getFullYear()} FASSET. All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

/**
 * Generate admin notification template for new employer registration
 * @param {string} employerFirstName - Employer's first name
 * @param {string} employerLastName - Employer's last name
 * @param {string} employerEmail - Employer's email
 * @param {string} companyName - Company name
 * @param {string} industry - Industry
 * @param {string} employerId - Employer user ID
 * @returns {string} HTML email template
 */
const adminEmployerNotificationTemplate = (
  employerFirstName,
  employerLastName,
  employerEmail,
  companyName,
  industry,
  employerId
) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
            
            <!-- Header with gradient -->
            <tr>
              <td style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); padding: 40px 20px; text-align: center;">
                <img src="${
                  process.env.API_URL
                }/uploads/white_logo_only.png" alt="FASSET Logo" style="width: 120px; height: 120px; margin-bottom: 20px;" />
                <h1 style="color: #ffffff; font-size: 28px; margin: 0; font-weight: 600;">New Employer Registration</h1>
              </td>
            </tr>

            <!-- Body Content -->
            <tr>
              <td style="padding: 40px 40px 30px 40px;">
                <p style="font-size: 18px; color: #333333; margin: 0 0 10px 0; font-weight: 500;">
                  Hello Admin,
                </p>
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 20px 0;">
                  A new employer has registered on the FASSET Career Portal and requires approval to access the platform.
                </p>

                <!-- Employer Details Card -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                  <tr>
                    <td style="background: linear-gradient(135deg, #f8f9ff 0%, #e8ecff 100%); border-radius: 12px; padding: 25px; border: 2px solid #163683;">
                      <h2 style="color: #163683; font-size: 20px; margin: 0 0 20px 0; font-weight: 600;">📋 Employer Details</h2>
                      
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td style="padding: 8px 0;">
                            <strong style="color: #666666; font-size: 14px;">Name:</strong>
                          </td>
                          <td style="padding: 8px 0; text-align: right;">
                            <span style="color: #333333; font-size: 14px;">${employerFirstName} ${employerLastName}</span>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 8px 0;">
                            <strong style="color: #666666; font-size: 14px;">Email:</strong>
                          </td>
                          <td style="padding: 8px 0; text-align: right;">
                            <span style="color: #333333; font-size: 14px;">${employerEmail}</span>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 8px 0;">
                            <strong style="color: #666666; font-size: 14px;">Company:</strong>
                          </td>
                          <td style="padding: 8px 0; text-align: right;">
                            <span style="color: #333333; font-size: 14px;">${companyName}</span>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 8px 0;">
                            <strong style="color: #666666; font-size: 14px;">Industry:</strong>
                          </td>
                          <td style="padding: 8px 0; text-align: right;">
                            <span style="color: #333333; font-size: 14px;">${industry}</span>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                <!-- Action Button -->
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td align="center" style="padding: 20px 0;">
                      <a href="${
                        process.env.APP_URL
                      }/admin/employers/${employerId}" 
                         style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); color: #ffffff; padding: 16px 50px; font-size: 16px; font-weight: 600; text-decoration: none; display: inline-block; border-radius: 30px; box-shadow: 0 4px 12px rgba(22, 54, 131, 0.3); transition: all 0.3s ease;">
                        👤 View Employer Details
                      </a>
                    </td>
                  </tr>
                </table>

                <!-- Info Box -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 25px;">
                  <tr>
                    <td style="background-color: #fff8e1; border-left: 4px solid #ffa726; padding: 15px 20px; border-radius: 6px;">
                      <p style="margin: 0; font-size: 14px; color: #e65100;">
                        <strong>⚠️ Action Required:</strong> Please review the employer's information and approve or reject their registration request.
                      </p>
                    </td>
                  </tr>
                </table>

                <p style="font-size: 14px; color: #888888; line-height: 1.6; margin: 30px 0 0 0;">
                  This is an automated notification. Please log in to the admin portal to manage this registration.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #f8f9fa; padding: 30px 40px; border-top: 1px solid #e0e0e0;">
                <p style="font-size: 14px; color: #666666; margin: 0 0 10px 0;">
                  Best regards,<br />
                  <strong style="color: #163683;">FASSET Career Portal System</strong>
                </p>
                <p style="font-size: 12px; color: #999999; margin: 20px 0 0 0; text-align: center;">
                  © ${new Date().getFullYear()} FASSET. All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

/**
 * Generate welcome email template after email verification
 * @param {string} firstName - User's first name
 * @param {string} lastName - User's last name
 * @param {string} userType - User type (student, employer, admin)
 * @returns {string} HTML email template
 */
const welcomeEmailTemplate = (firstName, lastName, userType) => {
  const isEmployer = userType === "employer";

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
            
            <!-- Header with gradient -->
            <tr>
              <td style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); padding: 40px 20px; text-align: center;">
                <img src="${
                  process.env.API_URL
                }/uploads/white_logo_only.png" alt="FASSET Logo" style="width: 120px; height: 120px; margin-bottom: 20px;" />
                <h1 style="color: #ffffff; font-size: 32px; margin: 0; font-weight: 600;">🎉 Welcome to FASSET Learner Portal!</h1>
              </td>
            </tr>

            <!-- Body Content -->
            <tr>
              <td style="padding: 40px 40px 30px 40px;">
                <p style="font-size: 18px; color: #333333; margin: 0 0 10px 0; font-weight: 500;">
                  Hello ${firstName} ${lastName},
                </p>
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 20px 0;">
                  Thank you for verifying your email address! Your email has been successfully confirmed.
                </p>

                ${
                  isEmployer
                    ? `
                <!-- Employer Approval Notice -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin: 25px 0;">
                  <tr>
                    <td style="background: linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%); border-left: 4px solid #ffa726; border-radius: 8px; padding: 20px;">
                      <h3 style="color: #e65100; font-size: 18px; margin: 0 0 10px 0; font-weight: 600;">📋 Account Under Review</h3>
                      <p style="margin: 0; font-size: 14px; color: #663c00; line-height: 1.6;">
                        Your employer registration has been submitted to the FASSET Team for approval. Our team will review your application and notify you once your account has been approved.
                      </p>
                      <p style="margin: 15px 0 0 0; font-size: 14px; color: #663c00; line-height: 1.6;">
                        <strong>What happens next?</strong><br/>
                        • The FASSET admin team will review your company details<br/>
                        • You will receive an email notification once approved<br/>
                        • This process typically takes 1-3 business days
                      </p>
                    </td>
                  </tr>
                </table>
                `
                    : `
                <!-- Student Welcome Message -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin: 25px 0;">
                  <tr>
                    <td style="background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%); border-left: 4px solid #4caf50; border-radius: 8px; padding: 20px;">
                      <h3 style="color: #2e7d32; font-size: 18px; margin: 0 0 10px 0; font-weight: 600;">✨ Get Started</h3>
                      <p style="margin: 0; font-size: 14px; color: #1b5e20; line-height: 1.6;">
                        You can now log in to your account and start exploring career opportunities and programmes available through FASSET.
                      </p>
                      <p style="margin: 15px 0 0 0; font-size: 14px; color: #1b5e20; line-height: 1.6;">
                        <strong>Next steps:</strong><br/>
                        • Complete your profile<br/>
                        • Browse available programmes<br/>
                        • Apply for opportunities that match your skills
                      </p>
                    </td>
                  </tr>
                </table>
                `
                }

                <!-- Login Button -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                  <tr>
                    <td align="center" style="padding: 20px 0;">
                      <a href="${process.env.APP_URL}/login" 
                         style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); color: #ffffff; padding: 16px 50px; font-size: 16px; font-weight: 600; text-decoration: none; display: inline-block; border-radius: 30px; box-shadow: 0 4px 12px rgba(22, 54, 131, 0.3); transition: all 0.3s ease;">
                        🚀 Login to Your Account
                      </a>
                    </td>
                  </tr>
                </table>

                <p style="font-size: 14px; color: #888888; line-height: 1.6; margin: 30px 0 0 0;">
                  If you have any questions or need assistance, please don't hesitate to contact our support team.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #f8f9fa; padding: 30px 40px; border-top: 1px solid #e0e0e0;">
                <p style="font-size: 14px; color: #666666; margin: 0 0 10px 0;">
                  Best regards,<br />
                  <strong style="color: #163683;">FASSET Career Portal Team</strong>
                </p>
                <p style="font-size: 12px; color: #999999; margin: 20px 0 0 0; text-align: center;">
                  © ${new Date().getFullYear()} FASSET. All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

/**
 * Generate employer approval email template
 * @param {string} firstName - Employer's first name
 * @param {string} lastName - Employer's last name
 * @param {string} companyName - Company name
 * @param {string} comments - Optional admin comments
 * @returns {string} HTML email template
 */
const employerApprovedTemplate = (
  firstName,
  lastName,
  companyName,
  comments
) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
            
            <!-- Header with gradient -->
            <tr>
              <td style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); padding: 40px 20px; text-align: center;">
                <img src="${
                  process.env.API_URL
                }/uploads/white_logo_only.png" alt="FASSET Logo" style="width: 120px; height: 120px; margin-bottom: 20px;" />
                <h1 style="color: #ffffff; font-size: 32px; margin: 0; font-weight: 600;">🎉 Account Approved!</h1>
              </td>
            </tr>

            <!-- Body Content -->
            <tr>
              <td style="padding: 40px 40px 30px 40px;">
                <p style="font-size: 18px; color: #333333; margin: 0 0 10px 0; font-weight: 500;">
                  Dear ${firstName} ${lastName},
                </p>
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 20px 0;">
                  Great news! Your employer account for <strong style="color: #163683;">${companyName}</strong> has been <strong style="color: #4caf50;">approved</strong> by the FASSET team.
                </p>

                <!-- Success Card -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                  <tr>
                    <td style="background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%); border-radius: 12px; padding: 30px; text-align: center; border: 2px solid #4caf50;">
                      <div style="font-size: 64px; margin-bottom: 15px;">✅</div>
                      <h2 style="color: #2e7d32; font-size: 24px; margin: 0 0 10px 0; font-weight: 600;">You're All Set!</h2>
                      <p style="color: #666666; font-size: 15px; margin: 0; line-height: 1.6;">
                        You can now log in to the FASSET Career Portal and start creating programme windows to recruit talented learners.
                      </p>
                    </td>
                  </tr>
                </table>

                ${
                  comments
                    ? `
                <!-- Admin Comments -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin: 25px 0;">
                  <tr>
                    <td style="background-color: #e3f2fd; border-left: 4px solid #2196f3; padding: 20px; border-radius: 6px;">
                      <h3 style="color: #1565c0; font-size: 16px; margin: 0 0 10px 0; font-weight: 600;">💬 Message from Admin</h3>
                      <p style="margin: 0; font-size: 14px; color: #0d47a1; line-height: 1.6;">
                        ${comments}
                      </p>
                    </td>
                  </tr>
                </table>
                `
                    : ""
                }

                <!-- What You Can Do Section -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                  <tr>
                    <td style="background-color: #f8f9ff; border-radius: 8px; padding: 20px;">
                      <h3 style="color: #163683; font-size: 16px; margin: 0 0 15px 0;">🚀 What you can do now:</h3>
                      <ul style="margin: 0; padding-left: 20px; color: #666666; font-size: 14px; line-height: 1.8;">
                        <li style="margin-bottom: 8px;">Log in to your employer dashboard</li>
                        <li style="margin-bottom: 8px;">Create programme windows for learner recruitment</li>
                        <li style="margin-bottom: 8px;">Browse and connect with qualified learners</li>
                        <li style="margin-bottom: 8px;">Manage your company profile and job postings</li>
                      </ul>
                    </td>
                  </tr>
                </table>

                <!-- Login Button -->
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td align="center" style="padding: 20px 0;">
                      <a href="${process.env.APP_URL}/login" 
                         style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); color: #ffffff; padding: 16px 50px; font-size: 16px; font-weight: 600; text-decoration: none; display: inline-block; border-radius: 30px; box-shadow: 0 4px 12px rgba(22, 54, 131, 0.3);">
                        🔐 Login to Your Account
                      </a>
                    </td>
                  </tr>
                </table>

                <p style="font-size: 14px; color: #888888; line-height: 1.6; margin: 30px 0 0 0; text-align: center;">
                  If you have any questions or need assistance, please contact our support team.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #f8f9fa; padding: 30px 40px; border-top: 1px solid #e0e0e0;">
                <p style="font-size: 14px; color: #666666; margin: 0 0 10px 0;">
                  Best regards,<br />
                  <strong style="color: #163683;">The FASSET Team</strong>
                </p>
                <p style="font-size: 12px; color: #999999; margin: 20px 0 0 0; text-align: center;">
                  © ${new Date().getFullYear()} FASSET. All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

/**
 * Generate employer rejection email template
 * @param {string} firstName - Employer's first name
 * @param {string} lastName - Employer's last name
 * @param {string} companyName - Company name
 * @param {string} comments - Optional rejection reason
 * @returns {string} HTML email template
 */
const employerRejectedTemplate = (
  firstName,
  lastName,
  companyName,
  comments
) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
            
            <!-- Header with gradient -->
            <tr>
              <td style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); padding: 40px 20px; text-align: center;">
                <img src="${
                  process.env.API_URL
                }/uploads/white_logo_only.png" alt="FASSET Logo" style="width: 120px; height: 120px; margin-bottom: 20px;" />
                <h1 style="color: #ffffff; font-size: 28px; margin: 0; font-weight: 600;">Account Application Update</h1>
              </td>
            </tr>

            <!-- Body Content -->
            <tr>
              <td style="padding: 40px 40px 30px 40px;">
                <p style="font-size: 18px; color: #333333; margin: 0 0 10px 0; font-weight: 500;">
                  Dear ${firstName} ${lastName},
                </p>
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 20px 0;">
                  Thank you for your interest in registering <strong style="color: #163683;">${companyName}</strong> with the FASSET Career Portal.
                </p>

                <!-- Status Card -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                  <tr>
                    <td style="background: linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%); border-radius: 12px; padding: 30px; text-align: center; border: 2px solid #e57373;">
                      <div style="font-size: 64px; margin-bottom: 15px;">📋</div>
                      <h2 style="color: #c62828; font-size: 22px; margin: 0 0 10px 0; font-weight: 600;">Application Not Approved</h2>
                      <p style="color: #666666; font-size: 15px; margin: 0; line-height: 1.6;">
                        After careful review, we are unable to approve your employer account at this time.
                      </p>
                    </td>
                  </tr>
                </table>

                ${
                  comments
                    ? `
                <!-- Rejection Reason -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin: 25px 0;">
                  <tr>
                    <td style="background-color: #fff3e0; border-left: 4px solid #ff9800; padding: 20px; border-radius: 6px;">
                      <h3 style="color: #e65100; font-size: 16px; margin: 0 0 10px 0; font-weight: 600;">📝 Reason for Decision</h3>
                      <p style="margin: 0; font-size: 14px; color: #663c00; line-height: 1.6;">
                        ${comments}
                      </p>
                    </td>
                  </tr>
                </table>
                `
                    : ""
                }

                <!-- Next Steps Section -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                  <tr>
                    <td style="background-color: #f8f9ff; border-radius: 8px; padding: 20px;">
                      <h3 style="color: #163683; font-size: 16px; margin: 0 0 15px 0;">📌 What you can do:</h3>
                      <ul style="margin: 0; padding-left: 20px; color: #666666; font-size: 14px; line-height: 1.8;">
                        <li style="margin-bottom: 8px;">Contact our support team if you have questions about this decision</li>
                        <li style="margin-bottom: 8px;">Address any issues mentioned and consider reapplying in the future</li>
                        <li style="margin-bottom: 8px;">Request more information about our employer requirements</li>
                      </ul>
                    </td>
                  </tr>
                </table>

                <!-- Contact Support -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 25px;">
                  <tr>
                    <td style="background-color: #e3f2fd; border-left: 4px solid #2196f3; padding: 15px 20px; border-radius: 6px;">
                      <p style="margin: 0; font-size: 14px; color: #1565c0;">
                        <strong>💬 Need Help?</strong> If you have questions or would like to discuss this decision, please contact our support team. We're here to help!
                      </p>
                    </td>
                  </tr>
                </table>

                <p style="font-size: 14px; color: #888888; line-height: 1.6; margin: 30px 0 0 0; text-align: center;">
                  We appreciate your interest in the FASSET Career Portal and wish you success in your future endeavors.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #f8f9fa; padding: 30px 40px; border-top: 1px solid #e0e0e0;">
                <p style="font-size: 14px; color: #666666; margin: 0 0 10px 0;">
                  Best regards,<br />
                  <strong style="color: #163683;">The FASSET Team</strong>
                </p>
                <p style="font-size: 12px; color: #999999; margin: 20px 0 0 0; text-align: center;">
                  © ${new Date().getFullYear()} FASSET. All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

/**
 * Programme Window Submitted Template - Acknowledgement to Employer
 * @param {string} firstName - Employer's first name
 * @param {string} lastName - Employer's last name
 * @param {string} programmeWindowName - Programme window name
 * @param {string} companyName - Company name
 * @returns {string} HTML email template
 */
const programmeWindowSubmittedTemplate = (
  firstName,
  lastName,
  programmeWindowName,
  companyName
) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
            
            <tr>
              <td style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); padding: 40px 20px; text-align: center;">
                <h1 style="color: #ffffff; font-size: 28px; margin: 0; font-weight: 600;">Programme Window Submitted</h1>
              </td>
            </tr>

            <tr>
              <td style="padding: 40px 40px 30px 40px;">
                <p style="font-size: 18px; color: #333333; margin: 0 0 10px 0; font-weight: 500;">
                  Hello ${firstName} ${lastName},
                </p>
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 20px 0;">
                  Thank you for submitting your programme window for approval. We have received your submission and it is now under review.
                </p>

                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8f9ff; border-radius: 8px; padding: 20px; margin: 20px 0;">
                  <tr>
                    <td>
                      <p style="margin: 0 0 10px 0; font-size: 14px; color: #666666;"><strong>Company:</strong></p>
                      <p style="margin: 0 0 20px 0; font-size: 16px; color: #163683; font-weight: 600;">${companyName}</p>
                      <p style="margin: 0 0 10px 0; font-size: 14px; color: #666666;"><strong>Programme Window:</strong></p>
                      <p style="margin: 0; font-size: 16px; color: #163683; font-weight: 600;">${programmeWindowName}</p>
                    </td>
                  </tr>
                </table>

                <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 25px;">
                  <tr>
                    <td style="background-color: #e8f5e9; border-left: 4px solid #4caf50; padding: 15px 20px; border-radius: 6px;">
                      <p style="margin: 0; font-size: 14px; color: #2e7d32;">
                        <strong>✓ What's Next?</strong> Our admin team will review your programme window and notify you of the decision via email. This process typically takes 2-3 business days.
                      </p>
                    </td>
                  </tr>
                </table>

                <p style="font-size: 14px; color: #888888; line-height: 1.6; margin: 30px 0 0 0;">
                  If you have any questions, please don't hesitate to contact us.
                </p>
              </td>
            </tr>

            <tr>
              <td style="background-color: #f8f9fa; padding: 30px 40px; border-top: 1px solid #e0e0e0;">
                <p style="font-size: 14px; color: #666666; margin: 0 0 10px 0;">
                  Best regards,<br />
                  <strong style="color: #163683;">The FASSET Team</strong>
                </p>
                <p style="font-size: 12px; color: #999999; margin: 20px 0 0 0; text-align: center;">
                  © ${new Date().getFullYear()} FASSET. All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

/**
 * Admin Programme Window Notification Template
 * @param {string} employerName - Employer's full name
 * @param {string} companyName - Company name
 * @param {string} programmeWindowName - Programme window name
 * @param {string} programmeWindowId - Programme window ID
 * @returns {string} HTML email template
 */
const adminProgrammeWindowNotificationTemplate = (
  employerName,
  companyName,
  programmeWindowName,
  programmeWindowId
) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
            
            <tr>
              <td style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); padding: 40px 20px; text-align: center;">
                <h1 style="color: #ffffff; font-size: 28px; margin: 0; font-weight: 600;">New Programme Window Submission</h1>
              </td>
            </tr>

            <tr>
              <td style="padding: 40px 40px 30px 40px;">
                <p style="font-size: 18px; color: #333333; margin: 0 0 10px 0; font-weight: 500;">
                  Hello Admin,
                </p>
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 20px 0;">
                  A new programme window has been submitted and requires your review and approval.
                </p>

                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fff8e1; border-radius: 8px; padding: 20px; margin: 20px 0;">
                  <tr>
                    <td>
                      <p style="margin: 0 0 10px 0; font-size: 14px; color: #666666;"><strong>Submitted By:</strong></p>
                      <p style="margin: 0 0 20px 0; font-size: 16px; color: #163683; font-weight: 600;">${employerName}</p>
                      <p style="margin: 0 0 10px 0; font-size: 14px; color: #666666;"><strong>Company:</strong></p>
                      <p style="margin: 0 0 20px 0; font-size: 16px; color: #163683; font-weight: 600;">${companyName}</p>
                      <p style="margin: 0 0 10px 0; font-size: 14px; color: #666666;"><strong>Programme Window:</strong></p>
                      <p style="margin: 0; font-size: 16px; color: #163683; font-weight: 600;">${programmeWindowName}</p>
                    </td>
                  </tr>
                </table>

                <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 30px;">
                  <tr>
                    <td align="center">
                      <a href="${
                        process.env.APP_URL
                      }/admin/programme-windows/${programmeWindowId}" style="display: inline-block; background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); color: #ffffff; text-decoration: none; padding: 14px 40px; border-radius: 8px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 12px rgba(22, 54, 131, 0.3);">
                        Review Programme Window
                      </a>
                    </td>
                  </tr>
                </table>

                <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 25px;">
                  <tr>
                    <td style="background-color: #e3f2fd; border-left: 4px solid #2196f3; padding: 15px 20px; border-radius: 6px;">
                      <p style="margin: 0; font-size: 14px; color: #1565c0;">
                        <strong>⏰ Action Required:</strong> Please review this programme window at your earliest convenience to ensure timely processing.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <tr>
              <td style="background-color: #f8f9fa; padding: 30px 40px; border-top: 1px solid #e0e0e0;">
                <p style="font-size: 14px; color: #666666; margin: 0 0 10px 0;">
                  Best regards,<br />
                  <strong style="color: #163683;">FASSET Career Portal System</strong>
                </p>
                <p style="font-size: 12px; color: #999999; margin: 20px 0 0 0; text-align: center;">
                  © ${new Date().getFullYear()} FASSET. All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

/**
 * Programme Window Approved Template - Approval notification to Employer
 * @param {string} firstName - Employer's first name
 * @param {string} lastName - Employer's last name
 * @param {string} programmeWindowName - Programme window name
 * @param {string} companyName - Company name
 * @param {string} comment - Admin comment (optional)
 * @returns {string} HTML email template
 */
const programmeWindowApprovedTemplate = (
  firstName,
  lastName,
  programmeWindowName,
  companyName,
  comment = null
) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
            
            <tr>
              <td style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); padding: 40px 20px; text-align: center;">
                <h1 style="color: #ffffff; font-size: 28px; margin: 0; font-weight: 600;">Programme Window Approved</h1>
              </td>
            </tr>

            <tr>
              <td style="padding: 40px 40px 30px 40px;">
                <p style="font-size: 18px; color: #333333; margin: 0 0 10px 0; font-weight: 500;">
                  Hello ${firstName} ${lastName},
                </p>
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 20px 0;">
                  Great news! Your programme window has been approved and is ready to be published.
                </p>

                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8f9ff; border-radius: 8px; padding: 20px; margin: 20px 0;">
                  <tr>
                    <td>
                      <p style="margin: 0 0 10px 0; font-size: 14px; color: #666666;"><strong>Company:</strong></p>
                      <p style="margin: 0 0 20px 0; font-size: 16px; color: #163683; font-weight: 600;">${companyName}</p>
                      <p style="margin: 0 0 10px 0; font-size: 14px; color: #666666;"><strong>Programme Window:</strong></p>
                      <p style="margin: 0; font-size: 16px; color: #163683; font-weight: 600;">${programmeWindowName}</p>
                    </td>
                  </tr>
                </table>

                ${
                  comment
                    ? `<table width="100%" cellpadding="0" cellspacing="0" style="background-color: #e8f5e9; border-left: 4px solid #4caf50; padding: 15px 20px; border-radius: 6px; margin: 20px 0;">
                  <tr>
                    <td>
                      <p style="margin: 0 0 10px 0; font-size: 14px; color: #2e7d32; font-weight: 600;">Admin Comment:</p>
                      <p style="margin: 0; font-size: 14px; color: #2e7d32;">${comment}</p>
                    </td>
                  </tr>
                </table>`
                    : ""
                }

                <p style="font-size: 14px; color: #888888; line-height: 1.6; margin: 30px 0 0 0;">
                  You can now publish this programme window to make it available for learner applications.
                </p>
              </td>
            </tr>

            <tr>
              <td style="background-color: #f8f9fa; padding: 30px 40px; border-top: 1px solid #e0e0e0;">
                <p style="font-size: 14px; color: #666666; margin: 0 0 10px 0;">
                  Best regards,<br />
                  <strong style="color: #163683;">The FASSET Team</strong>
                </p>
                <p style="font-size: 12px; color: #999999; margin: 20px 0 0 0; text-align: center;">
                  © ${new Date().getFullYear()} FASSET. All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

/**
 * Programme Window Rejected Template - Rejection notification to Employer
 * @param {string} firstName - Employer's first name
 * @param {string} lastName - Employer's last name
 * @param {string} programmeWindowName - Programme window name
 * @param {string} companyName - Company name
 * @param {string} comment - Admin rejection comment
 * @returns {string} HTML email template
 */
const programmeWindowRejectedTemplate = (
  firstName,
  lastName,
  programmeWindowName,
  companyName,
  comment
) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
            
            <tr>
              <td style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); padding: 40px 20px; text-align: center;">
                <h1 style="color: #ffffff; font-size: 28px; margin: 0; font-weight: 600;">Programme Window Requires Revision</h1>
              </td>
            </tr>

            <tr>
              <td style="padding: 40px 40px 30px 40px;">
                <p style="font-size: 18px; color: #333333; margin: 0 0 10px 0; font-weight: 500;">
                  Hello ${firstName} ${lastName},
                </p>
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 20px 0;">
                  Your programme window submission requires some revisions before it can be approved.
                </p>

                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8f9ff; border-radius: 8px; padding: 20px; margin: 20px 0;">
                  <tr>
                    <td>
                      <p style="margin: 0 0 10px 0; font-size: 14px; color: #666666;"><strong>Company:</strong></p>
                      <p style="margin: 0 0 20px 0; font-size: 16px; color: #163683; font-weight: 600;">${companyName}</p>
                      <p style="margin: 0 0 10px 0; font-size: 14px; color: #666666;"><strong>Programme Window:</strong></p>
                      <p style="margin: 0; font-size: 16px; color: #163683; font-weight: 600;">${programmeWindowName}</p>
                    </td>
                  </tr>
                </table>

                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fff3e0; border-left: 4px solid #ff9800; padding: 15px 20px; border-radius: 6px; margin: 20px 0;">
                  <tr>
                    <td>
                      <p style="margin: 0 0 10px 0; font-size: 14px; color: #e65100; font-weight: 600;">Reason for Rejection:</p>
                      <p style="margin: 0; font-size: 14px; color: #e65100;">${comment}</p>
                    </td>
                  </tr>
                </table>

                <p style="font-size: 14px; color: #888888; line-height: 1.6; margin: 30px 0 0 0;">
                  Please review the feedback above, make the necessary changes, and resubmit your programme window.
                </p>
              </td>
            </tr>

            <tr>
              <td style="background-color: #f8f9fa; padding: 30px 40px; border-top: 1px solid #e0e0e0;">
                <p style="font-size: 14px; color: #666666; margin: 0 0 10px 0;">
                  Best regards,<br />
                  <strong style="color: #163683;">The FASSET Team</strong>
                </p>
                <p style="font-size: 12px; color: #999999; margin: 20px 0 0 0; text-align: center;">
                  © ${new Date().getFullYear()} FASSET. All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

/**
 * Generate application approved email template for learner
 * @param {string} firstName - Learner's first name
 * @param {string} lastName - Learner's last name
 * @param {string} programmeWindowName - Programme window name
 * @param {string} comment - Optional reviewer comment
 * @returns {string} HTML email template
 */
const applicationApprovedTemplate = (
  firstName,
  lastName,
  programmeWindowName,
  comment = null
) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
            
            <tr>
              <td style="background: linear-gradient(135deg, #4caf50 0%, #45a049 100%); padding: 40px 20px; text-align: center;">
                <h1 style="color: #ffffff; font-size: 28px; margin: 0; font-weight: 600;">🎉 Application Approved!</h1>
              </td>
            </tr>

            <tr>
              <td style="padding: 40px 40px 30px 40px;">
                <p style="font-size: 18px; color: #333333; margin: 0 0 10px 0; font-weight: 500;">
                  Hello ${firstName} ${lastName},
                </p>
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 20px 0;">
                  Congratulations! Your application has been approved. This is an important step towards your career development journey with us.
                </p>

                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f0f8f5; border-radius: 8px; padding: 20px; margin: 20px 0; border-left: 4px solid #4caf50;">
                  <tr>
                    <td>
                      <p style="margin: 0 0 10px 0; font-size: 14px; color: #666666;"><strong>Programme:</strong></p>
                      <p style="margin: 0; font-size: 16px; color: #2e7d32; font-weight: 600;">${programmeWindowName}</p>
                    </td>
                  </tr>
                </table>

                ${
                  comment
                    ? `<table width="100%" cellpadding="0" cellspacing="0" style="background-color: #e3f2fd; border-left: 4px solid #2196f3; padding: 15px 20px; border-radius: 6px; margin: 20px 0;">
                  <tr>
                    <td>
                      <p style="margin: 0 0 10px 0; font-size: 14px; color: #1565c0; font-weight: 600;">Feedback:</p>
                      <p style="margin: 0; font-size: 14px; color: #1565c0;">${comment}</p>
                    </td>
                  </tr>
                </table>`
                    : ""
                }

                <p style="font-size: 14px; color: #888888; line-height: 1.6; margin: 30px 0 0 0;">
                  Next steps will be communicated to you shortly. Please keep an eye on your inbox for further updates.
                </p>
              </td>
            </tr>

            <tr>
              <td style="background-color: #f8f9fa; padding: 30px 40px; border-top: 1px solid #e0e0e0;">
                <p style="font-size: 14px; color: #666666; margin: 0 0 10px 0;">
                  Best regards,<br />
                  <strong style="color: #163683;">The FASSET Team</strong>
                </p>
                <p style="font-size: 12px; color: #999999; margin: 20px 0 0 0; text-align: center;">
                  © ${new Date().getFullYear()} FASSET. All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

/**
 * Generate application rejected email template for learner
 * @param {string} firstName - Learner's first name
 * @param {string} lastName - Learner's last name
 * @param {string} programmeWindowName - Programme window name
 * @param {string} rejectionReason - Reason for rejection
 * @returns {string} HTML email template
 */
const applicationRejectedTemplate = (
  firstName,
  lastName,
  programmeWindowName,
  rejectionReason
) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
            
            <tr>
              <td style="background: linear-gradient(135deg, #f57c00 0%, #e65100 100%); padding: 40px 20px; text-align: center;">
                <h1 style="color: #ffffff; font-size: 28px; margin: 0; font-weight: 600;">Application Status Update</h1>
              </td>
            </tr>

            <tr>
              <td style="padding: 40px 40px 30px 40px;">
                <p style="font-size: 18px; color: #333333; margin: 0 0 10px 0; font-weight: 500;">
                  Hello ${firstName} ${lastName},
                </p>
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 20px 0;">
                  Thank you for your application. After careful consideration, we regret to inform you that your application has not been successful at this time.
                </p>

                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fff3e0; border-radius: 8px; padding: 20px; margin: 20px 0; border-left: 4px solid #f57c00;">
                  <tr>
                    <td>
                      <p style="margin: 0 0 10px 0; font-size: 14px; color: #666666;"><strong>Programme:</strong></p>
                      <p style="margin: 0; font-size: 16px; color: #e65100; font-weight: 600;">${programmeWindowName}</p>
                    </td>
                  </tr>
                </table>

                ${
                  rejectionReason
                    ? `<table width="100%" cellpadding="0" cellspacing="0" style="background-color: #ffebee; border-left: 4px solid #d32f2f; padding: 15px 20px; border-radius: 6px; margin: 20px 0;">
                  <tr>
                    <td>
                      <p style="margin: 0 0 10px 0; font-size: 14px; color: #c62828; font-weight: 600;">Feedback:</p>
                      <p style="margin: 0; font-size: 14px; color: #c62828; line-height: 1.6;">${rejectionReason}</p>
                    </td>
                  </tr>
                </table>`
                    : ""
                }

                <p style="font-size: 14px; color: #888888; line-height: 1.6; margin: 30px 0 0 0;">
                  We encourage you to apply for future opportunities that may be better aligned with your profile. If you have any questions, please do not hesitate to contact us.
                </p>
              </td>
            </tr>

            <tr>
              <td style="background-color: #f8f9fa; padding: 30px 40px; border-top: 1px solid #e0e0e0;">
                <p style="font-size: 14px; color: #666666; margin: 0 0 10px 0;">
                  Best regards,<br />
                  <strong style="color: #163683;">The FASSET Team</strong>
                </p>
                <p style="font-size: 12px; color: #999999; margin: 20px 0 0 0; text-align: center;">
                  © ${new Date().getFullYear()} FASSET. All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

const applicationReceivedTemplate = (
  firstName,
  lastName,
  programmeTitle,
  windowName,
  companyName
) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
            
            <!-- Header with success gradient -->
            <tr>
              <td style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px 20px; text-align: center;">
                <img src="${process.env.API_URL}/uploads/white_logo_only.png" alt="FASSET Logo" style="width: 100px; height: 100px; margin-bottom: 20px;" />
                <h1 style="color: #ffffff; font-size: 28px; margin: 0; font-weight: 600;">Application Received!</h1>
              </td>
            </tr>

            <!-- Body Content -->
            <tr>
              <td style="padding: 40px 40px 30px 40px;">
                <p style="font-size: 16px; color: #333333; margin: 0 0 10px 0; font-weight: 500;">
                  Hi ${firstName} ${lastName},
                </p>
                
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 20px 0;">
                  We're delighted to confirm that we have <strong>successfully received your application</strong> for the following opportunity:
                </p>

                <!-- Application Details Card -->
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f0fdf4; border-left: 4px solid #10b981; border-radius: 8px; padding: 20px; margin: 0 0 25px 0;">
                  <tr>
                    <td>
                      <p style="font-size: 14px; color: #666666; margin: 0 0 8px 0;">
                        <strong>Programme:</strong> ${programmeTitle}
                      </p>
                      <p style="font-size: 14px; color: #666666; margin: 0 0 8px 0;">
                        <strong>Application Window:</strong> ${windowName}
                      </p>
                      <p style="font-size: 14px; color: #666666; margin: 0;">
                        <strong>Organization:</strong> ${companyName}
                      </p>
                    </td>
                  </tr>
                </table>

                <!-- Next Steps -->
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 15px 0;">
                  <strong style="color: #333333;">What Happens Next?</strong>
                </p>
                <ul style="margin: 0 0 25px 0; padding-left: 20px; color: #666666; font-size: 15px; line-height: 1.8;">
                  <li style="margin-bottom: 10px;">Our team will carefully review your application</li>
                  <li style="margin-bottom: 10px;">We will evaluate your qualifications and experience</li>
                  <li style="margin-bottom: 10px;">You will receive updates on your application status via email</li>
                  <li>We aim to complete our review within the stipulated timeframe</li>
                </ul>

                <!-- Important Note -->
                <p style="font-size: 15px; color: #d97706; background-color: #fef3c7; border-left: 4px solid #d97706; padding: 15px; border-radius: 4px; line-height: 1.6; margin: 0 0 25px 0;">
                  <strong>Important:</strong> Please save this email for your records. You may need to reference your application details if you have any follow-up questions.
                </p>

                <!-- Support -->
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 10px 0;">
                  If you have any questions or concerns about your application, please don't hesitate to reach out to us.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #f9fafb; padding: 30px 40px; text-align: center; border-top: 1px solid #e5e7eb;">
                <p style="font-size: 13px; color: #9ca3af; margin: 0 0 10px 0;">
                  © 2024 FASSET Learner Portal. All rights reserved.
                </p>
                <p style="font-size: 13px; color: #9ca3af; margin: 0;">
                  This is an automated message. Please do not reply to this email.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

const employerPasswordSetupTemplate = (email, resetToken) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
            
            <!-- Header with gradient -->
            <tr>
              <td style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); padding: 40px 20px; text-align: center;">
                <img src="${
                  process.env.API_URL
                }/uploads/white_logo_only.png" alt="FASSET Logo" style="width: 120px; height: 120px; margin-bottom: 20px;" />
                <h1 style="color: #ffffff; font-size: 28px; margin: 0; font-weight: 600;">Welcome to FASSET Learner Portal</h1>
              </td>
            </tr>

            <!-- Body Content -->
            <tr>
              <td style="padding: 40px 40px 30px 40px;">
                <p style="font-size: 18px; color: #333333; margin: 0 0 10px 0; font-weight: 500;">
                  Hello,
                </p>
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 15px 0;">
                  You have been added to the <strong>FASSET Learner Portal</strong> as an employer using the email address <strong>${email}</strong>. We're excited to have you on board!
                </p>
                <p style="font-size: 15px; color: #666666; line-height: 1.8; margin: 0 0 30px 0;">
                  To complete your account setup and gain access to the portal, please create your password by clicking the button below:
                </p>

                <!-- Setup Button -->
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td align="center" style="padding: 20px 0;">
                      <a href="${
                        process.env.APP_URL
                      }/resetPassword/${resetToken}?register=added" 
                         style="background: linear-gradient(135deg, #163683 0%, #1e4ba8 100%); color: #ffffff; padding: 16px 50px; font-size: 16px; font-weight: 600; text-decoration: none; display: inline-block; border-radius: 30px; box-shadow: 0 4px 12px rgba(22, 54, 131, 0.3); transition: all 0.3s ease;">
                        🔐 Create My Password
                      </a>
                    </td>
                  </tr>
                </table>

                <!-- Alternative Link -->
                <p style="font-size: 13px; color: #999999; text-align: center; margin: 20px 0;">
                  Or copy and paste this link into your browser:<br/>
                  <a href="${
                    process.env.APP_URL
                  }/resetPassword/${resetToken}?register=added" style="color: #163683; word-break: break-all;">${
                    process.env.APP_URL
                  }/resetPassword/${resetToken}?register=added</a>
                </p>

                <!-- Info Box -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 30px;">
                  <tr>
                    <td style="background-color: #e3f2fd; border-left: 4px solid #2196f3; padding: 15px 20px; border-radius: 6px;">
                      <p style="margin: 0; font-size: 14px; color: #1565c0;">
                        <strong>ℹ️ Important:</strong> This link will expire in <strong>31 days</strong>. Please create your password at your earliest convenience to access your employer account and start posting opportunities.
                      </p>
                    </td>
                  </tr>
                </table>

                <p style="font-size: 14px; color: #666666; line-height: 1.8; margin: 30px 0 0 0;">
                  Need a new link? Visit our <a href="${
                    process.env.APP_URL
                  }/forgotPassword" style="color: #163683; text-decoration: none; font-weight: 600;">password reset page</a> to request another one.
                </p>

                <p style="font-size: 14px; color: #666666; line-height: 1.8; margin: 15px 0 0 0;">
                  If you have any questions or need assistance, please contact our support team.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #f8f9fa; padding: 30px 40px; border-top: 1px solid #e0e0e0;">
                <p style="font-size: 14px; color: #666666; margin: 0 0 10px 0;">
                  Best regards,<br />
                  <strong style="color: #163683;">The FASSET Team</strong>
                </p>
                <p style="font-size: 12px; color: #999999; margin: 20px 0 0 0; text-align: center;">
                  © ${new Date().getFullYear()} FASSET. All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

module.exports = {
  emailVerificationTemplate,
  passwordResetTemplate,
  employerPendingApprovalTemplate,
  adminEmployerNotificationTemplate,
  welcomeEmailTemplate,
  employerApprovedTemplate,
  employerRejectedTemplate,
  programmeWindowSubmittedTemplate,
  adminProgrammeWindowNotificationTemplate,
  programmeWindowApprovedTemplate,
  programmeWindowRejectedTemplate,
  applicationApprovedTemplate,
  applicationRejectedTemplate,
  applicationReceivedTemplate,
  employerPasswordSetupTemplate
};
