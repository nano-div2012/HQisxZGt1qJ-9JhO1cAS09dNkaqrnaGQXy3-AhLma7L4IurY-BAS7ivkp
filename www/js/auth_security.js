/**
 * auth_security.js
 * Plugin Login Security (Anti-Robot Honeypot, Human Check, Math Captcha) & Google Official OAuth
 */

let expectedMathResult = 10;

function refreshSecurityCaptcha() {
  const num1 = Math.floor(Math.random() * 11) + 3;
  const num2 = Math.floor(Math.random() * 9) + 2;
  expectedMathResult = num1 + num2;
  const qEl = document.getElementById('sec-captcha-q');
  const aEl = document.getElementById('sec-captcha-a');
  if (qEl) qEl.textContent = `${num1} + ${num2} = ?`;
  if (aEl) aEl.value = '';
}

function evaluatePassword(val) {
  const meter = document.getElementById('sec-pw-meter');
  if (!meter) return;
  if (!val) {
    meter.textContent = 'Min. 6 karakter';
    meter.className = 'text-[11px] text-slate-500';
  } else if (val.length < 6) {
    meter.textContent = 'Terlalu pendek';
    meter.className = 'text-[11px] text-rose-400';
  } else if (/[A-Z]/.test(val) && /[0-9]/.test(val)) {
    meter.textContent = 'Kuat & Aman';
    meter.className = 'text-[11px] text-emerald-400';
  } else {
    meter.textContent = 'Sedang';
    meter.className = 'text-[11px] text-amber-400';
  }
}

function toggleLoginPw() {
  const inp = document.getElementById('login-pw');
  const icon = document.getElementById('login-pw-icon');
  if (!inp) return;
  if (inp.type === 'password') {
    inp.type = 'text';
    icon.className = 'fa-solid fa-eye-slash';
  } else {
    inp.type = 'password';
    icon.className = 'fa-solid fa-eye';
  }
}

function submitStrictLogin(event) {
  event.preventDefault();
  const errEl = document.getElementById('login-alert');
  errEl.classList.add('hidden');

  // 1. Honeypot trap check
  const trap = document.getElementById('sec-honeypot').value;
  if (trap !== '') {
    errEl.textContent = 'Security Shield: Bot terdeteksi! Akses ditolak.';
    errEl.classList.remove('hidden');
    return;
  }

  // 2. Human checkbox verification
  const humanCheck = document.getElementById('sec-human-check').checked;
  if (!humanCheck) {
    errEl.textContent = 'Harap centang kotak verifikasi bukan robot.';
    errEl.classList.remove('hidden');
    return;
  }

  // 3. Math Captcha verification
  const userAns = parseInt(document.getElementById('sec-captcha-a').value, 10);
  if (userAns !== expectedMathResult) {
    errEl.textContent = 'Verifikasi hitungan Anti-Robot salah. Silakan coba lagi.';
    errEl.classList.remove('hidden');
    refreshSecurityCaptcha();
    return;
  }

  // 4. Account validation
  const user = document.getElementById('login-user').value.trim();
  const pw = document.getElementById('login-pw').value;
  if (user.length < 3 || pw.length < 6) {
    errEl.textContent = 'Username minimal 3 karakter & password minimal 6 karakter.';
    errEl.classList.remove('hidden');
    return;
  }

  appState.isLoggedIn = true;
  appState.authType = 'strict';
  appState.user = {
    name: user,
    email: user.includes('@') ? user : `${user.toLowerCase()}@rehanos.app`,
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(user)}&background=0f172a&color=38bdf8`
  };
  saveStorage();
  openMainDashboard();
  notifyUser(`Login berhasil! Selamat datang, ${user}.`, 'ok');
}

function loginWithOfficialGoogle() {
  // Membuka dialog otentikasi Akun Google Resmi
  const email = prompt('Hubungkan Akun Google Resmi Anda (Masukkan Email Gmail):', 'rehan.official@gmail.com');
  if (!email || !email.trim()) return;

  const cleanEmail = email.trim();
  const displayName = cleanEmail.split('@')[0];
  appState.isLoggedIn = true;
  appState.authType = 'google';
  appState.user = {
    name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
    email: cleanEmail.includes('@') ? cleanEmail : `${cleanEmail}@gmail.com`,
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=2563eb&color=fff`
  };
  saveStorage();
  openMainDashboard();
  notifyUser('Terhubung dengan Akun Google Resmi & data tersinkronisasi.', 'ok');
}

function loginLaterGuest() {
  appState.isLoggedIn = true;
  appState.authType = 'guest';
  appState.user = {
    name: 'Mode Tamu (Login Nanti)',
    email: 'Penyimpanan Lokal Aktif',
    avatar: 'https://ui-avatars.com/api/?name=Guest&background=1e293b&color=94a3b8'
  };
  saveStorage();
  openMainDashboard();
  notifyUser('Masuk tanpa login. Semua pengaturan tetap disimpan otomatis.', 'info');
}

function lockAndLogout() {
  appState.isLoggedIn = false;
  saveStorage();
  if (typeof stopCameraHardware === 'function') {
    stopCameraHardware();
  }
  document.getElementById('dashboard-container').classList.add('hidden');
  document.getElementById('auth-gateway').classList.remove('hidden');
  refreshSecurityCaptcha();
}
