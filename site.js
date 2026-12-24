{
const $ = id => document.getElementById(id);
const film = $("film"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (still) { film.removeAttribute("autoplay"); film.pause(); }
// The films further down load and play only while they're on the screen.
const seen = new IntersectionObserver(l => l.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .25 });
for (const v of document.querySelectorAll("video")) { if (still) v.controls = true; else seen.observe(v); }

// Five days of tide: about two highs a day, the part before "now" in navy on white, the forecast in light blue.
const tideLine = (a, b) => { let d = ""; for (let x = a; x <= b; x += 4) d += (d ? "L" : "M") + x + " " + (95 - Math.cos((x - 60) / 174 * 1.93 * 2 * Math.PI) * (58 + 14 * Math.sin(x / 260))).toFixed(1); return d; };
const phone = matchMedia("(max-width:760px)"), drawLine = () => { $("line").setAttribute("viewBox", phone.matches ? "290 0 870 190" : "0 0 1160 190"); $("line").innerHTML = phone.matches ? `<path d="${tideLine(290, 1160)}" stroke="#9FE4FF"/>` : `<path d="${tideLine(0, 290)}" stroke="#12459C"/><path d="${tideLine(290, 1160)}" stroke="#9FE4FF"/>`; };
phone.addEventListener("change", drawLine); drawLine();

const B = window.BEACHES || [], svg = $("dots"), NS = "http://www.w3.org/2000/svg", K = Math.cos(54.8 * Math.PI / 180) * 60;
const X = o => (o + 10.8) * K + 8, Y = a => (61 - a) * 60 + 8;
const dots = B.map(([n, a, o]) => { const c = document.createElementNS(NS, "circle"); c.setAttribute("cx", X(o).toFixed(1)); c.setAttribute("cy", Y(a).toFixed(1)); c.setAttribute("r", 4); const t = document.createElementNS(NS, "title"); t.textContent = n; c.append(t); svg.append(c); return c; });
$("count").textContent = B.length;
const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f'’.]/g, "").toLowerCase().replace(/-/g, " ");
const find = () => { const q = plain($("q").value.trim()), hit = q ? B.map((b, i) => plain(b[0]).includes(q) ? i : -1).filter(i => i >= 0) : [];
  svg.classList.toggle("some", hit.length > 0);
  dots.forEach((d, i) => { const on = hit.includes(i); d.classList.toggle("on", on); d.setAttribute("r", on ? 7 : 4); });
  $("found").textContent = !q ? "" : !hit.length ? "Not yet. Email us its name and we'll look at adding it." : hit.length === 1 ? "Yes: " + B[hit[0]][0] + "." : hit.length + " beaches: " + hit.slice(0, 6).map(i => B[i][0].split(",")[0]).join(", ") + (hit.length > 6 ? " and " + (hit.length - 6) + " more." : "."); };
$("q").addEventListener("input", find); find();

// Launch list: the same private list as the box in the web app. It only sends from the real website, never from a preview.
const LIST = ["1FAIpQLSc8n70UYDQBg8Mv3dXVf7i6zxHOcxSEWLIJb3MbUAMM1IHr3Q", "entry.278571162"], LIVE = /(^|\.)tidalcompass\.com$/.test(location.hostname);
$("form").addEventListener("submit", async e => { e.preventDefault(); const box = $("email"), msg = $("msg"), v = box.value.trim();
  if (!v || !box.checkValidity() || !/@.+\../.test(v)) { msg.textContent = v ? "Please check your email address." : "Please add your email address."; box.focus(); return; }
  if (!LIVE) { msg.textContent = "This is a preview, so your email wasn't sent."; return; }
  $("send").disabled = true; msg.textContent = "Sending…";
  try { await fetch(`https://docs.google.com/forms/d/e/${LIST[0]}/formResponse`, { method: "POST", mode: "no-cors", credentials: "omit", body: new URLSearchParams({ [LIST[1]]: v }) }); box.value = ""; msg.textContent = "Thank you, you're on the list."; }
  catch { msg.textContent = "Couldn't send. Check your signal and try again."; $("send").disabled = false; } });
}
