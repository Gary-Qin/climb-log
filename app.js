const logs = [
  {
    name: "Purple V5 - Overhang Wall",
    location: "Boulder Haven",
    date: "2026-11-28",
    attempts: 6,
    sent: false,
    notes: "",
  },
  {
    name: "Green V4 - Slab Wall",
    location: "Summit Climbing Co.",
    date: "2026-12-03",
    attempts: 3,
    sent: true,
    notes: "",
  },
  {
    name: "Yellow V5 - Comp Wall",
    location: "Climbers Rock",
    date: "2026-11-15",
    attempts: 4,
    sent: false,
    notes: "",
  },
];

const CAMERA_IMG = '<img src="icons/camera.svg" alt="">';

let editing = null; // the current log being edited
let attempts = 0;
let photo = null;

const byId = (id) => document.getElementById(id);
const listScreen = byId("list-screen");
const formScreen = byId("form-screen");

// Today as YYYY-MM-DD in local time
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// "2026-12-03" -> "Dec 3, 2026"
function formatDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function renderList() {
  const grid = byId("grid");
  grid.innerHTML = "";

  const dir = byId("sort").value === "asc" ? 1 : -1;
  const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date) * dir);

  sorted.forEach((log) => {
    const card = document.createElement("button");
    card.className = "card";
    card.innerHTML = `
      <div class="thumb">${log.photo ? `<img class="thumb-photo" src="${log.photo}" alt="">` : CAMERA_IMG}</div>
      <div class="card-body">
        <div class="card-title"></div>
        <div class="card-meta loc"></div>
        <div class="card-meta date"></div>
        <div class="card-meta stats"></div>
      </div>`;
    card.querySelector(".card-title").textContent = log.name;
    card.querySelector(".loc").textContent = log.location || "Unknown gym";
    card.querySelector(".date").textContent = formatDate(log.date);
    const stats = card.querySelector(".stats");
    stats.textContent = `${log.attempts} attempt${log.attempts === 1 ? "" : "s"}`;
    if (log.sent)
      stats.insertAdjacentHTML(
        "beforeend",
        ', <span class="card-sent">sent</span>',
      );
    card.onclick = () => openForm(log);
    grid.appendChild(card);
  });

  const add = document.createElement("button");
  add.className = "new";
  add.innerHTML = '<span class="plus">+</span><span>New Log</span>';
  add.onclick = () => openForm(null);
  grid.appendChild(add);
}

function openForm(log) {
  editing = log;
  const data = log || {
    photo: null,
    name: "",
    location: "",
    date: today(),
    attempts: 0,
    sent: false,
    notes: "",
  };

  showPhoto(data.photo);
  byId("photo").value = "";
  byId("name").value = data.name;
  byId("location").value = data.location;
  byId("date").value = data.date;
  byId("sent").checked = data.sent;
  byId("notes").value = data.notes;
  attempts = data.attempts;
  byId("attempts").textContent = attempts;
  byId("delete").hidden = log === null; // nothing to delete for a new log

  listScreen.hidden = true;
  formScreen.hidden = false;
}

function showPhoto(src) {
  photo = src || null;
  byId("photo-preview").src = photo || "";
  byId("photo-preview").hidden = !photo;
  byId("photo-prompt").hidden = !!photo;
}

function showList() {
  renderList();
  formScreen.hidden = true;
  listScreen.hidden = false;
}

byId("plus").onclick = () => {
  byId("attempts").textContent = ++attempts;
};
byId("minus").onclick = () => {
  if (attempts > 0) byId("attempts").textContent = --attempts;
};
byId("back").onclick = showList;

byId("photo").onchange = (e) => {
  const file = e.target.files[0];
  if (file) showPhoto(URL.createObjectURL(file));
};
byId("sort").onchange = renderList;

byId("delete").onclick = () => {
  if (!confirm(`Delete "${editing.name}"?`)) return;
  logs.splice(logs.indexOf(editing), 1);
  showList();
};

byId("form").onsubmit = (e) => {
  e.preventDefault();
  const data = {
    photo,
    name: byId("name").value.trim(),
    location: byId("location").value.trim(),
    date: byId("date").value,
    attempts,
    sent: byId("sent").checked,
    notes: byId("notes").value,
  };
  if (editing === null) logs.push(data);
  else Object.assign(editing, data);
  showList();
};

renderList();
