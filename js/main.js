/* KRAFT — language switch, contact details, menu and work-order form. */
(function () {
  "use strict";

  var CFG = window.KRAFT_CONFIG || {};
  var DICT = window.KRAFT_I18N || {};
  var LANGS = Object.keys(DICT);
  var STORE_KEY = "kraft-lang";
  var lang = "bs";

  /* ---------- language ---------- */
  function pickLanguage() {
    var fromUrl = new URLSearchParams(location.search).get("lang");
    if (fromUrl && DICT[fromUrl]) return fromUrl;
    try {
      var saved = localStorage.getItem(STORE_KEY);
      if (saved && DICT[saved]) return saved;
    } catch (e) {}
    if (CFG.defaultLanguage && CFG.defaultLanguage !== "auto" && DICT[CFG.defaultLanguage]) {
      return CFG.defaultLanguage;
    }
    var nav = (navigator.languages || [navigator.language || ""]).map(function (l) {
      return String(l).slice(0, 2).toLowerCase();
    });
    for (var i = 0; i < nav.length; i++) {
      if (nav[i] === "hr" || nav[i] === "sr") return "bs";
      if (DICT[nav[i]]) return nav[i];
    }
    return LANGS[0] || "bs";
  }

  function t(key) {
    return (DICT[lang] && DICT[lang][key]) || (DICT.bs && DICT.bs[key]) || "";
  }

  function applyLanguage(next) {
    lang = next;
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var v = t(el.getAttribute("data-i18n"));
      if (v) el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var v = t(el.getAttribute("data-i18n-html"));
      if (v) el.innerHTML = v; // only trusted strings from i18n.js
    });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var parts = pair.split(":");
        var v = t(parts[1]);
        if (v) el.setAttribute(parts[0], v);
      });
    });
    document.title = t("meta.title") || document.title;

    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
    var stampWord = document.getElementById("stamp-word");
    if (stampWord) stampWord.textContent = t("form.stamp");

    updateWhatsAppLinks();
    clearErrors();
    resetFormState();
    try { localStorage.setItem(STORE_KEY, lang); } catch (e) {}
  }

  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () { applyLanguage(b.getAttribute("data-lang")); });
  });

  /* ---------- contact details from config ---------- */
  function digits(s) { return String(s || "").replace(/[^\d+]/g, ""); }

  document.querySelectorAll('[data-config="phone"]').forEach(function (el) {
    if (!CFG.phone) return;
    el.textContent = CFG.phone;
    el.setAttribute("href", "tel:" + digits(CFG.phone));
  });
  document.querySelectorAll('[data-config="email"]').forEach(function (el) {
    if (!CFG.email) return;
    el.textContent = CFG.email;
    el.setAttribute("href", "mailto:" + CFG.email);
  });
  document.querySelectorAll('[data-config="address"]').forEach(function (el) {
    if (CFG.address) el.textContent = CFG.address;
  });

  /* ---------- WhatsApp ---------- */
  var waNumber = String(CFG.whatsapp || "").replace(/\D/g, "");
  var waFloat = document.getElementById("wa-float");
  var waBtn = document.getElementById("wa-btn");

  function waLink(text) {
    return "https://wa.me/" + waNumber + "?text=" + encodeURIComponent(text);
  }
  function updateWhatsAppLinks() {
    if (waFloat && waNumber) waFloat.href = waLink(t("wa.greeting"));
  }
  if (!waNumber) {
    if (waFloat) waFloat.hidden = true;
    if (waBtn) waBtn.hidden = true;
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("menu-open")) {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  /* ---------- header shadow on scroll ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- work-order form ---------- */
  var form = document.getElementById("order-form");
  var statusEl = document.getElementById("form-status");
  var submitBtn = document.getElementById("submit-btn");
  var stamp = document.getElementById("stamp");
  var ticketNo = document.getElementById("ticket-no");

  function newTicketNumber() {
    var d = new Date();
    var n = String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") +
      "-" + String(Math.floor(Math.random() * 900) + 100);
    if (ticketNo) ticketNo.textContent = n;
    return n;
  }
  newTicketNumber();

  var dateInput = document.getElementById("f-date");
  if (dateInput) {
    var today = new Date();
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    dateInput.min = today.toISOString().slice(0, 10);
  }

  var rules = [
    { name: "name", msg: "form.errName", test: function (v) { return v.trim().length > 1; } },
    { name: "phone", msg: "form.errPhone", test: function (v) { return v.replace(/\D/g, "").length >= 6; } },
    { name: "message", msg: "form.errMessage", test: function (v) { return v.trim().length > 3; } }
  ];

  function setError(name, msg) {
    var input = form.elements[name];
    var out = form.querySelector('[data-error-for="' + name + '"]');
    if (out) out.textContent = msg || "";
    if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
  }
  function clearErrors() {
    if (!form) return;
    rules.forEach(function (r) { setError(r.name); });
  }
  function validate() {
    var firstBad = null;
    rules.forEach(function (r) {
      var ok = r.test(form.elements[r.name].value || "");
      setError(r.name, ok ? "" : t(r.msg));
      if (!ok && !firstBad) firstBad = form.elements[r.name];
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }
  if (form) {
    rules.forEach(function (r) {
      form.elements[r.name].addEventListener("input", function () { setError(r.name); });
    });
  }

  function collect() {
    return {
      ticket: ticketNo ? ticketNo.textContent : "",
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      email: form.elements.email.value.trim(),
      service: form.elements.service.value,
      date: form.elements.date.value,
      message: form.elements.message.value.trim()
    };
  }

  function showStatus(text, kind) {
    statusEl.textContent = text;
    statusEl.className = "form-status" + (kind ? " is-" + kind : "");
  }

  function send(data) {
    var provider = CFG.formProvider || "demo";

    if (provider === "formsubmit" && CFG.formsubmit && CFG.formsubmit.email) {
      return fetch("https://formsubmit.co/ajax/" + encodeURIComponent(CFG.formsubmit.email), {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(Object.assign({
          _subject: t("form.ticket") + " " + data.ticket,
          _template: "table",
          _captcha: "false"
        }, data))
      }).then(function (r) {
        if (!r.ok) throw new Error("FormSubmit " + r.status);
        return "sent";
      });
    }

    if (provider === "emailjs" && CFG.emailjs && CFG.emailjs.publicKey) {
      return fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: CFG.emailjs.serviceId,
          template_id: CFG.emailjs.templateId,
          user_id: CFG.emailjs.publicKey,
          template_params: data
        })
      }).then(function (r) {
        if (!r.ok) throw new Error("EmailJS " + r.status);
        return "sent";
      });
    }

    return new Promise(function (resolve) { setTimeout(function () { resolve("demo"); }, 700); });
  }

  function resetFormState() {
    if (statusEl) showStatus("");
    if (stamp) stamp.classList.remove("is-on");
  }

  function stampIt() {
    if (!stamp) return;
    stamp.classList.remove("is-on");
    void stamp.offsetWidth; // restart the animation
    stamp.classList.add("is-on");
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.elements._honey.value) return; // bot
      if (!validate()) return;

      submitBtn.disabled = true;
      showStatus(t("form.sending"));

      send(collect())
        .then(function (result) {
          stampIt();
          showStatus(result === "demo" ? t("form.sentDemo") : t("form.sent"), "ok");
          form.reset();
          setTimeout(newTicketNumber, 2500);
        })
        .catch(function () {
          showStatus(t("form.failed"), "error");
        })
        .then(function () { submitBtn.disabled = false; });
    });
  }

  if (waBtn) {
    waBtn.addEventListener("click", function () {
      var d = collect();
      var lines = [t("wa.intro") + " " + d.ticket + "."];
      if (d.name) lines.push(t("form.name") + ": " + d.name);
      if (d.phone) lines.push(t("form.phone") + ": " + d.phone);
      if (d.service) lines.push(t("form.service") + ": " + d.service);
      if (d.date) lines.push(t("form.date") + ": " + d.date);
      if (d.message) lines.push(t("form.message") + " " + d.message);
      window.open(waLink(lines.join("\n")), "_blank", "noopener");
    });
  }

  /* ---------- misc ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  applyLanguage(pickLanguage());
})();
