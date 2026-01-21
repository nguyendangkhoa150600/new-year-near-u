const targetDate = new Date("2026-02-17T00:00:00");
const countdownEl = document.getElementById("countdown");
const statusEl = document.getElementById("status");
const greetingEl = document.getElementById("greeting");
const ctaEl = document.getElementById("cta");
const testCtaEl = document.getElementById("testCta");
const fireBtn = document.getElementById("fireBtn");
const testBtn = document.getElementById("testBtn");
const cardEl = document.querySelector(".card");
const musicToggle = document.getElementById("musicToggle");
const sfxToggle = document.getElementById("sfxToggle");
const timeFields = {
    days: document.getElementById("days"),
    hours: document.getElementById("hours"),
    minutes: document.getElementById("minutes"),
    seconds: document.getElementById("seconds"),
};

const startedBeforeZero = targetDate - new Date() > 0;
let celebrationStarted = false;
const greetings = [
    "Năm mới an khang, sức khỏe dồi dào, vạn sự như ý.",
    "Gia đình sum vầy, làm ăn phát tài, tình thân gắn bó.",
    "Phúc lộc đầy nhà, niềm vui rộn rã, công việc hanh thông.",
    "Xuân mới rực rỡ, bình an quanh năm, may mắn ngập tràn.",
    "Tài lộc khai xuân, hạnh phúc viên mãn, cát tường như ý.",
    "Chúc bạn năm mới sung túc, sự nghiệp thăng hoa, đời sống ấm no.",
    "Năm mới vững bước, tâm an tịnh, mọi điều thuận lợi.",
    "Xuân về phơi phới, tình thân đong đầy, phúc lộc bền lâu.",
];
let greetingIndex = 0;
const greetingTextEl = document.getElementById("greetingText");
const lixiBtn = document.getElementById("lixiBtn");
const lixiResult = document.getElementById("lixiResult");
const gateBtn = document.getElementById("gateBtn");
const gateYear = document.getElementById("gateYear");
let musicPlayer = null;
let musicEnabled = true;
let sfxEnabled = true;
let awaitingUserGesture = false;
let fireworkSfx = null;
let fireworkStopTimeout = null;
let pendingCelebration = false;

function pad(value) {
    return String(value).padStart(2, "0");
}

function showPostMidnightState(autoCelebrate) {
    countdownEl.style.display = "none";
    const tetInfo = document.querySelector(".tet-info");
    if (tetInfo) tetInfo.style.display = "none";
    statusEl.textContent = "Đã qua giao thừa âm lịch. Bấm nút để bùng nổ pháo hoa!";
    ctaEl.style.display = "block";
    testCtaEl.style.display = "none";
    document.body.classList.add("post-active");
    document.body.classList.remove("gate-open");
    document.querySelector(".lixi").style.display = "block"; // Hiện lì xì sau giao thừa
    gateYear.textContent = String(new Date().getFullYear());
    if (autoCelebrate) {
        pendingCelebration = true;
    }
}

function updateCountdown() {
    const now = new Date();
    const diff = targetDate - now;

    if (diff <= 0) {
        showPostMidnightState(true);
        return;
    }
    document.body.classList.remove("post-active");
    document.body.classList.remove("gate-open");
    gateYear.textContent = String(new Date().getFullYear());
    document.body.classList.remove("post-active");

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    timeFields.days.textContent = pad(days);
    timeFields.hours.textContent = pad(hours);
    timeFields.minutes.textContent = pad(minutes);
    timeFields.seconds.textContent = pad(seconds);
}

function triggerCelebration() {
    celebrationStarted = true;
    greetingEl.classList.add("visible");
    startFireworks(14000);
}

fireBtn.addEventListener("click", () => {
    greetingEl.classList.add("visible");
    startFireworks(12000);
});

function updateCurrentDate() {
    const days = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
    const now = new Date();
    const dayName = days[now.getDay()];
    const day = now.getDate();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    const dateEl = document.getElementById("currentDate");
    if (dateEl) {
        dateEl.textContent = `${dayName}, ${day} tháng ${month}, ${year}`;
    }
}
updateCurrentDate();

if (testBtn) {
    testBtn.addEventListener("click", () => {
        showPostMidnightState(true);
    });
}

function pulseCard() {
    cardEl.classList.remove("drum-hit");
    void cardEl.offsetWidth;
    cardEl.classList.add("drum-hit");
}

function startFireworkSfx(durationMs) {
    if (!sfxEnabled) {
        return;
    }
    if (!fireworkSfx) {
        fireworkSfx = new Audio("music/firework/firework.mp3");
        fireworkSfx.volume = 0.8;
        fireworkSfx.loop = true;
    }
    fireworkSfx.currentTime = 0;
    fireworkSfx.play();
    if (fireworkStopTimeout) {
        clearTimeout(fireworkStopTimeout);
    }
    fireworkStopTimeout = setTimeout(() => {
        fireworkSfx.pause();
        fireworkSfx.currentTime = 0;
        fireworkStopTimeout = null;
    }, durationMs);
}

