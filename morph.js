/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Smooth updates: patch the live DOM to match new HTML instead of replacing it, so unchanged parts don't flash,
 * animations don't restart, images don't reload and inputs keep focus. */
const Morph = (() => {
  const key = n => (n.nodeType === 1 ? n.tagName + "|" + (n.getAttribute("data-key") || n.id || "") : n.nodeType);
  function patchChildren(oldP, newP) {
    const o = Array.from(oldP.childNodes), n = Array.from(newP.childNodes);
    n.forEach((nn, i) => {
      const on = o[i];
      if (!on) oldP.appendChild(nn);
      else if (key(on) !== key(nn)) oldP.replaceChild(nn, on);
      else patchNode(on, nn);
    });
    for (let i = n.length; i < o.length; i++) o[i].remove();
  }
  function patchNode(on, nn) {
    if (on.nodeType !== 1) { if (on.nodeValue !== nn.nodeValue) on.nodeValue = nn.nodeValue; return; }
    // a playing video stays playing
    if (on.classList.contains("yt") && on.querySelector("iframe") && on.dataset.id === nn.dataset.id) return;
    for (const a of Array.from(on.attributes)) if (!nn.hasAttribute(a.name) && !(a.name === "open" && on.tagName === "DETAILS")) on.removeAttribute(a.name);
    for (const a of Array.from(nn.attributes)) if (on.getAttribute(a.name) !== a.value) on.setAttribute(a.name, a.value);
    const tag = on.tagName, focused = document.activeElement === on;
    if (tag === "INPUT") {
      if (on.type === "checkbox" || on.type === "radio") on.checked = nn.hasAttribute("checked");
      else if (!focused && on.type !== "file" && on.value !== (nn.getAttribute("value") || "")) on.value = nn.getAttribute("value") || "";
      return;
    }
    if (tag === "TEXTAREA") { if (!focused) on.value = nn.textContent; return; }
    if (on.hasAttribute("data-fig") && on.getAttribute("data-fig") === nn.getAttribute("data-fig")) return; // the animator owns it
    if (nn.hasAttribute("data-async") && on.childNodes.length) return;                                      // filled after render
    patchChildren(on, nn);
    if (tag === "SELECT" && !focused) { const sel = nn.querySelector("option[selected]"); if (sel) on.value = sel.getAttribute("value") != null ? sel.getAttribute("value") : sel.textContent; }
  }
  /** Make el's children match html. */
  function into(el, html) {
    if (!el) return;
    const t = document.createElement("template");
    t.innerHTML = html;
    patchChildren(el, t.content);
  }
  return { into };
})();
