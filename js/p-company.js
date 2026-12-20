/* LET THERE BE — company pages: contact form and job application form.
   Same behaviour as the original site (js/main.js): posts JSON to /api/contact and /api/apply with the
   honeypot value and the time the form was open. Bot checking is Vercel BotID (js/botid-init.mjs),
   verified on the server in api/_protect.js. See FORMS.md. */
;(function () {
  var opened = Date.now();
  window.LTBProtect = window.LTBProtect || {
    fields: function () { return { t: Date.now() - opened }; },
    ready: function () { return true; },
    reset: function () {}
  };
})();
(function () {
  "use strict";
  var g = function (id) { return (document.getElementById(id) || {}).value || ""; };
  function post(url, payload) {
    return fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) { var e = new Error("bad"); e.data = d; e.status = r.status; throw e; } return d; }); });
  }
  function errBox(form, id) {
    var err = document.getElementById(id);
    if (!err) { err = document.createElement("p"); err.id = id; err.className = "form-error"; err.setAttribute("role", "alert"); form.appendChild(err); }
    return err;
  }

  /* ---------- CONTACT FORM -> /api/contact ---------- */
  var cform = document.getElementById("contact-form");
  if (cform) {
    /* preselect "What are you exploring?" from ?interest= */
    (function () { var p = new URLSearchParams(location.search).get("interest"); if (!p) return; var sel = document.getElementById("f-interest"); if (!sel) return;
      for (var i = 0; i < sel.options.length; i++) { var o = sel.options[i]; if ((o.value && o.value === p) || o.text.toLowerCase().indexOf(p.toLowerCase().replace(/-/g, " ")) > -1) { sel.selectedIndex = i; break; } } })();
    var showErr = function (html) { errBox(cform, "f-error").innerHTML = html; };
    cform.addEventListener("submit", function (e) {
      e.preventDefault();
      if (document.getElementById("f-hp").value) return;                  // bot filled the honeypot
      if (!window.LTBProtect || !LTBProtect.ready(cform)) { showErr("Please complete the verification check above the Send button."); return; }
      var pf = LTBProtect.fields(cform);
      var payload = { name: g("f-name"), email: g("f-email"), company: g("f-company"),
        interest: g("f-interest"), source: g("f-source"), message: g("f-msg"), hp: g("f-hp"), t: pf.t };
      var btn = cform.querySelector('[type="submit"]'); var orig = btn ? btn.textContent : "";
      if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }
      post("/api/contact", payload)
        .then(function () {
          cform.innerHTML = '<div class="form-thanks"><h3>Thank you. We’ll be in touch.</h3><p>Your message is on its way to our team.</p></div>';
        })
        .catch(function (e) {
          if (btn) { btn.disabled = false; btn.textContent = orig; }
          if (window.LTBProtect) LTBProtect.reset(cform);
          if (e && (e.status === 400 || e.status === 403) && e.data && e.data.error) { showErr(e.data.error); return; }
          showErr('We couldn’t send your message just now. Please email us directly at <a href="mailto:alex@lettherebe.com">alex@lettherebe.com</a> and we’ll get right back to you.');
        });
    });
  }

  /* ---------- JOB APPLICATION FORM -> /api/apply (with resume upload) ---------- */
  var aform = document.getElementById("apply-form");
  if (aform) {
    var abtn = aform.querySelector('[type="submit"]'); var aorig = abtn ? abtn.textContent : "";
    var fail = function (msg) { if (abtn) { abtn.disabled = false; abtn.textContent = aorig; } errBox(aform, "a-error").innerHTML = msg; };
    var send = function (payload) {
      if (abtn) { abtn.disabled = true; abtn.textContent = "Sending…"; }
      post("/api/apply", payload)
        .then(function () { aform.innerHTML = '<div class="form-thanks"><h3>Thanks. Your application is in.</h3><p>We review every submission and will reach out if there’s a fit.</p></div>'; })
        .catch(function (e) {
          if (window.LTBProtect) LTBProtect.reset(aform);
          if (e && (e.status === 400 || e.status === 403) && e.data && e.data.error) { fail(e.data.error); return; }
          fail('We couldn’t submit just now. Please email your application to <a href="mailto:shivaya@lettherebe.com">shivaya@lettherebe.com</a>.');
        });
    };
    var fi = document.getElementById("a-resume-file"), fname = document.getElementById("a-resume-name");
    if (fi && fname) fi.addEventListener("change", function () { fname.textContent = fi.files && fi.files[0] ? fi.files[0].name : fname.getAttribute("data-empty"); });
    aform.addEventListener("submit", function (e) {
      e.preventDefault();
      if ((document.getElementById("a-hp") || {}).value) return;
      if (!window.LTBProtect || !LTBProtect.ready(aform)) { fail("Please complete the verification check above the Submit button."); return; }
      var pf = LTBProtect.fields(aform);
      var payload = { role: g("a-role"), name: g("a-name"), email: g("a-email"), phone: g("a-phone"),
        location: g("a-location"), portfolio: g("a-portfolio"), linkedin: g("a-linkedin"),
        message: g("a-msg"), hear: g("a-hear"), hp: g("a-hp"), t: pf.t };
      var file = fi && fi.files && fi.files[0];
      if (file) {
        if (file.size > 3 * 1024 * 1024) { fail('That resume is over 3&nbsp;MB. Please upload a smaller file, or email it to <a href="mailto:shivaya@lettherebe.com">shivaya@lettherebe.com</a>.'); return; }
        var reader = new FileReader();
        reader.onload = function () { payload.resumeFileName = file.name; payload.resumeFileB64 = String(reader.result).split(",")[1] || ""; send(payload); };
        reader.onerror = function () { fail('We couldn’t read that file. Try again, or email it to <a href="mailto:shivaya@lettherebe.com">shivaya@lettherebe.com</a>.'); };
        reader.readAsDataURL(file);
      } else { send(payload); }
    });
  }
})();
