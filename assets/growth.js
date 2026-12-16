/* Tyetron optional aggregate page views. No identifiers or page URLs are sent. */
(function () {
  "use strict";
  var pages = {"/":"home","/index.html":"home","/ai-for-restaurants.html":"restaurants","/ai-for-salons.html":"salons","/ai-for-small-businesses.html":"small-businesses","/free-business-profile.html":"profiles"};
  var page = pages[location.pathname];
  if (!page) return;
  var key = "tyetron_growth_choice", sent = false, choice = "";
  try { choice = localStorage.getItem(key) || ""; } catch (_) {}
  function send() {
    if (sent || choice !== "yes") return;
    sent = true;
    var params = new URLSearchParams(location.search);
    function label(k) { var v = params.get(k) || ""; return /^[a-zA-Z0-9_-]{1,60}$/.test(v) ? v : ""; }
    fetch("https://app.tyetron.co.uk/api/growth/view", {
      method:"POST", headers:{"Content-Type":"text/plain;charset=UTF-8"},
      credentials:"omit", keepalive:true,
      body:JSON.stringify({consent:true,page:page,source:label("utm_source") || "direct",campaign:label("utm_campaign"),partner:label("ref")})
    }).catch(function () {});
  }
  function show() {
    if (document.getElementById("tyetron-growth-choice")) return;
    var box = document.createElement("aside");
    box.id = "tyetron-growth-choice";
    box.setAttribute("aria-label","Optional traffic measurement");
    box.style.cssText = "position:fixed;bottom:12px;left:12px;right:12px;max-width:560px;margin:auto;padding:16px;background:#101827;color:#eef5f2;border:1px solid #70e1b0;border-radius:12px;z-index:9998;font:15px/1.5 system-ui;box-shadow:0 4px 24px #0005";
    var p = document.createElement("p");
    p.textContent = "May Tyetron count this page view and its campaign source to improve our website? No analytics identifier is sent. You can decline and still use the site.";
    box.appendChild(p);
    function button(text, value) {
      var b = document.createElement("button"); b.type="button"; b.textContent=text;
      b.style.cssText="padding:9px 15px;margin:3px;border-radius:7px;border:1px solid #70e1b0;background:#18332d;color:#fff;cursor:pointer";
      b.onclick=function(){ choice=value; try{localStorage.setItem(key,value);}catch(_){} box.remove(); send(); };
      box.appendChild(b);
    }
    button("Allow measurement","yes"); button("Decline","no"); document.body.appendChild(box);
  }
  function init() {
    if (choice === "yes") send(); else if (!choice) show();
    var footer=document.querySelector("footer");
    if (footer) {
      var link=document.createElement("button"); link.type="button"; link.textContent="Traffic privacy settings";
      link.style.cssText="background:none;border:0;color:#70e1b0;text-decoration:underline;cursor:pointer;margin:8px";
      link.onclick=show; footer.appendChild(link);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",init); else init();
})();