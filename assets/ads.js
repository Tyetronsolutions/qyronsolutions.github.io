/* QYRON Google Ads tracking and cookie choice.

   Fill the values below after you make the conversion actions in Google Ads:
   Goals > Conversions > New conversion action > Website.

   tagId: the Google tag ID, for example "AW-123456789".
   conversions: the label after the slash in "AW-123456789/AbC-D_efGh".
   Leave a value empty to turn that conversion off.

   No value here is a secret. The tag ID and labels appear in the page source on purpose.
*/
window.QYRON_ADS = {
  tagId: "",
  conversions: { form: "", call: "", message: "" }
};

(function () {
  "use strict";
  var ADS = window.QYRON_ADS || {};
  var ID = String(ADS.tagId || "").trim();
  var LABELS = ADS.conversions || {};
  var KEY = "qyron_ads_choice";
  var choice = "";
  try { choice = localStorage.getItem(KEY) || ""; } catch (e) {}

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  function send(kind) {
    var label = String(LABELS[kind] || "").trim();
    if (!ID || !label || choice !== "granted") return;
    gtag("event", "conversion", { send_to: ID + "/" + label });
  }
  /* site.js calls this only after the enquiry is stored. */
  window.qyronLead = send;

  /* Count a tap on a phone, text or WhatsApp link. */
  document.addEventListener("click", function (e) {
    var t = e.target;
    var a = t && t.closest ? t.closest("a[href]") : null;
    if (!a) return;
    var h = a.getAttribute("href") || "";
    if (/^tel:/i.test(h)) send("call");
    else if (/^sms:/i.test(h) || /wa\.me/i.test(h)) send("message");
  }, true);

  /* No tag ID yet: no banner, no requests to Google. */
  if (!ID) return;

  gtag("consent", "default", {
    ad_storage: "denied", ad_user_data: "denied",
    ad_personalization: "denied", analytics_storage: "denied"
  });
  var loaded = false;
  function loadTag() {
    if (loaded || choice !== "granted") return;
    loaded = true;
    gtag("consent", "update", {
      ad_storage: "granted", ad_user_data: "granted",
      ad_personalization: "granted", analytics_storage: "granted"
    });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ID);
    document.head.appendChild(s);
    gtag("js", new Date());
    gtag("config", ID);
  }
  if (choice === "granted") loadTag();

  function save(state) {
    choice = state;
    try { localStorage.setItem(KEY, state); } catch (e) {}
    if (state === "granted") {
      if (!loaded) loadTag();
      else gtag("consent", "update", {
        ad_storage: state, ad_user_data: state,
        ad_personalization: state, analytics_storage: state
      });
    } else if (loaded) {
      gtag("consent", "update", {
        ad_storage: state, ad_user_data: state,
        ad_personalization: state, analytics_storage: state
      });
      location.reload();
    }
  }

  var box = document.createElement("div");
  box.id = "qyronCookies";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Cookie choice");
  box.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:680px;margin:0 auto;background:#1A1D1F;color:#F2F4F3;border:1px solid #2E6B4F;border-radius:12px;padding:14px 16px;font:14px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35)";
  box.innerHTML = '<p style="margin:0 0 10px">We use Google Ads cookies to see which ad brought you here. They load only if you accept. You can say no and still use this site. <a href="index.html#contact" style="color:#7FE0AE">Privacy details</a>.</p>';

  var row = document.createElement("div");
  row.style.cssText = "display:flex;gap:8px;flex-wrap:wrap";
  function button(text, primary, state) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.style.cssText = "min-height:44px;padding:8px 18px;border-radius:8px;font:inherit;cursor:pointer;border:1px solid #5CC98F;" +
      (primary ? "background:#5CC98F;color:#0F1A14;font-weight:600;" : "background:transparent;color:#F2F4F3;");
    b.onclick = function () {
      save(state);
      box.remove();
    };
    return b;
  }
  row.appendChild(button("Accept", true, "granted"));
  row.appendChild(button("Decline", false, "denied"));
  box.appendChild(row);

  if (!choice) document.body.appendChild(box);

  /* A way to change the choice later, as UK cookie rules require. */
  var f = document.querySelector("footer");
  if (f) {
    var p = f.querySelector("p:last-of-type") || f;
    var link = document.createElement("a");
    link.href = "#";
    link.textContent = "Cookie settings";
    link.style.cssText = "color:inherit";
    link.onclick = function (e) {
      e.preventDefault();
      if (!box.isConnected) document.body.appendChild(box);
    };
    p.appendChild(document.createTextNode(" \u00b7 "));
    p.appendChild(link);
  }
})();
