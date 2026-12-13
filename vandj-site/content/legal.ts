// [[LEGAL]] Starter templates only. Have these reviewed by a qualified attorney before launch.
import { site } from "@/lib/site";

export type LegalDoc = { slug: string; title: string; description: string; updated: string; sections: { h: string; p: string[] }[] };
const updated = "2026-12-12";
const contact = `${site.name}, ${site.city}, ${site.regionName}. Email ${site.email} or call ${site.phoneDisplay}.`;

export const legalDocs: LegalDoc[] = [
  {
    slug: "privacy", title: "Privacy Policy", updated,
    description: "How V and J Web Design and Hosting collects, uses and protects your information.",
    sections: [
      { h: "Information we collect", p: ["When you contact us, request a quote, use our price calculator or buy a hosting plan, we collect the details you provide, such as your name, email address, phone number, company and project information.", "We also collect basic technical information when you visit, such as pages viewed, browser type and the website that referred you. If you accept analytics cookies, we use analytics tools to understand how the site is used."] },
      { h: "How we use it", p: ["We use your information to respond to you, prepare quotes, deliver the services you buy, send service-related messages and improve our website. If you separately opt in, we also use the selected email or mobile number for marketing communications. We do not sell your personal information."] },
      { h: "Who we share it with", p: ["We share information only with service providers that help us run our business, such as our payment processor (Stripe), email and text-message delivery providers, and analytics provider, and only as needed to provide their service. We may disclose information if required by law.", "No mobile information, text messaging originator opt-in data, or consent information will be shared with or sold to third parties or affiliates for their own marketing or promotional purposes."] },
      { h: "Payments", p: ["Card payments are processed by Stripe. We never see or store your full card number."] },
      { h: "Cookies", p: ["We use essential cookies to make the site work. Analytics cookies are only set if you accept them. You can change your choice at any time by clearing your browser's site data."] },
      { h: "Keeping your data safe", p: ["We use encryption in transit, access controls and reputable providers to protect your information. We keep it only as long as needed for the purposes above or as required by law."] },
      { h: "Your choices", p: ["You can ask us to access, correct or delete your personal information by contacting us. You can unsubscribe from email or SMS marketing at any time through our Communication Preferences page. For SMS, reply STOP to unsubscribe or HELP for help."] },
      { h: "Contact", p: [contact] },
    ],
  },
  {
    slug: "messaging-terms", title: "SMS & Email Messaging Terms", updated,
    description: "Terms for optional marketing communications from V and J Web Design and Hosting.",
    sections: [
      { h: "Program", p: [`${site.name} may send optional promotional offers, service news and related marketing by email or SMS only through the channels you select. Consent is not a condition of purchase.`] },
      { h: "Message frequency and charges", p: ["Message frequency varies. Message and data rates may apply to SMS or MMS messages according to your mobile plan."] },
      { h: "Opt out and help", p: ["Reply STOP to any text message to unsubscribe from SMS. Reply START to resubscribe and HELP for help. You may also use the Communication Preferences page to stop SMS or email marketing. Opt-out requests apply immediately in our system."] },
      { h: "Delivery", p: ["Wireless carriers are not liable for delayed or undelivered messages. Delivery is subject to network and provider availability."] },
      { h: "Privacy", p: ["Our Privacy Policy explains how we collect, use and protect contact information and consent records. Mobile opt-in and consent information is not sold or shared with third parties for their own marketing."] },
      { h: "Support", p: [contact] },
    ],
  },
  {
    slug: "terms", title: "Terms of Service", updated,
    description: "The terms that apply when you use our website and services.",
    sections: [
      { h: "Using this website", p: ["By using this website you agree to these terms. Information on this site is provided for general purposes and may change without notice."] },
      { h: "Estimates and quotes", p: ["Prices shown by our online price calculator are estimates only and are not an offer or a binding quote. Final pricing is confirmed in a written quote after a consultation. Written quotes are valid for 30 days unless stated otherwise."] },
      { h: "Projects", p: ["Development projects are governed by the written quote or agreement for that project, including scope, schedule, payment terms and ownership. Unless otherwise agreed, a 50% deposit is required to begin work, with the balance due at completion."] },
      { h: "Ownership", p: ["Once a project is paid in full, you own the final deliverables created specifically for you. Third-party software, fonts, plugins and stock assets remain subject to their own licenses."] },
      { h: "Limitation of liability", p: ["To the extent permitted by law, our liability for any claim relating to our services is limited to the amount you paid us for the service giving rise to the claim."] },
      { h: "Governing law", p: ["These terms are governed by the laws of the State of Maryland."] },
      { h: "Contact", p: [contact] },
    ],
  },
  {
    slug: "hosting-terms", title: "Hosting Terms & Service Level", updated,
    description: "Terms for web hosting, email, backup and storage services.",
    sections: [
      { h: "Where the full terms live", p: [`Web hosting, VPS, semi-dedicated and domain services are ordered through our hosting store at ${site.hostingStoreUrl}. Those services are governed by the Terms of Service, service level guarantees and policies published on the store (${site.hostingStoreUrl}/terms-of-service/), which you accept when you order.`] },
      { h: "Uptime and support", p: [`Hosting plans carry a 99.9% uptime guarantee and 24/7 technical support, as described on the store's Service Guarantees page (${site.hostingStoreUrl}/service-level-warranties/).`] },
      { h: "Backups", p: ["Backups are provided according to your plan as a safety measure. We recommend keeping your own copies of important data as well."] },
      { h: "Your responsibilities", p: ["You are responsible for the content you host, keeping account passwords secure and following the acceptable use rules in the store's terms of service."] },
      { h: "Contact", p: [contact] },
    ],
  },
  {
    slug: "acceptable-use", title: "Acceptable Use Policy", updated,
    description: "What is and is not allowed on V and J hosting services.",
    sections: [
      { h: "Hosting services", p: [`Acceptable use of our hosting services is governed by the terms of service on our hosting store (${site.hostingStoreUrl}/terms-of-service/). In short: no illegal activity, malware, phishing, spam, copyright infringement or harassment.`] },
      { h: "Not allowed", p: ["You may not use our services for illegal activity, malware, phishing, spam, copyright infringement, harassment, or anything that harms our network or other customers."] },
      { h: "Resource use", p: ["Plans are intended for normal business websites and email. Activity that seriously affects server performance for other customers may be limited, and we will contact you about upgrade options."] },
      { h: "Enforcement", p: ["We may suspend services that violate this policy, and will notify you whenever possible."] },
      { h: "Reporting abuse", p: [`Report abuse to ${site.email}.`] },
    ],
  },
  {
    slug: "refund-policy", title: "Refund Policy", updated,
    description: "Refunds for hosting plans and development deposits.",
    sections: [
      { h: "Hosting plans", p: [`Shared and semi-dedicated hosting plans start with a 30-day free trial. Refunds for hosting, domains and other services bought on our hosting store follow the money-back guarantee and cancellation policy published there (${site.hostingStoreUrl}/terms-of-service/). Domain registrations are generally non-refundable.`] },
      { h: "Development projects", p: ["Deposits cover planning and work scheduled for your project. Refunds for development work are handled according to the terms in your written quote or agreement."] },
      { h: "How to request a refund", p: [contact] },
    ],
  },
  {
    slug: "accessibility", title: "Accessibility Statement", updated,
    description: "Our commitment to an accessible website.",
    sections: [
      { h: "Our commitment", p: ["We want everyone to be able to use this website. We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA."] },
      { h: "What we do", p: ["We use semantic markup, keyboard-accessible navigation, visible focus styles, sufficient color contrast, text alternatives for images and support for reduced motion."] },
      { h: "Feedback", p: [`If you have trouble using any part of this site, please let us know and we will help. ${contact}`] },
    ],
  },
];

export const legalBySlug = (slug: string) => legalDocs.find((d) => d.slug === slug);
