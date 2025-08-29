
    const KEY = "avanish-notes-v1";
    const load = () => JSON.parse(localStorage.getItem(KEY) || "[]");
    const save = (data) => localStorage.setItem(KEY, JSON.stringify(data));

    let notes = load();
    let editingId = null;

    const listEl = document.getElementById("list");
    const emptyEl = document.getElementById("emptyState");
    const searchEl = document.getElementById("search");
    const modal = document.getElementById("modal");
    const titleInput = document.getElementById("titleInput");
    const contentInput = document.getElementById("contentInput");
    const tagsInput = document.getElementById("tagsInput");
    const pinInput = document.getElementById("pinInput");
    const colorInput = document.getElementById("colorInput");
    const quoteBox = document.getElementById("quoteBox");

    function render() {
      const query = (searchEl.value || "").toLowerCase().trim();
      const filtered = notes
        .slice()
        .sort((a,b) => (b.pinned - a.pinned) || (b.updatedAt - a.updatedAt))
        .filter(n => !query ||
          n.title.toLowerCase().includes(query) ||
          n.content.toLowerCase().includes(query) ||
          (n.tags || []).some(t => t.toLowerCase().includes(query))
        );

      listEl.innerHTML = "";
      if (filtered.length === 0) {
        emptyEl.hidden = false;
        return;
      }
      emptyEl.hidden = true;

      for (const n of filtered) {
        const card = document.createElement("article");
        card.className = "card";
        card.style.borderTop = n.color ? `3px solid ${n.color}` : "3px solid transparent";
        card.innerHTML = `
          <div class="meta">
            <div class="title">${escapeHtml(n.title || "Untitled")}</div>
            <div>${timeAgo(n.updatedAt)}</div>
          </div>
          <div class="content">${escapeHtml((n.content || "").slice(0, 280))}</div>
          <div class="tags">${(n.tags||[]).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join("")}</div>
          ${n.pinned ? '<div class="pin" title="Pinned">📌</div>' : ''}
          <div class="note-actions">
            <button data-id="${n.id}" data-action="edit">Edit</button>
            <button data-id="${n.id}" data-action="copy">Copy</button>
          </div>
        `;
        listEl.appendChild(card);
      }
    }

    function id() { return Math.random().toString(36).slice(2, 10); }
    function timeAgo(ts) {
      const diff = Date.now() - ts;
      const s = Math.floor(diff/1000);
      if (s < 60) return s + "s ago";
      const m = Math.floor(s/60);
      if (m < 60) return m + "m ago";
      const h = Math.floor(m/60);
      if (h < 24) return h + "h ago";
      const d = Math.floor(h/24);
      return d + "d ago";
    }
    function escapeHtml(str) {
      return (str || "").replace(/[&<>"']/g, s => ({
        "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
      })[s]);
    }

    document.getElementById("newNote").addEventListener("click", () => openEditor());
    document.getElementById("closeModal").addEventListener("click", () => modal.close());
    document.getElementById("saveBtn").addEventListener("click", (e) => {
      e.preventDefault();
      const record = {
        id: editingId || id(),
        title: titleInput.value.trim(),
        content: contentInput.value.trim(),
        tags: tagsInput.value.split(",").map(s => s.trim()).filter(Boolean),
        pinned: !!pinInput.checked,
        color: colorInput.value || null,
        updatedAt: Date.now()
      };
      const idx = notes.findIndex(n => n.id === record.id);
      if (idx >= 0) notes[idx] = record; else notes.push(record);
      save(notes); render(); modal.close();
    });
    document.getElementById("deleteBtn").addEventListener("click", () => {
      if (!editingId) return modal.close();
      notes = notes.filter(n => n.id !== editingId);
      save(notes); render(); modal.close();
    });
    document.getElementById("clearAll").addEventListener("click", () => {
      if (confirm("Delete ALL notes? This cannot be undone.")) {
        notes = []; save(notes); render();
      }
    });
    searchEl.addEventListener("input", render);
    listEl.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const id = btn.dataset.id;
      const n = notes.find(x => x.id === id);
      if (!n) return;
      if (btn.dataset.action === "edit") openEditor(n);
      if (btn.dataset.action === "copy") {
        navigator.clipboard.writeText(`${n.title}\n\n${n.content}`);
        btn.textContent = "Copied ✓";
        setTimeout(() => (btn.textContent = "Copy"), 1100);
      }
    });

    document.querySelectorAll(".color-dot").forEach(dot => {
      dot.addEventListener("click", () => {
        colorInput.value = dot.dataset.color;
        document.querySelectorAll(".color-dot").forEach(d => d.style.outline = "none");
        dot.style.outline = "2px solid #fff";
      });
    });

    document.getElementById("exportBtn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(notes, null, 2)], {type: "application/json"});
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "notes-backup.json";
      a.click();
      URL.revokeObjectURL(a.href);
    });
    const fileInput = document.getElementById("fileInput");
    document.getElementById("importBtn").addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", async () => {
      const file = fileInput.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (!Array.isArray(data)) throw new Error("Invalid file");
        notes = data; save(notes); render();
      } catch (err) {
        alert("Import failed: " + err.message);
      } finally {
        fileInput.value = "";
      }
    });


const localQuotes = [
 { text: "The best way to predict the future is to invent it.", author: "Alan Kay" },
  { text: "Life is 10% what happens to us and 90% how we react to it.", author: "Charles R. Swindoll" },
  { text: "An unexamined life is not worth living.", author: "Socrates" },
  { text: "Your time is limited, so don’t waste it living someone else’s life.", author: "Steve Jobs" },
  { text: "If you cannot do great things, do small things in a great way.", author: "Napoleon Hill" },
  { text: "In the middle of every difficulty lies opportunity.", author: "Albert Einstein" },
  { text: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt" },
  { text: "Happiness is not something ready made. It comes from your own actions.", author: "Dalai Lama" },
  { text: "Turn your wounds into wisdom.", author: "Oprah Winfrey" },
  { text: "Everything you’ve ever wanted is on the other side of fear.", author: "George Addair" }
];

async function fetchQuote() {
  try {
    const res = await fetch("https://zenquotes.io/api/random");
    const j = await res.json();
    const q = j[0];
    return `“${q.q}” — ${q.a}`; // ✅ fixed keys
  } catch (err) {
    console.warn("Using local quote fallback:", err);
    const q = localQuotes[Math.floor(Math.random() * localQuotes.length)];
    return `“${q.text}” — ${q.author}`;
  }
}

document.getElementById("quoteBtn").addEventListener("click", async () => {
  const q = await fetchQuote();
  openEditor({ 
    title: "Quote", 
    content: q, 
    tags: ["inspiration"], 
    pinned: false, 
    color: "#a78bfa" 
  });
});


    function openEditor(note = null) {
      editingId = note?.id || null;
      titleInput.value = note?.title || "";
      contentInput.value = note?.content || "";
      tagsInput.value = (note?.tags || []).join(", ");
      pinInput.checked = !!note?.pinned;
      colorInput.value = note?.color || "";
      quoteBox.hidden = true;
      modal.showModal();
    }

    (async function init() {
      if (notes.length === 0) {
        notes.push({
          id: Math.random().toString(36).slice(2,10),
          title: "Welcome 👋",
          content: "This is your private notebook. Notes are saved in your browser using LocalStorage. Use Export to backup.",
          tags: ["getting-started"],
          pinned: true,
          color: "#2dd4bf",
          updatedAt: Date.now()
        });
        save(notes);
      }
      render();
      const q = await fetchQuote();
      if (q) { quoteBox.textContent = q; quoteBox.hidden = false; }
    })();
  