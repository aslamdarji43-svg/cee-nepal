export const SUPPORT_CONTACTS = {
  whatsappDisplay: "+977 9817452019",
  whatsappRaw: "+9779817452019",
  whatsappHref:
    "https://wa.me/9779817452019?text=Hello%20CEE%20Nepal%20Support%2C%20I%20need%20assistance%20with%20the%20platform.",
  email: "aslamdarji43@gmail.com",
  mailtoHref:
    "mailto:aslamdarji43@gmail.com?subject=CEE%20Nepal%20%E2%80%94%20Student%20Support%20Request",
} as const;

export const SUPPORT_CATEGORIES = [
  { id: "login", label: "Account and login issues" },
  { id: "content", label: "Smart Notes and learning content" },
  { id: "content_mcq", label: "MCQ and PYQ corrections" },
  { id: "exam", label: "Mock exam and OMR problems" },
  { id: "technical", label: "Technical bugs" },
  { id: "other", label: "General suggestions" },
] as const;
