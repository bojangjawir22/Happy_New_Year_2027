// Countdown ke 1 Januari 2027 00:00:00 WIB
const targetDate = new Date('2027-01-01T00:00:00+07:00').getTime();

function updateCountdown() {
  const now = Date.now();
  const diff = targetDate - now;
  if (diff <= 0) {
    document.getElementById('days').textContent = '00';
    document.getElementById('hours').textContent = '00';
    document.getElementById('minutes').textContent = '00';
    document.getElementById('seconds').textContent = '00';
    document.querySelector('.subtitle').textContent =
      'Selamat datang di tahun 2027! Semoga penuh kebahagiaan dan keberkahan.';
    return;
  }

  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);

  document.getElementById('days').textContent = String(d).padStart(2, '0');
  document.getElementById('hours').textContent = String(h).padStart(2, '0');
  document.getElementById('minutes').textContent = String(m).padStart(2, '0');
  document.getElementById('seconds').textContent = String(s).padStart(2, '0');
}

updateCountdown();
setInterval(updateCountdown, 1000);

// Kontrol Audio Latar (terhubung ke <audio id="bgMusic"> di index.html)
const bgMusic = document.getElementById('bgMusic');
const audioToggle = document.getElementById('audioToggle');
const audioIcon = document.getElementById('audioIcon');
const audioLabel = document.getElementById('audioLabel');

function syncAudioUI(isPlaying) {
  audioIcon.textContent = isPlaying ? '❚❚' : '♪';
  audioLabel.textContent = isPlaying ? 'Suara On' : 'Suara Off';
}

async function playAudioSafely() {
  if (!bgMusic) return;
  try {
    await bgMusic.play();
    syncAudioUI(true);
  } catch (err) {
    syncAudioUI(false);
  }
}

function pauseAudio() {
  if (!bgMusic) return;
  bgMusic.pause();
  syncAudioUI(false);
}

audioToggle.addEventListener('click', () => {
  if (!bgMusic) return;
  if (bgMusic.paused) {
    playAudioSafely();
  } else {
    pauseAudio();
  }
});

if (bgMusic) {
  bgMusic.addEventListener('ended', () => {
    bgMusic.currentTime = 0;
    syncAudioUI(false);
  });
}

// Suara sintetis lembut kembang api saat layar diklik (Web Audio API)
let audioCtx = null;

function playFireworkSound() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const duration = 0.35;
  const bufferSize = Math.floor(audioCtx.sampleRate * duration);
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    const fade = Math.pow(1 - i / bufferSize, 2.5);
    data[i] = (Math.random() * 2 - 1) * fade * 0.25;
  }

  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 900;
  filter.Q.value = 0.8;

  noise.connect(filter);
  filter.connect(audioCtx.destination);
  noise.start();
}

// Buka / Tutup Pesan
const openBtn = document.getElementById('openBtn');
const openBtnText = document.getElementById('openBtnText');
const letterCard = document.getElementById('letterCard');

openBtn.addEventListener('click', () => {
  const isOpen = letterCard.classList.toggle('open');
  openBtnText.textContent = isOpen ? 'Tutup Pesan' : 'Buka Pesan';

  if (isOpen) {
    burstFirework(window.innerWidth / 2, window.innerHeight * 0.35);
    playFireworkSound();
    playAudioSafely();
  } else {
    pauseAudio();
  }
});

// Kembang Api Canvas
const canvas = document.getElementById('fireworks');
const ctx = canvas.getContext('2d');
let particles = [];

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener('resize', resize);
resize();

const colors = ['#f5d08a', '#fdf6e7', '#d4a359', '#fde68a', '#ffffff'];

function burstFirework(x, y) {
  const count = 42;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
    const speed = Math.random() * 4.2 + 1.5;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: Math.random() * 0.015 + 0.012,
      radius: Math.random() * 2.2 + 1,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }
}

canvas.addEventListener('click', (e) => {
  burstFirework(e.clientX, e.clientY);
  playFireworkSound();
});

// Kembang api otomatis sesekali (tanpa suara agar tidak mengganggu)
setInterval(() => {
  const x = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
  const y = Math.random() * canvas.height * 0.45 + canvas.height * 0.1;
  burstFirework(x, y);
}, 2800);

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter((p) => p.alpha > 0);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.04;
    p.alpha -= p.decay;
    ctx.save();
    ctx.globalAlpha = Math.max(p.alpha, 0);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  requestAnimationFrame(animate);
}

animate();

if (bgMusic) {
  bgMusic.volume = 0.6;
}
