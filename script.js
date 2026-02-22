const SPREADSHEET_ID = "1kY5MZjFf-Q9YiIUmhyYa_ThUjOoij36cAP9rl1t8ilA";
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbzc6tm5z4e0P-VVyToJMc73Nzk1MDAw1rHFpf5ZyCGygFZ0TTfEO_TsDThvcrD34PbjTA/exec";

let masterAnggaran = [];
let historyPengajuan = [];
let userRoles = [];
let currentUser = null;
let isEditMode = false;

window.onload = async () => {
    await fetchUserRoles();
    initSearchLogic();
};

/* =======================================
   HELPER
======================================= */

function cleanStr(str) {
    return str ? str.replace(/^"|"$/g, '').trim() : "";
}

function parseNominal(str) {
    if (!str) return 0;
    const cleaned = str.replace(/[^\d]/g, '');
    return parseFloat(cleaned) || 0;
}

function isElevatedUser() {
    if (!currentUser) return false;
    return currentUser.role === 'admin' || currentUser.role === 'superuser';
}

/* =======================================
   SEARCH LOGIC
======================================= */

function initSearchLogic() {
    const searchInput = document.getElementById('budget-search-input');
    const searchResults = document.getElementById('search-results');

    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();

        if (query.length < 2) {
            searchResults.classList.add('hidden');
            return;
        }

        const hasFullAccess = isElevatedUser();

        const filtered = masterAnggaran.filter(item => {
            const matchQuery =
                item.nama.toLowerCase().includes(query) ||
                item.id.toLowerCase().includes(query);

            const matchUnit =
                hasFullAccess || item.unit === currentUser.unit;

            return matchQuery && matchUnit;
        });

        renderSearchResults(filtered);
    });
}

function renderSearchResults(results) {
    const container = document.getElementById('search-results');

    if (results.length === 0) {
        container.innerHTML =
            `<div class="p-5 text-center text-slate-400 italic text-sm">
                Mata anggaran tidak ditemukan...
            </div>`;
    } else {
        container.innerHTML = results.map(item => {
            const terpakai = historyPengajuan
                .filter(h => h.id_anggaran === item.id)
                .reduce((s, c) => s + c.nominal, 0);

            const sisa = item.pagu - terpakai;

            return `
                <div onclick="selectBudget('${item.id}','${item.nama}',${sisa})"
                     class="px-5 py-4 hover:bg-emerald-50 cursor-pointer border-b border-slate-50">
                    <div class="flex justify-between items-start mb-1">
                        <span class="text-xs font-black text-emerald-600 uppercase tracking-widest">
                            ${item.id}
                        </span>
                        <span class="text-[10px] font-bold">
                            Sisa: Rp ${sisa.toLocaleString('id-ID')}
                        </span>
                    </div>
                    <p class="text-sm font-bold text-slate-800">${item.nama}</p>
                    <p class="text-[10px] text-slate-400 mt-1">${item.unit}</p>
                </div>
            `;
        }).join('');
    }

    container.classList.remove('hidden');
}