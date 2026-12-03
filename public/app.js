const $ = (sel) => document.querySelector(sel);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

// ---------- Render CV ----------
function itemBlock({ title, sub, period, points }, card = false) {
  const wrap = el("div", card ? "card item" : "item");
  const head = el("div", "item-head");
  head.append(el("h3", null, title), el("span", "period", period || ""));
  wrap.append(head);
  if (sub) wrap.append(el("p", "org", sub));
  if (points?.length) {
    const ul = el("ul");
    points.forEach((p) => ul.append(el("li", null, p)));
    wrap.append(ul);
  }
  return wrap;
}

async function renderCV() {
  const cv = await fetch("/cv.json").then((r) => r.json());
  $("#name").textContent = cv.name;
  $("#title").textContent = cv.title;
  $("#about").textContent = cv.about;
  $("#photo").src = cv.photo;
  $("#photo").alt = cv.name;

  const contact = $("#contact");
  const mail = el("a", null, cv.contact.email);
  mail.href = `mailto:${cv.contact.email}`;
  const web = el("a", null, cv.contact.website.replace(/^https?:\/\//, ""));
  web.href = cv.contact.website;
  web.target = "_blank";
  web.rel = "noopener";
  contact.append(mail, web);

  cv.experience.forEach((e) =>
    $("#experience").append(itemBlock({ title: e.role, sub: e.org, period: e.period, points: e.points }))
  );
  cv.projects.forEach((p) =>
    $("#projects").append(itemBlock({ title: p.name, period: p.period, points: p.points }, true))
  );
  cv.education.forEach((e) =>
    $("#education").append(itemBlock({ title: e.school, sub: e.degree, period: e.period }))
  );
  cv.languages.forEach((l) => $("#languages").append(itemBlock({ title: l.name, sub: l.level })));
  cv.skills.forEach((s) => $("#skills").append(el("li", null, s)));
}
renderCV();

// ---------- Chat ----------
const chat = $("#chat");
const toggle = $("#chat-toggle");
const log = $("#chat-log");
const form = $("#chat-form");
const input = $("#chat-input");
const history = [];
let busy = false;

function addMsg(role, text, extra = "") {
  const m = el("div", `msg ${role} ${extra}`.trim(), text);
  log.append(m);
  log.scrollTop = log.scrollHeight;
  return m;
}

function openChat(open) {
  chat.hidden = !open;
  toggle.hidden = open;
  toggle.setAttribute("aria-expanded", String(open));
  if (open) {
    if (!log.children.length) {
      addMsg("model", "Merhaba! 👋 Fikret'in deneyimi, projeleri veya yetkinlikleri hakkında bana soru sorabilirsiniz. You can also ask in English.");
    }
    input.focus();
  }
}
toggle.addEventListener("click", () => openChat(true));
$("#chat-close").addEventListener("click", () => openChat(false));
document.addEventListener("keydown", (e) => e.key === "Escape" && !chat.hidden && openChat(false));

async function send(text) {
  text = text.trim();
  if (!text || busy) return;
  busy = true;
  form.querySelector("button").disabled = true;
  $("#chat-suggest").hidden = true;
  addMsg("user", text);
  history.push({ role: "user", text });
  input.value = "";

  const typing = el("div", "msg model typing");
  typing.innerHTML = "<span></span><span></span><span></span>";
  log.append(typing);
  log.scrollTop = log.scrollHeight;

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history }),
    });
    const data = await res.json().catch(() => ({}));
    typing.remove();
    if (!res.ok) throw new Error(data.error || "Bir hata oluştu.");
    addMsg("model", data.reply);
    history.push({ role: "model", text: data.reply });
  } catch (err) {
    typing.remove();
    history.pop();
    addMsg("model", err.message, "error");
  } finally {
    busy = false;
    form.querySelector("button").disabled = false;
    input.focus();
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  send(input.value);
});
$("#chat-suggest").addEventListener("click", (e) => {
  if (e.target.tagName === "BUTTON") send(e.target.textContent);
});