const musicTracks = [
    "music/music1.mp3",
    "music/music2.mp3",
    "music/music3.mp3",
    "music/music4.mp3",
    "music/music5.mp3",
];

function playRandomTrack() {
    if (!musicEnabled) {
        return;
    }
    if (!musicPlayer) {
        musicPlayer = new Audio();
        musicPlayer.volume = 0.7;
        musicPlayer.addEventListener("ended", playRandomTrack);
    }
    const next = musicTracks[Math.floor(Math.random() * musicTracks.length)];
    musicPlayer.src = next;
    const playPromise = musicPlayer.play();
    if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
            if (awaitingUserGesture) {
                return;
            }
            awaitingUserGesture = true;

            // Cập nhật giao diện nút bấm để nhắc người dùng
            if (musicEnabled) {
                musicToggle.innerHTML = '<i class="fa-solid fa-music"></i> BẬT NHẠC TẾT';
                musicToggle.classList.add("pulse-music");
            }

            const resume = () => {
                awaitingUserGesture = false;
                musicToggle.classList.remove("pulse-music");
                musicToggle.textContent = `Nhạc nền: ${musicEnabled ? "Bật" : "Tắt"}`;
                playRandomTrack();
            };
            document.addEventListener("pointerdown", resume, { once: true });
            document.addEventListener("keydown", resume, { once: true });
        });
    }
}

function stopMusic() {
    if (musicPlayer) {
        musicPlayer.pause();
        musicPlayer.currentTime = 0;
    }
}

musicToggle.addEventListener("click", () => {
    musicEnabled = !musicEnabled;
    musicToggle.textContent = `Nhac nen: ${musicEnabled ? "Bat" : "Tat"}`;
    if (musicEnabled) {
        playRandomTrack();
    } else {
        stopMusic();
    }
});

sfxToggle.addEventListener("click", () => {
    sfxEnabled = !sfxEnabled;
    sfxToggle.textContent = `Am phao hoa: ${sfxEnabled ? "Bat" : "Tat"}`;
    if (!sfxEnabled && fireworkSfx) {
        fireworkSfx.pause();
        fireworkSfx.currentTime = 0;
        if (fireworkStopTimeout) {
            clearTimeout(fireworkStopTimeout);
            fireworkStopTimeout = null;
        }
    }
});

const lixiOverlay = document.getElementById("lixiOverlay");
const envelopeWrapper = document.getElementById("envelopeWrapper");
const closeLixi = document.getElementById("closeLixi");
const lixiPaper = document.getElementById("lixiPaper");

const lixiMessages = [
    "Chúc mừng năm mới! Vạn sự như ý, tỷ sự như mơ.",
    "Chúc bạn năm mới sức khỏe dồi dào, tiền vào như nước.",
    "An khí sinh tài, tân niên vạn phúc, công thành danh toại.",
    "Chúc mừng năm mới! Hạnh phúc đong đầy, thành công rực rỡ.",
    "Năm mới thắng lợi mới, mọi điều suôn sẻ, cát tường.",
    "Phát tài phát lộc, gia đình ấm êm, vận may gõ cửa.",
    "Song hỷ lâm môn, phúc thọ song toàn, xuân mới như ý."
];

lixiBtn.addEventListener("click", () => {
    lixiOverlay.classList.add("show");
    envelopeWrapper.classList.remove("open");
    lixiPaper.textContent = "Bấm để mở bao lì xì...";
});

envelopeWrapper.addEventListener("click", (e) => {
    if (e.target === closeLixi) return;
    if (!envelopeWrapper.classList.contains("open")) {
        envelopeWrapper.classList.add("open");
        setTimeout(() => {
            const msg = lixiMessages[Math.floor(Math.random() * lixiMessages.length)];
            lixiPaper.textContent = msg;
        }, 600);
    }
});

closeLixi.addEventListener("click", () => {
    lixiOverlay.classList.remove("show");
});

gateBtn.addEventListener("click", () => {
    document.body.classList.add("gate-open");
    if (pendingCelebration && !celebrationStarted) {
        triggerCelebration();
    }
    pendingCelebration = false;
});

function rotateGreeting() {
    greetingIndex = (greetingIndex + 1) % greetings.length;
    greetingTextEl.textContent = greetings[greetingIndex];
}

setInterval(rotateGreeting, 10000);
playRandomTrack();

