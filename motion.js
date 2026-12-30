// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  const turn = (k, a, y) => $(k).setAttribute("transform", `rotate(${a} 0 ${y})`);
  const walk = (k, a) => { turn(k + "l", a, -124); turn(k + "r", -a, -124); turn(k + "a", -a, -216); turn(k + "b", a, -216); };
  // The rope goes round, the feet go up, and then it does not go round
  function scene(p) {
    const stop = part(p, 0.74, 0.8), T = p < 0.24 ? p * 6 : p < 0.5 ? 1.44 + (p - 0.24) * 14 : 5.08 + (Math.min(p, 0.74) - 0.5) * 30, a = T * Math.PI * 2, low = Math.max(0, Math.cos(a)), y = stop ? 0 : Math.pow(low, 1.2) * 62, fall = part(p, 0.78, 0.86);
    $("nu").textContent = p < 0.8 ? Math.floor(T + 0.5) : 0; $("pe").setAttribute("transform", `translate(${310 - fall * 40} ${516 - y - (fall > 0 ? 26 * fall : 0)}) scale(.86) rotate(${fall * 84} 0 0)`); turn("wl", y * 0.3, -124); turn("wr", -y * 0.3, -124); turn("wa", stop ? 0 : -52, -216); turn("wb", stop ? 0 : 44, -216);
    const c = Math.cos(a), s = Math.sin(a), hy = 372 - y, cy = hy - 20 + c * 330, w = `M250 ${hy}Q${230 + s * 40} ${cy} ${310} ${(cy + hy - 20) / 2 + c * 20}T372 ${hy}`; const d = `M248 ${hy}C${160 + s * 30} ${cy} ${460 + s * 30} ${cy} 374 ${hy}`; $("r1").setAttribute("d", s >= 0 ? d : ""); $("r2").setAttribute("d", s < 0 ? d : ""); $("r1").style.opacity = $("r2").style.opacity = stop ? 0 : 1; $("wp").style.opacity = stop;
    $("sd").setAttribute("rx", 62 - y * 0.4 + fall * 90); $("sd").setAttribute("cx", 310 + fall * 60); $("st").style.opacity = part(p, 0.86, 0.9); $("st").setAttribute("transform", `translate(${450} ${420}) rotate(${p * 300} 30 -10)`);
  }
  const AT = [0, 0.25, 0.5, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
