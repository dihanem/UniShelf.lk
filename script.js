/* ==========================================================================
   UniShelf - Peer-to-Peer Campus Exchange Logic (script.js)
   ========================================================================== */

// --- INITIAL SEED DATA ---
const defaultListings = [
  {
    id: 101,
    title: "Organizational Behavior (Robbins & Judge) - 18th Ed",
    course: "HRM 2201",
    category: "Textbooks",
    price: 1850,
    condition: "Like New",
    openToSwap: true,
    status: "Available",
    seller: "Sanduni W. (Batch '23)",
    rating: "4.9",
    swapsCount: 14,
    endorsements: ["Accurate Condition", "Includes Past Papers"],
    meetup: "Management Faculty Canteen",
    icon: "📘",
    description: "Clean pages with zero highlighting. Includes printed 2024 & 2025 mid-semester past paper answers. Willing to swap for an E-Commerce or Quality Management textbook.",
    qa: [
      { author: "Kasun M.", role: "Buyer", text: "Does this include the case study summaries at the back?", time: "2h ago" },
      { author: "Sanduni W.", role: "Seller", text: "Yes! All chapter case study notes are intact.", time: "1h ago" }
    ]
  },
  {
    id: 102,
    title: "Casio fx-991ES PLUS Scientific Calculator (Original)",
    course: "ACF 2102",
    category: "Calculators & Tech",
    price: 3200,
    condition: "Good (Light Notes)",
    openToSwap: false,
    status: "Available",
    seller: "Tharindu R. (Batch '22)",
    rating: "5.0",
    swapsCount: 21,
    endorsements: ["Punctual Meetup", "Verified Original"],
    meetup: "Main Library Entrance",
    icon: "🧮",
    description: "Used for Computerized Accounting and Financial Management exams. Battery recently replaced, slide cover included.",
    qa: [
      { author: "Dilani K.", role: "Buyer", text: "Is the solar panel working properly?", time: "Yesterday" },
      { author: "Tharindu R.", role: "Seller", text: "Yes, 100% functional—you can test it during the meetup.", time: "Yesterday" }
    ]
  },
  {
    id: 103,
    title: "Business Communication & Presentation Handbook + Slide Deck",
    course: "MGS 2102",
    category: "Lecture Notes",
    price: 750,
    condition: "Like New",
    openToSwap: true,
    status: "Available",
    seller: "Dinuka J. (Batch '24)",
    rating: "4.8",
    swapsCount: 7,
    endorsements: ["Helpful Senior", "A-Grade Notes"],
    meetup: "Arts Theater Steps",
    icon: "📝",
    description: "Spiral-bound lecture compilation covering report writing, business proposals, and viva prep checklists.",
    qa: []
  },
  {
    id: 104,
    title: "Cotton Lab Coat (Size M) + Safety Goggles Set",
    course: "CHE 1104",
    category: "Lab & Study Gear",
    price: 1400,
    condition: "Like New",
    openToSwap: false,
    status: "Reserved",
    seller: "Ravindi P. (Batch '23)",
    rating: "4.9",
    swapsCount: 9,
    endorsements: ["Clean Condition", "Fast Reply"],
    meetup: "Science Faculty Lobby",
    icon: "🥼",
    description: "Freshly laundered thick cotton lab coat with zero stains. Used for only one semester.",
    qa: []
  }
];

const defaultISOs = [
  {
    id: 201,
    item: "Financial Accounting & Reporting Textbook (or PDF + Print)",
    course: "ACF 2102",
    budget: 1600,
    student: "Hiruni T. (Batch '25)",
    time: "3 hours ago",
    replies: [
      { sender: "Chamath D. (Batch '23)", note: "I have the 2024 edition in good condition! Can hand over tomorrow near the library for LKR 1,500." }
    ]
  },
  {
    id: 202,
    item: "E-Commerce & Digital Business Strategy Reference Book",
    course: "MGS 2203",
    budget: 2000,
    student: "Isuru B. (Batch '24)",
    time: "1 day ago",
    replies: []
  }
];

// --- STATE MANAGEMENT ---
let listings = JSON.parse(localStorage.getItem('unishelf_listings')) || defaultListings;
let isoRequests = JSON.parse(localStorage.getItem('unishelf_isos')) || defaultISOs;
let activeCategory = 'All';

function saveState() {
  localStorage.setItem('unishelf_listings', JSON.stringify(listings));
  localStorage.setItem('unishelf_isos', JSON.stringify(isoRequests));
  updateStats();
}

