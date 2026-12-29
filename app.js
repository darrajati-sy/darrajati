const SUPABASE_URL = 'https://' + 'gqajfoupsiolnzvaumkx' + '.supabase.co';
const SUPABASE_KEY = 'sb_publishable_MJm85cJahyljSfUvnNIBhg_s3puqp-e';
const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;


let currentRole = 'user';
let currentPartsTab = 'agencies';
let currentPartCat = 'all';

let showroomsData = [];
let bikesData = [];
let partsData = [];
let maintenanceData = [];

async function loadCloudData() {
    const [resBikes, resParts, resShowrooms, resMaint] = await Promise.all([
        sb.from('bikes').select('*').order('id', { ascending: false }),
        sb.from('parts').select('*').order('id', { ascending: false }),
        sb.from('showrooms').select('*'),
        sb.from('maintenance').select('*')
    ]);
    if (resBikes.data) bikesData = resBikes.data;
    if (resParts.data) partsData = resParts.data;
    if (resShowrooms.data) showroomsData = resShowrooms.data;
    if (resMaint.data) maintenanceData = resMaint.data;
    renderAll();
}


function changeRole() {
    currentRole = document.getElementById('roleSelect').value;
localStorage.setItem('darrajati_role', currentRole);

    currentRole = document.getElementById('roleSelect').value;
    const names = { user: "حساب فردي", showroom: "صاحب معرض", agency: "وكالة / مركز", distributor: "موزع عام", maintenance: "مركز صيانة", admin: "الإدارة (Admin)" };
    document.getElementById('currentRoleName').innerText = names[currentRole];
    document.getElementById('distributorAccessBox').style.display = ['agency', 'distributor', 'admin'].includes(currentRole) ? 'flex' : 'none';
    document.getElementById('adminPanelCard').style.display = (currentRole === 'admin') ? 'block' : 'none';
    renderAll();
}

function openSection(id) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    window.scrollTo(0, 0);
}

function formatPrice(p) { return p > 0 ? Number(p).toLocaleString() + " ل.س" : "السعر حسب التواصل"; }

function waLink(phone, item) {
    return "https://wa.me" + phone + "?text=" + encodeURIComponent("مرحباً، شفت إعلانك على تطبيق دراجتي بخصوص: " + item);
}
function renderBikes() {
    const city = document.getElementById('cityFilter').value;
    const cond = document.getElementById('bikeConditionFilter').value;
    const maxP = document.getElementById('maxPriceFilter').value;
    const q = document.getElementById('globalSearch').value.toLowerCase();

    const list = bikesData.filter(b => (city === 'all' || b.city === city) && (cond === 'all' || b.cond === cond) && (!maxP || b.price <= maxP) && b.name.toLowerCase().includes(q));
    
    document.getElementById('bikesList').innerHTML = list.map(b => `
        <div class="card">
            ${b.featured ? '<span class="badge badge-featured">⭐ مميز</span>' : ''}<span class="badge badge-state">${b.cond}</span>
            <h4>${b.name} (${b.year || '2024'})</h4>
            <div class="price-tag">${formatPrice(b.price)} (${b.neg})</div>
            <div style="font-size:0.85rem; color:var(--gray);">📍 ${b.city} | البائع: ${b.seller}</div>
            <div class="action-buttons">
                <a href="${waLink(b.phone, b.name)}" target="_blank" class="btn btn-whatsapp">💬 واتساب</a>
                <a href="tel:+${b.phone}" class="btn btn-call">📞 اتصال</a>
                <button class="btn btn-disabled" onclick="alert('خدمة الشحن ستتوفر لاحقاً')">🚚 شحن</button>
            </div>
        </div>`).join('') || '<p>لا توجد نتائج.</p>';

    document.getElementById('featuredBikesContainer').innerHTML = bikesData.filter(b => b.featured).map(b => `
        <div class="card" style="border-right:4px solid var(--warning);">
            <strong>${b.name}</strong> - <span style="color:var(--primary); font-weight:bold;">${formatPrice(b.price)}</span>
            <div class="action-buttons">
                <a href="${waLink(b.phone, b.name)}" target="_blank" class="btn btn-whatsapp">💬 واتساب</a>
                <a href="tel:+${b.phone}" class="btn btn-call">📞 اتصال</a>
            </div>
        </div>`).join('');
}

function renderShowrooms() {
    const city = document.getElementById('cityFilter').value;
    document.getElementById('showroomsList').innerHTML = showroomsData.filter(s => city === 'all' || s.city === city).map(s => `
        <div class="card">
            <span class="badge badge-verified">✔️ موثّق</span><h4>${s.name}</h4>
            <p style="font-size:0.85rem; color:var(--gray);">📍 ${s.city} - ${s.area} | الدراجات: ${s.bikes_count}</p>
            <div class="action-buttons">
                <button class="btn btn-primary" onclick="openSection('sec-buy-bike')">الدراجات</button>
                <a href="${waLink(s.phone, s.name)}" target="_blank" class="btn btn-whatsapp">💬 واتساب</a>
                <a href="tel:+${s.phone}" class="btn btn-call">📞 اتصال</a>
            </div>
        </div>`).join('');
}

function switchPartsTab(t) {
    currentPartsTab = t;
    document.getElementById('tabAgencies').className = t === 'agencies' ? 'btn btn-primary' : 'btn btn-call';
    document.getElementById('tabIndividuals').className = t === 'individuals' ? 'btn btn-primary' : 'btn btn-call';
    renderParts();
}

