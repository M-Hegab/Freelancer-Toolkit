import emailjs from '@emailjs/browser';

const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;

export const TEMPLATES = {
  cold: import.meta.env.VITE_EMAILJS_TEMPLATE_COLD,
  followup: import.meta.env.VITE_EMAILJS_TEMPLATE_FOLLOWUP,
};

export async function sendEmail(templateKey, params) {
  if (!PUBLIC_KEY || !SERVICE_ID) {
    throw new Error('EmailJS is not configured (VITE_EMAILJS_PUBLIC_KEY / VITE_EMAILJS_SERVICE_ID)');
  }
  const templateId = TEMPLATES[templateKey];
  if (!templateId) throw new Error(`Unknown EmailJS template: ${templateKey}`);
  return emailjs.send(SERVICE_ID, templateId, params, { publicKey: PUBLIC_KEY });
}
