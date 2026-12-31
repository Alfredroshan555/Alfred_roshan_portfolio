import { send } from "emailjs-com";

export interface ContactMessage {
  form_name: string;
  reply_to: string;
  phone_number: string;
  subject: string;
  message: string;
}

// EmailJS is called from the browser, so these are public by design.
const SERVICE_ID = "service_z3f7myd";
const TEMPLATE_ID = "template_op1437r";
const PUBLIC_KEY = "MEiNQawFFbesm3s_l";

/** Emails the site owner. Rejects if the message could not be sent. */
export const sendContactMessage = async (message: ContactMessage) => {
  await send(SERVICE_ID, TEMPLATE_ID, { ...message }, PUBLIC_KEY);
};