function filterPartCategory(cat, el) {
    currentPartCat = cat;
    document.querySelectorAll('.cat-box').forEach(b => b.classList.remove('active'));
    el.classList.add('active');
    renderParts();
}

function renderParts() {
    const city = document.getElementById('cityFilter').value;
    const cc = document.getElementById('partCCFilter').value;
    const state = document.getElementById('partStateFilter').value;
    const q = document.getElementById('globalSearch').value.toLowerCase();

    const list = partsData.filter(p => p.qty > 0 && ((currentPartsTab === 'agencies' && p.type === 'agency') || (currentPartsTab === 'individuals' && p.type === 'individual')) && (currentPartCat === 'all' || p.cat === currentPartCat) && (city === 'all' || p.city === city) && (cc === 'all' || p.cc === cc) && (state === 'all' || p.state === state) && p.name.toLowerCase().includes(q));

    document.getElementById('partsList').innerHTML = list.map(p => `
        <div class="card">
            <span class="badge badge-cc">${p.cc}</span><span class="badge badge-state">${p.state}</span>
            <h4>${p.name}</h4>
            <div class="price-tag">${formatPrice(p.price)}</div>
            <div style="font-size:0.85rem; color:var(--gray);">🏪 ${p.seller} (${p.city}) | المتوفر: ${p.qty}</div>
            <div class="action-buttons">
                <a href="${waLink(p.phone, p.name)}" target="_blank" class="btn btn-whatsapp">💬 واتساب</a>
                <a href="tel:+${p.phone}" class="btn btn-call">📞 اتصال</a>
            </div>
        </div>`).join('') || '<p>لا توجد قطع مطابقة.</p>';
}

function renderMaintenance() {
    const city = document.getElementById('cityFilter').value;
    const type = document.getElementById('maintTypeFilter').value;
    document.getElementById('maintenanceList').innerHTML = maintenanceData.filter(m => (city === 'all' || m.city === city) && (type === 'all' || m.type === type)).map(m => `
        <div class="card">
            <span class="badge badge-cc">${m.type}</span><span class="badge badge-featured">${m.rating}</span>
            <h4>${m.name}</h4>
            <div style="font-size:0.85rem; color:var(--gray);">📍 ${m.city} - ${m.area} | طلبات خارجية: ${m.external}</div>
            <div class="action-buttons">
                <a href="${waLink(m.phone, 'طلب صيانة')}" target="_blank" class="btn btn-whatsapp">💬 واتساب</a>
                <a href="tel:+${m.phone}" class="btn btn-call">📞 اتصال</a>
            </div>
        </div>`).join('');
}

function handleGlobalSearch() { renderBikes(); renderParts(); }
function submitNewBike() { openShamCashModal(document.getElementById('newBikeAdType').value === 'featured' ? 25000 : 10000, 'نشر إعلان دراجة'); }

let pendingPayment = {};
function openShamCashModal(amt, title) {
    pendingPayment = { amt, title };
    document.getElementById('modalPaymentInfo').innerText = `${title} - ${Number(amt).toLocaleString()} ل.س`;
    openModal('shamCashModal');
}

function openModal(id) { document.getElementById(id).style.display = 'flex'; }
function closeModal(id) { document.getElementById(id).style.display = 'none'; }

async function confirmShamCash() {
    const tx = document.getElementById('txNumber').value || 'بدون رقم';
    await sb.from('sham_cash_payments').insert([{ title: pendingPayment.title, amount: pendingPayment.amt, tx_number: tx }]);
    
    const bikeName = document.getElementById('newBikeName').value;
    const bikePrice = document.getElementById('newBikePrice').value;
    if (bikeName && bikePrice) {
        const city = document.getElementById('cityFilter').value === 'all' ? 'دمشق' : document.getElementById('cityFilter').value;
        await sb.from('bikes').insert([{ name: bikeName, year: 2024, cond: 'مستعمل - معدل', price: Number(bikePrice), city: city, seller: 'معلن جديد', phone: '963911111111', featured: pendingPayment.amt == 25000 }]);
        document.getElementById('newBikeName').value = '';
        document.getElementById('newBikePrice').value = '';
    }
    alert('✅ تم إرسال إشعار الدفع وحفظ البيانات في السحابة!');
    closeModal('shamCashModal');
    loadCloudData();
}

function simulateAmeenSync() { alert('✅ تمت المزامنة مع برنامج الأمين بنجاح!'); }

async function saveCustomPart() {
    const name = document.getElementById('customPartName').value;
    if (!name) return;
    await sb.from('parts').insert([{
        name: name,
        cat: document.getElementById('customPartCat').value,
        cc: document.getElementById('customPartCC').value,
        state: 'جديد',
        price: parseInt(document.getElementById('customPartPrice').value) || 0,
        qty: 10,
        seller: 'متجرك الموثّق',
        type: 'agency',
        city: 'دمشق',
        phone: '963911111111'
    }]);
    document.getElementById('customPartName').value = '';
    closeModal('addPartModal');

    await loadCloudData();
    openSection('sec-parts');
}

function renderAll() { renderBikes(); renderShowrooms(); renderParts(); renderMaintenance(); }
    const savedRole = localStorage.getItem('darrajati_role');
if (savedRole) { document.getElementById('roleSelect').value = savedRole; changeRole(); }
loadCloudData();
