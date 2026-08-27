import nodemailer from 'nodemailer';

// Create a test SMTP transporter using Ethereal
let transporter: nodemailer.Transporter;

const initTransporter = async () => {
  if (transporter) return transporter;

  try {
    // Generate test SMTP service from ethereal.email
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: testAccount.user, // generated ethereal user
        pass: testAccount.pass  // generated ethereal password
      }
    });
    console.log(`[EMAIL SERVICE] Initialized. Ethereal account: ${testAccount.user}`);
  } catch (error) {
    console.error('Failed to create Ethereal SMTP client, falling back to console logger:', error);
    // Dummy transporter fallback
    transporter = nodemailer.createTransport({
      jsonTransport: true
    });
  }
  return transporter;
};

// Initialize early
initTransporter();

export const sendMailNotification = async (to: string, subject: string, text: string, html?: string) => {
  try {
    const mailClient = await initTransporter();
    const info = await mailClient.sendMail({
      from: '"e-Seva Parivahan" <noreply@esevaparivahan.org>',
      to,
      subject,
      text,
      html: html || `<p>${text}</p>`
    });

    console.log(`[EMAIL SENT] To: ${to} | Subject: ${subject}`);
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`[EMAIL PREVIEW URL] ${previewUrl}`);
    }
    return { success: true, messageId: info.messageId, previewUrl };
  } catch (error) {
    console.error('[EMAIL ERROR] Failed to send mail:', error);
    return { success: false, error };
  }
};

export const sendSMSNotification = (phone: string, message: string) => {
  console.log(`\n==========================================`);
  console.log(`[MOCK SMS SERVICE] Sending SMS to ${phone}`);
  console.log(`Message: "${message}"`);
  console.log(`==========================================\n`);
  return { success: true };
};
