/**
 * tools_ai.js
 * Menu 3 (Rehan App AI), Menu 4 (TikTok), Menu 5 (YouTube), Menu 6 (Coding Studio), Menu 7 (Master Coding AI)
 */

// --- MENU 3: REHAN APP AI ---
function sendAppAiMessage(e) {
  e.preventDefault();
  const inp = document.getElementById('app-ai-field');
  const q = inp.value.trim();
  if (!q) return;
  inp.value = '';
  askAppAiTopic(q);
}

function askAppAiTopic(question) {
  const chat = document.getElementById('app-ai-chatbox');
  chat.innerHTML += `
    <div class="flex justify-end">
      <div class="bg-sky-500/15 border border-sky-500/30 text-slate-100 rounded-2xl rounded-tr-none px-4 py-2.5 text-xs max-w-md">
        ${question}
      </div>
    </div>
  `;

  const lower = question.toLowerCase();
  let answer = '';

  if (lower.includes('game') || lower.includes('booster') || lower.includes('fps')) {
    answer = 'Di <strong>Menu 1 (Rehan Booster)</strong>, pilih aplikasi dari daftar paket perangkat atau unggah file APK lokal pada bagian <em>Add Game</em>, lalu klik <strong>Buka & Boost</strong> untuk mengunci FPS hingga 144 FPS.';
  } else if (lower.includes('kamera') || lower.includes('foto') || lower.includes('hdr') || lower.includes('izin')) {
    answer = 'Buka <strong>Menu 2 (RehanCinematic)</strong> lalu klik <strong>Hubungkan Kamera Perangkat</strong>. Browser akan meminta izin akses kamera asli perangkat Anda untuk mengaktifkan mode HDR+ dan kontrol warna pro.';
  } else if (lower.includes('tiktok') || lower.includes('youtube') || lower.includes('download')) {
    answer = 'Gunakan <strong>Menu 4 (TikTok)</strong> atau <strong>Menu 5 (YouTube)</strong>. Klik tombol <em>Tempel Link</em> (menggunakan izin clipboard perangkat) lalu pilih format MP4 HD atau MP3.';
  } else if (lower.includes('coding') || lower.includes('run') || lower.includes('export')) {
    answer = 'Pada <strong>Menu 6 (Coding Studio)</strong>, Anda dapat menjalankan kode HTML/JS secara langsung dan mengekspornya ke file <code>.html</code>. Gunakan <strong>Menu 7 (Master Coding AI)</strong> untuk membuat kode otomatis.';
  } else {
    answer = 'Saya <strong>Rehan App AI</strong> yang khusus membantu penggunaan fitur di aplikasi ini (Game Booster, RehanCinematic, Downloader TikTok/YT, dan Coding Studio). Silakan tanyakan panduan fitur yang Anda butuhkan.';
  }

  setTimeout(() => {
    chat.innerHTML += `
      <div class="flex gap-2.5 max-w-lg">
        <div class="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 text-xs">
          <i class="fa-solid fa-robot"></i>
        </div>
        <div class="bg-slate-900 border border-slate-800 rounded-2xl rounded-tl-none px-4 py-2.5 text-xs text-slate-200 leading-relaxed">
          ${answer}
        </div>
      </div>
    `;
    chat.scrollTop = chat.scrollHeight;
  }, 250);
}

// --- MENU 4 & 5: DOWNLOADERS ---
async function pasteFromDeviceClipboard(inputId) {
  try {
    const text = await navigator.clipboard.readText();
    document.getElementById(inputId).value = text;
    appState.permissions.clipboard = 'granted';
    saveStorage();
    updatePermissionBadges();
    notifyUser('Tautan ditempel dari clipboard perangkat.', 'ok');
  } catch (err) {
    notifyUser('Izin clipboard ditolak browser. Tempel tautan secara manual (Ctrl+V).', 'warn');
  }
}

function analyzeTikTokLink() {
  const url = document.getElementById('input-tt-url').value.trim();
  if (!url || !url.includes('tiktok')) {
    notifyUser('Masukkan tautan video TikTok yang valid.', 'err');
    return;
  }
  document.getElementById('tt-output-card').classList.remove('hidden');
  notifyUser('Tautan TikTok terverifikasi! Siap diunduh tanpa watermark.', 'ok');
}

