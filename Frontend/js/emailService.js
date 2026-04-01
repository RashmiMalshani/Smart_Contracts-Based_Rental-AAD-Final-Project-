// EmailJS Service Wrapper
// IMPORTANT: You must configure these variables with your actual EmailJS credentials
const EMAILJS_PUBLIC_KEY = "yYYzFGogQl1Qlo7jq"; // e.g. "aBcDeFgHiJkLmNoPq"
const EMAILJS_SERVICE_ID = "service_up9cdxg"; // e.g. "service_123xyz"
const EMAILJS_TEMPLATE_ID = "template_nmbc2e7"; // e.g. "template_abc123"

function initEmailJS() {
    if (typeof emailjs !== 'undefined' && EMAILJS_PUBLIC_KEY) {
        emailjs.init(EMAILJS_PUBLIC_KEY);
        console.log("EmailJS initialized successfully.");
    } else {
        console.warn("EmailJS is missing or public key is empty.");
    }
}

/**
 * Sends an automated email to a user using EmailJS
 * @param {string} toName - recipient name 
 * @param {string} toEmail - recipient email address
 * @param {string} subject - subject of the automated email
 * @param {string} message - body text of the email
 */
async function autoSendEmail(toName, toEmail, subject, message) {
    // Priority: localStorage.getItem('userEmail') > passed in toEmail
    const targetEmail = localStorage.getItem('userEmail') || toEmail;

    const templateParams = {
        to_name: toName,
        to_email: targetEmail,
        subject: subject,
        message: message,
    };

    if (EMAILJS_PUBLIC_KEY === 'yYYzFGogQl1Qlo7jq') {
        // console.log("------------------------------------------");
        // console.log("SIMULATED EMAIL NOTIFICATION (EmailJS not configured)");
        // console.log(`To: ${toName} <${toEmail}>`);
        // console.log(`Subject: ${subject}`);
        // console.log(`Message: ${message}`);
        // console.log("------------------------------------------");
        return true; 
    }

    try {
        const response = await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);
        console.log('Email successfully sent!', response.status, response.text);
        return true;
    } catch (err) {
        console.error('Failed to send email:', err);
        return false;
    }
}

// Initialize on script load
document.addEventListener('DOMContentLoaded', initEmailJS);
