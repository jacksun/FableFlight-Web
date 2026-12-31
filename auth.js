/*
 * FableFlight — local login
 * Accounts stay on this device (localStorage). Passwords are stored as
 * PBKDF2-SHA-256 hashes, never in plain text.
 */
(function () {
  "use strict";

  var ACCOUNTS_KEY = "ff_accounts_v1";
  var SESSION_KEY = "ff_session_v1";
  var ITERATIONS = 120000;
  var USER_RE = /^[A-Za-z0-9_-]{3,24}$/;

  function $(id) { return document.getElementById(id); }

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function bytesToB64(buf) {
    var bytes = new Uint8Array(buf);
    var s = "";
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s);
  }

  function b64ToBytes(b64) {
    var s = atob(b64);
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }

  function randomBytes(n) {
    var out = new Uint8Array(n);
    crypto.getRandomValues(out);
    return out;
  }

  async function hashPassword(password, saltBytes, iterations) {
    var key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveBits"]
    );
    var bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: saltBytes, iterations: iterations, hash: "SHA-256" },
      key,
      256
    );
    return bytesToB64(bits);
  }

  function accounts() { return readJson(ACCOUNTS_KEY, {}); }
  function saveAccounts(map) { writeJson(ACCOUNTS_KEY, map); }

  function currentSession() {
    var s = readJson(SESSION_KEY, null);
    if (!s || !s.username || !s.token) return null;
    var acc = accounts()[String(s.username).toLowerCase()];
    if (!acc || acc.sessionToken !== s.token) return null;
    return { username: acc.username };
  }

  function setSession(username, token) {
    writeJson(SESSION_KEY, { username: username, token: token, at: Date.now() });
  }

  function clearSession() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  function injectCss() {
    if ($("ffAuthCss")) return;
    var style = document.createElement("style");
    style.id = "ffAuthCss";
    style.textContent = [
      "#ffAuth{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;",
      "padding:20px;background:radial-gradient(120% 90% at 50% 0%,rgba(22,40,63,.96),rgba(6,16,30,.98));",
      "font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#f4f9ff;",
      "-webkit-user-select:text;user-select:text;touch-action:manipulation}",
      "#ffAuth.hidden{display:none!important}",
      "#ffAuth .card{width:min(420px,100%);background:rgba(12,32,54,.94);border:1px solid rgba(255,255,255,.16);",
      "border-radius:20px;padding:26px 24px 22px;box-shadow:0 18px 50px rgba(0,15,35,.5)}",
      "#ffAuth h1{margin:0;font-size:32px;letter-spacing:-.02em}",
      "#ffAuth h1 span{color:#ffb703}",
      "#ffAuth .lead{margin:8px 0 18px;color:#b9d2e8;font-size:14.5px;line-height:1.45}",
      "#ffAuth .tabs{display:flex;gap:8px;margin-bottom:16px}",
      "#ffAuth .tabs button{flex:1;padding:10px;border:0;border-radius:11px;background:rgba(255,255,255,.08);",
      "color:#dbe9f7;font:inherit;font-weight:700;cursor:pointer}",
      "#ffAuth .tabs button.sel{background:#ffb703;color:#231600}",
      "#ffAuth label{display:block;font-size:12.5px;font-weight:700;color:#dcecfb;margin:10px 0 6px}",
      "#ffAuth input{width:100%;box-sizing:border-box;background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.16);",
      "border-radius:11px;padding:12px 13px;color:#fff;font:inherit;font-size:15px}",
      "#ffAuth .err{min-height:20px;margin:10px 0 0;color:#ffb4a8;font-size:13.5px;line-height:1.4}",
      "#ffAuth .go{width:100%;margin-top:14px;padding:13px;border:0;border-radius:13px;",
      "background:linear-gradient(180deg,#ffc61a,#f59e0b);color:#231600;font:inherit;font-size:16px;font-weight:800;cursor:pointer}",
      "#ffAuth .note{margin:12px 0 0;color:#8eacc8;font-size:12px;line-height:1.45}",
      "#ffAccount{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:2px;",
      "background:rgba(10,26,44,.80);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:8px 12px}",
      "#ffAccount b{font-size:14px}",
      "#ffAccount button,#ffLogoutPanel{background:rgba(255,255,255,.12);border:0;border-radius:10px;",
      "padding:7px 12px;color:#fff;font:inherit;font-weight:700;cursor:pointer}",
      "#ffClassicAccount{position:fixed;top:12px;left:12px;z-index:35;display:flex;align-items:center;gap:10px;",
      "padding:8px 12px;border-radius:14px;border:2px solid rgba(255,255,255,.35);background:rgba(10,18,32,.55);color:#fff}",
      "#ffClassicAccount button{background:rgba(255,255,255,.12);border:0;border-radius:10px;padding:6px 10px;",
      "color:#fff;font:inherit;font-weight:700;cursor:pointer}"
    ].join("");
    document.head.appendChild(style);
  }

  function injectOverlay() {
    if ($("ffAuth")) return;
    var wrap = document.createElement("div");
    wrap.id = "ffAuth";
    wrap.innerHTML =
      '<div class="card">' +
      '<h1>Fable<span>Flight</span></h1>' +
      '<p class="lead">Sign in to open the flight menus.</p>' +
      '<div class="tabs">' +
      '<button type="button" id="ffTabLogin" class="sel">Sign in</button>' +
      '<button type="button" id="ffTabRegister">Create account</button>' +
      "</div>" +
      '<form id="ffAuthForm" autocomplete="on">' +
      '<label for="ffUser">Username</label>' +
      '<input id="ffUser" name="username" maxlength="24" autocomplete="username" required>' +
      '<label for="ffPass">Password</label>' +
      '<input id="ffPass" name="password" type="password" maxlength="72" autocomplete="current-password" required>' +
      '<div id="ffPass2Wrap" hidden>' +
      '<label for="ffPass2">Confirm password</label>' +
      '<input id="ffPass2" name="password2" type="password" maxlength="72" autocomplete="new-password">' +
      "</div>" +
      '<p class="err" id="ffAuthErr"></p>' +
      '<button class="go" id="ffAuthGo" type="submit">Sign in</button>' +
      "</form>" +
      '<p class="note">Accounts are stored only on this device. There is no online server for sign-in.</p>' +
      "</div>";
    document.body.appendChild(wrap);
  }

  function injectAccountUi() {
    var user = currentSession();
    var menuLeft = $("menuLeft");
    if (menuLeft && !$("ffAccount")) {
      var bar = document.createElement("div");
      bar.id = "ffAccount";
      bar.innerHTML = "<span>Signed in as <b id=\"ffAccountName\"></b></span><button type=\"button\" id=\"ffLogout\">Sign out</button>";
      var brand = menuLeft.querySelector(".brand");
      if (brand && brand.nextSibling) menuLeft.insertBefore(bar, brand.nextSibling);
      else menuLeft.insertBefore(bar, menuLeft.firstChild);
    }
    if ($("ffAccountName") && user) $("ffAccountName").textContent = user.username;
    if ($("ffAccount")) $("ffAccount").style.display = user ? "flex" : "none";

    var tabVol = $("tab-vol");
    if (tabVol && !$("ffLogoutPanel")) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pbtn";
      btn.id = "ffLogoutPanel";
      btn.innerHTML = "Sign out<small>Leave this account on this device</small>";
      tabVol.appendChild(btn);
    }

    if (!$("menuLeft") && !$("ffClassicAccount")) {
      var chip = document.createElement("div");
      chip.id = "ffClassicAccount";
      chip.innerHTML = "<span id=\"ffClassicName\"></span><button type=\"button\" id=\"ffClassicLogout\">Sign out</button>";
      document.body.appendChild(chip);
    }
    if ($("ffClassicName") && user) $("ffClassicName").textContent = user.username;
    if ($("ffClassicAccount")) $("ffClassicAccount").style.display = user ? "flex" : "none";
  }

  var mode = "login";
  var waiters = [];

  function setMode(next) {
    mode = next;
    $("ffTabLogin").classList.toggle("sel", mode === "login");
    $("ffTabRegister").classList.toggle("sel", mode === "register");
    $("ffPass2Wrap").hidden = mode !== "register";
    $("ffAuthGo").textContent = mode === "login" ? "Sign in" : "Create account";
    $("ffPass").autocomplete = mode === "login" ? "current-password" : "new-password";
    $("ffAuthErr").textContent = "";
  }

  function showOverlay(show) {
    var el = $("ffAuth");
    if (el) el.classList.toggle("hidden", !show);
    document.documentElement.classList.toggle("ff-locked", !!show);
  }

  function notify() {
    var user = currentSession();
    injectAccountUi();
    showOverlay(!user);
    waiters.splice(0).forEach(function (fn) { fn(user); });
    if (user) {
      document.dispatchEvent(new CustomEvent("fable-auth", { detail: user }));
    }
  }

  async function register(username, password, password2) {
    if (!crypto.subtle) throw new Error("This browser cannot store a secure password hash.");
    if (!USER_RE.test(username)) throw new Error("Use 3–24 letters, numbers, _ or - for the username.");
    if (password.length < 8) throw new Error("Password must be at least 8 characters.");
    if (password !== password2) throw new Error("The two passwords do not match.");
    var map = accounts();
    var key = username.toLowerCase();
    if (map[key]) throw new Error("That username is already taken on this device.");
    var salt = randomBytes(16);
    var token = bytesToB64(randomBytes(24));
    map[key] = {
      username: username,
      salt: bytesToB64(salt),
      hash: await hashPassword(password, salt, ITERATIONS),
      iterations: ITERATIONS,
      sessionToken: token
    };
    saveAccounts(map);
    setSession(username, token);
  }

  async function login(username, password) {
    if (!crypto.subtle) throw new Error("This browser cannot check a secure password hash.");
    var map = accounts();
    var acc = map[username.toLowerCase()];
    if (!acc) throw new Error("Unknown username or password.");
    var hash = await hashPassword(password, b64ToBytes(acc.salt), acc.iterations || ITERATIONS);
    if (hash !== acc.hash) throw new Error("Unknown username or password.");
    var token = bytesToB64(randomBytes(24));
    acc.sessionToken = token;
    map[username.toLowerCase()] = acc;
    saveAccounts(map);
    setSession(acc.username, token);
  }

  function logout() {
    var s = currentSession();
    if (s) {
      var map = accounts();
      var acc = map[s.username.toLowerCase()];
      if (acc) {
        acc.sessionToken = "";
        map[s.username.toLowerCase()] = acc;
        saveAccounts(map);
      }
    }
    clearSession();
    if ($("ffPass")) $("ffPass").value = "";
    if ($("ffPass2")) $("ffPass2").value = "";
    setMode("login");
    notify();
    if ($("menu") && typeof window.FableAuthOnLogout === "function") window.FableAuthOnLogout();
  }

  function bind() {
    $("ffTabLogin").onclick = function () { setMode("login"); };
    $("ffTabRegister").onclick = function () { setMode("register"); };
    $("ffAuthForm").onsubmit = async function (e) {
      e.preventDefault();
      $("ffAuthErr").textContent = "";
      $("ffAuthGo").disabled = true;
      try {
        var username = $("ffUser").value.trim();
        var password = $("ffPass").value;
        if (mode === "register") await register(username, password, $("ffPass2").value);
        else await login(username, password);
        $("ffPass").value = "";
        $("ffPass2").value = "";
        notify();
      } catch (err) {
        $("ffAuthErr").textContent = err && err.message ? err.message : String(err);
      }
      $("ffAuthGo").disabled = false;
    };
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t) return;
      if (t.id === "ffLogout" || t.id === "ffLogoutPanel" || t.id === "ffClassicLogout") logout();
    });
  }

  function boot() {
    injectCss();
    injectOverlay();
    bind();
    setMode("login");
    notify();
  }

  window.FableAuth = {
    user: currentSession,
    isLoggedIn: function () { return !!currentSession(); },
    logout: logout,
    whenReady: function (fn) {
      if (currentSession()) fn(currentSession());
      else waiters.push(fn);
    }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
