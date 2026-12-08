/* ------------------------------------------------------------------
   KRAFT — site settings
   This is the only file most people need to edit (plus the texts in
   js/i18n.js). Everything here is optional; empty values are skipped.
------------------------------------------------------------------ */
window.KRAFT_CONFIG = {
  /* Contact details shown on the page */
  phone: "+387 61 000 000",          // shown as written; the link uses digits only
  email: "info@example.com",
  address: "Glavna ulica 12, 75000 Tuzla",

  /* WhatsApp number in international format, digits only (no +, no spaces).
     Leave empty to hide every WhatsApp button. */
  whatsapp: "38761000000",

  /* Default language when the visitor has not picked one: "bs", "en" or "de".
     Set to "auto" to follow the visitor's browser language. */
  defaultLanguage: "auto",

  /* How the work-order form is sent.
     "demo"       — nothing is sent; the form only shows the success state.
     "formsubmit" — free, no account: https://formsubmit.co
                    Put your e-mail (or the random ID FormSubmit gives you) below.
     "emailjs"    — https://www.emailjs.com: fill in the three IDs below. */
  formProvider: "demo",

  formsubmit: {
    email: "" // e.g. "you@yourbusiness.com"
  },

  emailjs: {
    publicKey: "",
    serviceId: "",
    templateId: ""
    /* The template receives: name, phone, email, service, date, message, ticket */
  }
};