function resetDemoData() {
  localStorage.removeItem('unishelf_listings');
  localStorage.removeItem('unishelf_isos');
  listings = JSON.parse(JSON.stringify(defaultListings));
  isoRequests = JSON.parse(JSON.stringify(defaultISOs));
  renderMarketplace();
  renderISO();
  updateStats();
}

function updateStats() {
  document.getElementById('stat-listings').textContent = listings.length;
  document.getElementById('iso-count-badge').textContent = isoRequests.length;
}

// --- TAB NAVIGATION ---
function switchTab(tab) {
  const mView = document.getElementById('view-marketplace');
  const iView = document.getElementById('view-iso');
  const mBtn = document.getElementById('tab-marketplace');
  const iBtn = document.getElementById('tab-iso');

  if (tab === 'marketplace') {
    mView.classList.remove('hidden');
    iView.classList.add('hidden');
    mBtn.className = "px-3 py-1.5 rounded-md text-sm font-medium bg-white text-slate-900 shadow-sm transition";
    iBtn.className = "px-3 py-1.5 rounded-md text-sm font-medium text-slate-600 hover:text-slate-900 transition flex items-center gap-1.5";
  } else {
    mView.classList.add('hidden');
    iView.classList.remove('hidden');
    iBtn.className = "px-3 py-1.5 rounded-md text-sm font-medium bg-white text-slate-900 shadow-sm transition flex items-center gap-1.5";
    mBtn.className = "px-3 py-1.5 rounded-md text-sm font-medium text-slate-600 hover:text-slate-900 transition";
    renderISO();
  }
}

// --- CATEGORY FILTER ---
function setCategory(cat) {
  activeCategory = cat;
  document.querySelectorAll('.cat-btn').forEach(btn => {
    if (btn.dataset.cat === cat) {
      btn.className = "cat-btn px-3 py-1.5 rounded-full text-xs font-medium bg-indigo-600 text-white";
    } else {
      btn.className = "cat-btn px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200";
    }
  });
  renderMarketplace();
}

