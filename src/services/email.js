import emailjs from '@emailjs/browser';

// TODO: Replace with your actual EmailJS keys
// 1. Go to https://www.emailjs.com/
// 2. Create a free account
// 3. Create a service (e.g., Gmail) -> Get SERVICE_ID
// 4. Create a template -> Get TEMPLATE_ID
//    Template should contain: {{to_email}}, {{verification_code}}
// 5. Get your Public Key from Account Settings -> Get PUBLIC_KEY

const EMAILJS_CONFIG = {
    SERVICE_ID: 'service_fy5h9jg',
    TEMPLATE_ID: 'template_oq1rsn5',
    PUBLIC_KEY: 'D3d72A7XNhHb4u8mR'
};

export const emailService = {
    async sendVerificationCode(ownerEmail, code, applicantEmail) {
        console.log(`[EmailService] 📨 PREPARING TO SEND CODE: ${code} for ${applicantEmail} to ${ownerEmail}`);

        // If keys are not set, just log to console (for testing)
        if (EMAILJS_CONFIG.PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
            console.log('⚠️ EmailJS keys not set. Simulating email send.');
            console.log('==========================================');
            console.log(`To: ${ownerEmail}`);
            console.log(`Subject: New Admin/Instructor Registration Request`);
            console.log(`Applicant: ${applicantEmail}`);
            console.log(`Code: ${code}`);
            console.log('==========================================');
            return Promise.resolve(true);
        }

        try {
            const templateParams = {
                email: ownerEmail,
                verification_code: code,
                applicant_email: applicantEmail
            };

            await emailjs.send(
                EMAILJS_CONFIG.SERVICE_ID,
                EMAILJS_CONFIG.TEMPLATE_ID,
                templateParams,
                EMAILJS_CONFIG.PUBLIC_KEY
            );

            console.log('[EmailService] ✅ Email sent successfully!');
            return true;
        } catch (error) {
            console.error('[EmailService] ❌ Failed to send email:', error);
            throw new Error('Failed to send verification email. Please try again.');
        }
    }
};

export default emailService;