const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");
let particles = [];
let animationId = null;
let fireworksActiveUntil = 0;
let lastBurst = 0;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function spawnBurst() {
    const colors = ["#d94b2b", "#f1b24a", "#f6d78a"];
    const burstCount = 1 + Math.floor(Math.random() * 2);

    for (let b = 0; b < burstCount; b += 1) {
        const x = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
        const y = Math.random() * canvas.height * 0.45 + canvas.height * 0.08;
        const count = 140 + Math.floor(Math.random() * 80);
        const baseSpeed = 2.4 + Math.random() * 2.0;

        for (let i = 0; i < count; i += 1) {
            const angle = (Math.PI * 2 * i) / count;
            const speed = baseSpeed + Math.random() * 1.6;
            particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                alpha: 1,
                size: 2.2 + Math.random() * 2.4,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 60 + Math.floor(Math.random() * 30),
            });
        }
    }
    if (Math.random() < 0.3) {
        spawnHeartBurst();
    }
    pulseCard();
}

function spawnHeartBurst() {
    const colors = ["#d94b2b", "#f1b24a"];
    const x = Math.random() * canvas.width * 0.7 + canvas.width * 0.15;
    const y = Math.random() * canvas.height * 0.35 + canvas.height * 0.12;
    const count = 180;
    const scale = 5.2 + Math.random() * 1.4;
    const rotation = Math.random() * Math.PI * 2;
    const wobble = 0.3;

    for (let i = 0; i < count; i += 1) {
        const t = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy =
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t);
        let vx = (hx / 16) * scale;
        let vy = (-hy / 16) * scale;
        const rx = vx * Math.cos(rotation) - vy * Math.sin(rotation);
        const ry = vx * Math.sin(rotation) + vy * Math.cos(rotation);
        const jitter = (Math.random() - 0.5) * wobble;
        particles.push({
            x: x + jitter,
            y: y + jitter,
            vx: rx + (Math.random() - 0.5) * 0.4,
            vy: ry + (Math.random() - 0.5) * 0.4,
            alpha: 1,
            size: 2.2 + Math.random() * 1.2,
            color: colors[Math.floor(Math.random() * colors.length)],
            life: 80 + Math.floor(Math.random() * 12),
        });
    }
}

function updateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.life > 0 && p.alpha > 0);

    ctx.globalCompositeOperation = "source-over";
    particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.03;
        p.life -= 1;
        p.alpha -= 0.012;
        ctx.beginPath();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(p.alpha, 0);
        ctx.shadowBlur = 0;
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.globalAlpha = 1;
}

function animateFireworks(timestamp) {
    if (timestamp - lastBurst > 400 && timestamp < fireworksActiveUntil) {
        spawnBurst();
        lastBurst = timestamp;
    }

    updateParticles();

    if (timestamp < fireworksActiveUntil || particles.length > 0) {
        animationId = requestAnimationFrame(animateFireworks);
    } else {
        cancelAnimationFrame(animationId);
        animationId = null;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
}

function startFireworks(durationMs) {
    fireworksActiveUntil = performance.now() + durationMs;
    startFireworkSfx(durationMs);
    if (!animationId) {
        lastBurst = 0;
        animationId = requestAnimationFrame(animateFireworks);
    }
}

function startDemoCountdown() {
    const demoTarget = Date.now() + 5000;
    countdownEl.style.display = "grid";
    ctaEl.style.display = "none";
    statusEl.textContent = "";
    document.body.classList.remove("post-active");
    document.body.classList.remove("gate-open");
    pendingCelebration = false;
    gateYear.textContent = String(new Date().getFullYear());
    const timer = setInterval(() => {
        const diff = demoTarget - Date.now();
        if (diff <= 0) {
            clearInterval(timer);
            timeFields.days.textContent = "00";
            timeFields.hours.textContent = "00";
            timeFields.minutes.textContent = "00";
            timeFields.seconds.textContent = "00";
            showPostMidnightState(true);
            return;
        }
        const totalSeconds = Math.ceil(diff / 1000);
        timeFields.days.textContent = "00";
        timeFields.hours.textContent = "00";
        timeFields.minutes.textContent = "00";
        timeFields.seconds.textContent = pad(totalSeconds);
    }, 1000);
}

function createPetals() {
    const container = document.getElementById("petals-container");
    const petalStyles = [
        { size: 10, duration: 8, delay: 0 },
        { size: 14, duration: 12, delay: 2 },
        { size: 8, duration: 10, delay: 4 },
        { size: 12, duration: 15, delay: 1 },
    ];

    for (let i = 0; i < 25; i++) {
        const petal = document.createElement("div");
        const style = petalStyles[i % petalStyles.length];
        petal.className = "petal";
        petal.style.left = Math.random() * 100 + "vw";
        petal.style.width = style.size + "px";
        petal.style.height = style.size + "px";
        petal.style.animationDuration = style.duration + Math.random() * 5 + "s";
        petal.style.animationDelay = Math.random() * 10 + "s";
        container.appendChild(petal);
    }
}

createPetals();
updateCountdown();
setInterval(updateCountdown, 1000);