// --- RENDER MARKETPLACE ---
function renderMarketplace() {
  const query = document.getElementById('search-input').value.toLowerCase().trim();
  const swapOnly = document.getElementById('swap-only-filter').checked;
  const grid = document.getElementById('listings-grid');
  const empty = document.getElementById('empty-state');

  const filtered = listings.filter(item => {
    const matchesCat = activeCategory === 'All' || item.category === activeCategory;
    const matchesSwap = !swapOnly || item.openToSwap;
    const matchesQuery = !query ||
      item.title.toLowerCase().includes(query) ||
      item.course.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query);
    return matchesCat && matchesSwap && matchesQuery;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  grid.innerHTML = filtered.map(item => `
    <div onclick="openDetailModal(${item.id})"
      class="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition cursor-pointer flex flex-col justify-between overflow-hidden group">
      <div>
        <!-- Card Top Visual -->
        <div class="h-36 bg-slate-100 flex items-center justify-center relative border-b border-slate-100">
          <span class="text-5xl group-hover:scale-110 transition-transform">${item.icon || '📚'}</span>
          <span class="absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-md bg-slate-900 text-white tracking-wide">
            ${item.course}
          </span>
          <span class="absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full ${
            item.status === 'Available' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
          }">
            ${item.status}
          </span>
          ${item.openToSwap ? `
            <span class="absolute bottom-2.5 left-3 text-[11px] font-medium px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
              🔄 Open to Swap
            </span>` : ''}
        </div>

        <!-- Card Body -->
        <div class="p-4">
          <div class="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>${item.category}</span>
            <span>${item.condition}</span>
          </div>
          <h3 class="font-semibold text-slate-900 line-clamp-2 leading-snug group-hover:text-indigo-600 transition">
            ${item.title}
          </h3>
          <div class="mt-3 text-lg font-bold text-slate-900">
            LKR ${Number(item.price).toLocaleString()}
          </div>
        </div>
      </div>

      <!-- Seller Social Trust Footer -->
      <div class="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
        <div class="flex items-center gap-1.5 truncate">
          <span class="text-indigo-600 font-bold" title="Verified University Student">✓</span>
          <span class="font-medium text-slate-700 truncate">${item.seller}</span>
        </div>
        <div class="flex items-center gap-2 shrink-0 text-slate-600">
          <span>★ ${item.rating}</span>
          <span>• 💬 ${item.qa.length}</span>
        </div>
      </div>
    </div>
  `).join('');
}

// --- LISTING DETAIL MODAL & SOCIAL Q&A ---
function openDetailModal(id) {
  const item = listings.find(l => l.id === id);
  if (!item) return;

  const shareText = encodeURIComponent(`Check out this listing on UniShelf (${item.course}): ${item.title} for LKR ${item.price} — Meetup at ${item.meetup}`);
  const waShareUrl = `https://wa.me/?text=${shareText}`;

  const qaHtml = item.qa.length > 0
    ? item.qa.map(q => `
        <div class="p-3 rounded-lg ${q.role === 'Seller' ? 'bg-indigo-50/70 border border-indigo-100 ml-4' : 'bg-slate-50 border border-slate-200'}">
          <div class="flex items-center justify-between text-xs mb-1">
            <span class="font-semibold text-slate-800">${q.author}
              <span class="ml-1 text-[10px] px-1.5 py-0.2 rounded ${q.role === 'Seller' ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700'}">${q.role}</span>
            </span>
            <span class="text-slate-400">${q.time}</span>
          </div>
          <p class="text-sm text-slate-700">${q.text}</p>
        </div>
      `).join('')
    : `<p class="text-xs text-slate-500 italic">No public questions yet. Ask about edition, notes, or campus handoff time below.</p>`;

  document.getElementById('detail-modal-content').innerHTML = `
    <div class="p-6 border-b border-slate-200 flex items-start justify-between gap-4">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-2">
          <span class="text-xs font-bold px-2.5 py-0.5 rounded bg-slate-900 text-white">${item.course}</span>
          <span class="text-xs font-medium px-2.5 py-0.5 rounded bg-slate-100 text-slate-700">${item.condition}</span>
          ${item.openToSwap ? '<span class="text-xs font-medium px-2.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">🔄 Open to Swap</span>' : ''}
        </div>
        <h2 class="text-xl font-bold text-slate-900">${item.title}</h2>
      </div>
      <button onclick="closeModal('detail-modal')" class="text-slate-400 hover:text-slate-600 text-2xl leading-none">&times;</button>
    </div>

    <div class="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
      <!-- Price & Action Row -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div>
          <div class="text-xs text-slate-500">Asking Price (Cash on Campus Meetup)</div>
          <div class="text-2xl font-bold text-slate-900">LKR ${Number(item.price).toLocaleString()}</div>
          <div class="text-xs text-slate-600 mt-0.5">📍 Preferred Handoff: <strong>${item.meetup}</strong></div>
        </div>
        <div class="flex flex-col gap-2">
          ${item.status === 'Available'
            ? `<button onclick="reserveItem(${item.id})" class="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg shadow-sm transition">
                Reserve for Meetup
              </button>`
            : `<button disabled class="bg-amber-100 text-amber-800 text-sm font-semibold px-5 py-2.5 rounded-lg cursor-not-allowed">
                ✓ Reserved by Student
              </button>`
          }
          <a href="${waShareUrl}" target="_blank" rel="noopener"
            class="text-center text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-lg transition">
            📲 Share to Batch WhatsApp Group
          </a>
        </div>
      </div>

      <!-- Description -->
      <div>
        <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Item Details</h4>
        <p class="text-sm text-slate-700 leading-relaxed">${item.description}</p>
      </div>

      <!-- Verified Seller Reputation Card -->
      <div class="border border-slate-200 rounded-xl p-4">
        <div class="flex items-center justify-between">
          <div>
            <div class="flex items-center gap-1.5">
              <span class="font-semibold text-sm text-slate-900">${item.seller}</span>
              <span class="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full font-medium">✓ Verified ID</span>
            </div>
            <div class="text-xs text-slate-500 mt-1">★ ${item.rating} Peer Rating • ${item.swapsCount} Completed Campus Exchanges</div>
          </div>
        </div>
        <div class="flex flex-wrap gap-1.5 mt-3">
          ${item.endorsements.map(tag => `<span class="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full">👍 ${tag}</span>`).join('')}
        </div>
      </div>

      <!-- Public Buyer-Seller Q&A Thread (Social Commerce Feature) -->
      <div>
        <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">Public Buyer-Seller Q&A (${item.qa.length})</h4>
        <div class="space-y-2.5 mb-3">
          ${qaHtml}
        </div>
        <form onsubmit="addQuestion(event, ${item.id})" class="flex gap-2">
          <input type="text" id="qa-input-${item.id}" required placeholder="Ask a public question about this item..."
            class="flex-1 text-sm px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
          <button type="submit" class="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-lg">
            Post Q&A
          </button>
        </form>
      </div>
    </div>
  `;

  openModal('detail-modal');
}

function addQuestion(e, id) {
  e.preventDefault();
  const input = document.getElementById(`qa-input-${id}`);
  const text = input.value.trim();
  if (!text) return;

  const item = listings.find(l => l.id === id);
  item.qa.push({
    author: "You (Student)",
    role: "Buyer",
    text: text,
    time: "Just now"
  });
  saveState();
  renderMarketplace();
  openDetailModal(id);
}

function reserveItem(id) {
  const item = listings.find(l => l.id === id);
  if (!item) return;
  item.status = 'Reserved';
  saveState();
  renderMarketplace();
  openDetailModal(id);
}

// --- CREATE NEW LISTING ---
function handleNewListing(e) {
  e.preventDefault();
  const catIcons = {
    'Textbooks': '📘',
    'Calculators & Tech': '🧮',
    'Lab & Study Gear': '🥼',
    'Lecture Notes': '📝'
  };
  const category = document.getElementById('new-category').value;

  const newItem = {
    id: Date.now(),
    title: document.getElementById('new-title').value.trim(),
    course: document.getElementById('new-course').value.trim().toUpperCase(),
    category: category,
    price: Number(document.getElementById('new-price').value),
    condition: document.getElementById('new-condition').value,
    openToSwap: document.getElementById('new-swap').checked,
    status: 'Available',
    seller: document.getElementById('new-seller').value.trim(),
    rating: "5.0",
    swapsCount: 1,
    endorsements: ["Verified Student"],
    meetup: document.getElementById('new-meetup').value.trim(),
    icon: catIcons[category] || '📚',
    description: document.getElementById('new-desc').value.trim() || "Available for on-campus handoff.",
    qa: []
  };

  listings.unshift(newItem);
  saveState();
  renderMarketplace();
  e.target.reset();
  closeModal('post-modal');
}

// --- ISO BOARD LOGIC ---
function renderISO() {
  const container = document.getElementById('iso-list');
  container.innerHTML = isoRequests.map(req => `
    <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span class="text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 mr-2">${req.course}</span>
          <span class="text-xs text-slate-500">Posted by <strong>${req.student}</strong> • ${req.time}</span>
          <h3 class="font-bold text-slate-900 text-base mt-1">Looking for: ${req.item}</h3>
        </div>
        <div class="text-sm font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200 self-start">
          Budget: ~LKR ${Number(req.budget).toLocaleString()}
        </div>
      </div>

      ${req.replies.length > 0 ? `
        <div class="space-y-2 pt-2 border-t border-slate-100">
          ${req.replies.map(r => `
            <div class="text-sm bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span class="font-semibold text-indigo-700">✓ ${r.sender}:</span>
              <span class="text-slate-700">${r.note}</span>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <form onsubmit="replyISO(event, ${req.id})" class="flex gap-2 pt-1">
        <input type="text" id="iso-reply-${req.id}" required placeholder="Have this item? Reply with condition & meetup availability..."
          class="flex-1 text-sm px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
        <button type="submit" class="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium px-4 py-2 rounded-lg shrink-0">
          Offer Item
        </button>
      </form>
    </div>
  `).join('');
}

function handleNewISO(e) {
  e.preventDefault();
  isoRequests.unshift({
    id: Date.now(),
    item: document.getElementById('iso-item').value.trim(),
    course: document.getElementById('iso-course').value.trim().toUpperCase(),
    budget: Number(document.getElementById('iso-budget').value),
    student: document.getElementById('iso-student').value.trim(),
    time: "Just now",
    replies: []
  });
  saveState();
  renderISO();
  e.target.reset();
  closeModal('iso-modal');
}

function replyISO(e, id) {
  e.preventDefault();
  const input = document.getElementById(`iso-reply-${id}`);
  const note = input.value.trim();
  if (!note) return;

  const req = isoRequests.find(r => r.id === id);
  req.replies.push({
    sender: "You (Verified Student)",
    note: note
  });
  saveState();
  renderISO();
}

// --- MODAL HELPERS ---
function openModal(id) {
  document.getElementById(id).classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

// --- INITIALIZE APP ---
updateStats();
renderMarketplace();