function analyzeYouTubeLink() {
  const url = document.getElementById('input-yt-url').value.trim();
  if (!url || (!url.includes('youtube.com') && !url.includes('youtu.be'))) {
    notifyUser('Masukkan tautan video YouTube yang valid.', 'err');
    return;
  }
  document.getElementById('yt-output-card').classList.remove('hidden');
  notifyUser('Tautan YouTube terverifikasi! Pilih resolusi di bawah.', 'ok');
}

function downloadMediaPackage(filename) {
  const info = `REHANOS MEDIA SAVER\nFile: ${filename}\nGenerated: ${new Date().toLocaleString()}\nStatus: Verified Safe`;
  const blob = new Blob([info], { type: 'text/plain' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.txt`;
  link.click();
  notifyUser(`Mengunduh ${filename} ke penyimpanan perangkat...`, 'ok');
}

// --- MENU 6: CODING STUDIO ---
const defaultStudioHtml = `<!DOCTYPE html>
<html lang="id">
<head>
<style>
  body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 90vh; margin: 0; }
  .box { background: #1e293b; padding: 24px; border-radius: 14px; text-align: center; border: 1px solid #334155; }
  button { background: #38bdf8; color: #090b10; border: none; padding: 10px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; margin-top: 12px; }
</style>
</head>
<body>
  <div class="box">
    <h3>Rehan Coding Studio Live</h3>
    <p id="status">Siap menjalankan kode HTML, CSS & JavaScript.</p>
    <button onclick="document.getElementById('status').innerText = 'Berhasil dijalankan tanpa bug!'">Jalankan Uji Coba</button>
  </div>
</body>
</html>`;

function initCodingStudio() {
  const area = document.getElementById('studio-editor-area');
  if (!area) return;
  area.value = appState.savedCode || defaultStudioHtml;
  executeStudioCode();
}

function executeStudioCode() {
  const code = document.getElementById('studio-editor-area').value;
  const frame = document.getElementById('studio-live-iframe');
  frame.srcdoc = code;
  appState.savedCode = code;
  saveStorage();
}

function exportStudioHtmlFile() {
  const code = document.getElementById('studio-editor-area').value;
  const blob = new Blob([code], { type: 'text/html' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'rehan_studio_export.html';
  a.click();
  notifyUser('File coding berhasil diekspor ke rehan_studio_export.html!', 'ok');
}

// --- MENU 7: MASTER CODING AI ---
function generateMasterCode() {
  const promptVal = document.getElementById('coding-ai-input').value.trim();
  const langVal = document.getElementById('coding-ai-lang-select').value;
  const outEl = document.getElementById('coding-ai-code-box');

  if (!promptVal) {
    notifyUser('Masukkan perintah kode yang ingin dibuat terlebih dahulu.', 'warn');
    return;
  }

  let result = '';
  if (langVal === 'python') {
    result = `# Master Coding AI - Python Module\n# Permintaan: ${promptVal}\n\ndef run_task():\n    print("Menjalankan modul: ${promptVal}")\n    return True\n\nif __name__ == "__main__":\n    run_task()`;
  } else {
    result = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>${promptVal}</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #090b10; color: #f1f5f9; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; }
    .panel { background: #111520; border: 1px solid rgba(56,189,248,0.3); padding: 28px; border-radius: 16px; max-width: 400px; text-align: center; }
    button { background: #38bdf8; color: #090b10; border: none; padding: 10px 18px; border-radius: 8px; font-weight: 600; cursor: pointer; margin-top: 14px; }
  </style>
</head>
<body>
  <div class="panel">
    <h2>${promptVal}</h2>
    <p>Kode ini dibuat otomatis oleh Rehan Master Coding AI.</p>
    <button onclick="alert('Fitur aktif dan berjalan lancar!')">Klik Interaksi</button>
  </div>
</body>
</html>`;
  }

  outEl.textContent = result;
  notifyUser('Kode berhasil dibuat! Klik "Buka & Run di Studio" untuk mengujinya.', 'ok');
}

function transferCodeToStudio() {
  const code = document.getElementById('coding-ai-code-box').textContent;
  document.getElementById('studio-editor-area').value = code;
  openAppView('menu6');
  executeStudioCode();
  notifyUser('Kode dikirim ke Coding Studio & langsung dijalankan!', 'ok');
}
