const $ = s => document.querySelector(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const song = $("#song");
song.src = CONFIG.song;
$("#heroName").textContent = "يا " + CONFIG.name;

/* بناء المحتوى */
CONFIG.messages.forEach(text => {
  const p = document.createElement("p");
  p.className = "msg reveal";
  p.textContent = text;
  $("#messages").append(p);
});
CONFIG.photos.forEach((photo, i) => {
  const b = document.createElement("button");
  b.className = "card reveal";
  b.style.setProperty("--r", (i % 2 ? 3 : -3) + "deg");
  const img = new Image();
  img.src = photo.src; img.alt = photo.caption;
  const cap = document.createElement("span");
  cap.textContent = photo.caption;
  b.append(img, cap);
  b.onclick = () => {
    $("#lbImg").src = photo.src;
    $("#lbImg").alt = $("#lbCap").textContent = photo.caption;
    $("#lightbox").hidden = false;
  };
  $("#gallery").append(b);
});

/* كتابة الترحيب حرف حرف (بالكلمة المتصلة علشان العربي) */
const hello = `أهلاً بيكي يا ${CONFIG.name}`;
let n = 0;
(function type() {
  $("#typed").textContent = hello.slice(0, ++n);
  if (n < hello.length) setTimeout(type, 110);
})();

/* الدخول + الأغنية */
function playSong() { song.play().catch(() => {}); }
song.onplay = () => { $("#music").classList.add("playing"); $("#music").textContent = "♫"; $("#music").setAttribute("aria-label", "إيقاف الأغنية"); };
song.onpause = () => { $("#music").classList.remove("playing"); $("#music").textContent = "▶"; $("#music").setAttribute("aria-label", "تشغيل الأغنية"); };
$("#music").onclick = () => song.paused ? playSong() : song.pause();

$("#enter").onclick = () => {
  $("#enter").disabled = true;
  playSong(); // لازم تكون جوه الضغطة علشان الموبايل يسمح بالصوت
  $("#site").hidden = false;
  $("#music").hidden = false;
  $("#welcome").classList.add("open");
  burst(innerWidth / 2, innerHeight / 2, 140);
  setTimeout(() => {
    $("#welcome").remove();
    document.body.classList.remove("locked");
    const io = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("show"); io.unobserve(e.target); }
    }), { threshold: .15 });
    document.querySelectorAll(".reveal").forEach(el => io.observe(el));
  }, 1300);
};

/* التورتة */
function blow() {
  const cake = $("#cake");
  if (cake.classList.toggle("out")) {
    $("#cakeHint").textContent = "أمنيتك هتتحقق إن شاء الله ✨";
    [0, 450, 900, 1350].forEach(t => setTimeout(() =>
      burst(innerWidth * (.2 + Math.random() * .6), innerHeight * (.15 + Math.random() * .35), 80), t));
  } else $("#cakeHint").textContent = "اتمني أمنية ودوسي على التورتة 🎂";
}
$("#cake").onclick = blow;
$("#cake").onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); blow(); } };

/* تكبير الصور */
const closeBox = () => $("#lightbox").hidden = true;
$("#lightbox").onclick = e => { if (e.target.tagName !== "IMG") closeBox(); };
addEventListener("keydown", e => { if (e.key === "Escape") closeBox(); });

/* الجواب */
$("#envelope").onclick = () => {
  const letter = $("#letter");
  letter.textContent = CONFIG.letter;
  const sign = document.createElement("span");
  sign.className = "sign";
  sign.textContent = "— " + CONFIG.signature;
  letter.append(sign);
  letter.hidden = false;
  $("#envelope").hidden = $("#envHint").hidden = true;
  burst(innerWidth / 2, innerHeight / 2, 70);
};

/* زرار "لأ" الهربان */
const no = $("#no");
let tries = 0;
const teases = ["مش هتعرفي 😂", "حاولي تاني 😜", "الزرار نفسه مش موافق 🙈", "قولي آه بقى ❤️"];
function runAway(e) {
  e.preventDefault();
  const w = no.offsetWidth, h = no.offsetHeight;
  if (!no.classList.contains("run")) { // ننقله للـ body علشان يتحرك في الشاشة كلها
    const r = no.getBoundingClientRect();
    document.body.append(no);
    no.classList.add("run");
    no.style.left = r.left + "px"; no.style.top = r.top + "px";
    no.offsetWidth;
  }
  no.style.left = 15 + Math.random() * (innerWidth - w - 30) + "px";
  no.style.top = 15 + Math.random() * (innerHeight - h - 100) + "px";
  $("#answer").textContent = teases[tries++ % teases.length];
  $("#yes").style.scale = Math.min(1 + tries * .07, 1.5);
}
no.addEventListener("pointerenter", runAway);
no.addEventListener("pointerdown", runAway);
no.addEventListener("click", runAway);
$("#yes").onclick = () => {
  no.remove();
  $("#answer").textContent = `وأنا بموت فيكي يا ${CONFIG.name} 🌹❤️`;
  [0, 350, 700].forEach(t => setTimeout(() => burst(innerWidth * (.2 + Math.random() * .6), innerHeight * .4, 110), t));
};
// زرار "لأ" يختفي لما تبعد عن قسم السؤال
new IntersectionObserver(([e]) => no.style.visibility = e.isIntersecting ? "" : "hidden").observe($(".ask"));

/* ورق الورد والألعاب النارية */
const petalsC = $("#petals"), sparksC = $("#sparks");
const pc = petalsC.getContext("2d"), sc = sparksC.getContext("2d");
function resize() {
  const d = Math.min(devicePixelRatio || 1, 2);
  [petalsC, sparksC].forEach(c => {
    c.width = innerWidth * d; c.height = innerHeight * d;
    c.getContext("2d").setTransform(d, 0, 0, d, 0, 0);
  });
}
addEventListener("resize", resize); resize();
const petals = Array.from({ length: calm ? 0 : 26 }, () => ({
  x: Math.random() * innerWidth, y: Math.random() * innerHeight,
  s: 5 + Math.random() * 7, v: .4 + Math.random() * .9, a: Math.random() * 6.3
}));
let sparks = [];
function burst(x, y, count) {
  if (calm) return;
  const colors = ["#e8c67a", "#ff7aa2", "#fdf6ec", "#ff4d7d", "#8fa8ff"];
  for (let i = 0; i < count; i++) {
    const a = Math.random() * 6.283, v = 1 + Math.random() * 6;
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: colors[i % colors.length] });
  }
}
(function frame() {
  pc.clearRect(0, 0, innerWidth, innerHeight);
  sc.clearRect(0, 0, innerWidth, innerHeight);
  petals.forEach(p => {
    p.y += p.v; p.a += .015; p.x += Math.sin(p.a) * .7;
    if (p.y > innerHeight + 20) { p.y = -20; p.x = Math.random() * innerWidth; }
    pc.fillStyle = "rgba(255,122,162,.55)";
    pc.beginPath();
    pc.ellipse(p.x, p.y, p.s, p.s * .6, p.a, 0, 6.3);
    pc.fill();
  });
  sparks = sparks.filter(s => s.life > 0);
  sparks.forEach(s => {
    s.x += s.vx; s.y += s.vy; s.vy += .07; s.vx *= .98; s.life -= .012;
    sc.globalAlpha = Math.max(s.life, 0);
    sc.fillStyle = s.c;
    sc.fillRect(s.x, s.y, 4, 6);
  });
  sc.globalAlpha = 1;
  requestAnimationFrame(frame);
})();
