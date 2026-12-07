/* PinjamIn - localStorage edition */
const APP_KEY = "pinjamin_users";
const SESSION_KEY = "pinjamin_session";
const BOOKING_KEY = "pinjamin_bookings";
const EXTRA_EQUIPMENT_KEY = "pinjamin_extra_equipment";
const INSPECTION_KEY = "pinjamin_inspections";
const RETURN_KEY = "pinjamin_returns";
const NOTIFICATION_KEY = "pinjamin_notifications";
const EQUIPMENT_KEY = "pinjamin_equipment";

const defaultEquipmentData = [
    { id: 1, name: "Laptop", category: "Elektronik", icon: "💻", stock: 5, description: "Laptop untuk kebutuhan perkuliahan." },
    { id: 2, name: "Tablet", category: "Elektronik", icon: "📱", stock: 4, description: "Tablet untuk kegiatan akademik." },
    { id: 3, name: "Kalkulator", category: "Alat Tulis", icon: "🧮", stock: 8, description: "Kalkulator untuk perhitungan." },
    { id: 4, name: "Proyektor", category: "Presentasi", icon: "📽️", stock: 3, description: "Proyektor untuk presentasi." },
    { id: 5, name: "Pointer", category: "Presentasi", icon: "🔦", stock: 5, description: "Pointer presentasi." },
    { id: 6, name: "Keyboard", category: "Aksesoris", icon: "⌨️", stock: 6, description: "Keyboard tambahan." },
    { id: 7, name: "Mouse", category: "Aksesoris", icon: "🖱️", stock: 8, description: "Mouse tambahan." },
    { id: 8, name: "Speaker", category: "Audio", icon: "🔊", stock: 3, description: "Speaker untuk kegiatan." },
    { id: 9, name: "Flashdisk", category: "Penyimpanan", icon: "💾", stock: 10, description: "Media penyimpanan data." },
    { id: 10, name: "USB Hub", category: "Aksesoris", icon: "🔌", stock: 5, description: "USB hub tambahan." },
    { id: 11, name: "Adaptor", category: "Aksesoris", icon: "🔋", stock: 7, description: "Adaptor perangkat." }
];

function loadData(key, fallback = []) {
    try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
    } catch (error) {
        console.error(`Gagal membaca ${key}:`, error);
        return fallback;
    }
}
function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
}
function makeId(prefix = "") {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6).toUpperCase();
}
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[character]);
}

let equipmentData = loadData(EQUIPMENT_KEY, null);
if (!Array.isArray(equipmentData) || equipmentData.length === 0) {
    equipmentData = [...defaultEquipmentData, ...loadData(EXTRA_EQUIPMENT_KEY, [])];
    saveData(EQUIPMENT_KEY, equipmentData);
}

function getUsers() { return loadData(APP_KEY, []); }
function getCurrentUser() {
    const session = loadData(SESSION_KEY, null);
    if (!session) return null;
    return getUsers().find(user => String(user.id) === String(session.id)) || null;
}
function requireRole(role) {
    const user = getCurrentUser();
    if (!user || user.role !== role) {
        window.location.href = role === "admin" ? "../login.html" : "pages/login.html";
        return false;
    }
    return true;
}
function registerUser(name, email, password) {
    name = String(name || "").trim(); email = String(email || "").trim().toLowerCase();
    if (!name || !email || !password) return { success: false, message: "Semua kolom wajib diisi." };
    if (String(password).length < 6) return { success: false, message: "Password minimal 6 karakter." };
    const users = getUsers();
    if (users.some(user => user.email.toLowerCase() === email)) return { success: false, message: "Email sudah terdaftar. Silakan gunakan email lain." };
    const user = { id: makeId("M"), name, email, password: String(password), role: "mahasiswa", createdAt: new Date().toISOString() };
    users.push(user); saveData(APP_KEY, users);
    return { success: true, user: { id: user.id, name, email, role: user.role }, message: "Registrasi berhasil. Silakan login." };
}
function loginUser(email, password) {
    email = String(email || "").trim().toLowerCase();
    if (!email || !password) return { success: false, message: "Email dan password wajib diisi." };
    const user = getUsers().find(item => item.email.toLowerCase() === email && item.password === String(password));
    if (!user) return { success: false, message: "Email atau password salah." };
    saveData(SESSION_KEY, { id: user.id, loginAt: new Date().toISOString() });
    return { success: true, role: user.role, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}
function logoutUser() { localStorage.removeItem(SESSION_KEY); return true; }
function createAdminAccount(name, email, password) {
    name = String(name || "").trim(); email = String(email || "").trim().toLowerCase();
    if (!name || !email || !password) return { success: false, message: "Semua kolom wajib diisi." };
    if (String(password).length < 6) return { success: false, message: "Password minimal 6 karakter." };
    const users = getUsers();
    if (users.some(user => user.email.toLowerCase() === email)) return { success: false, message: "Email sudah terdaftar." };
    if (users.some(user => user.role === "admin")) return { success: false, message: "Akun admin sudah dibuat. Silakan login sebagai admin." };
    users.push({ id: makeId("A"), name, email, password: String(password), role: "admin", createdAt: new Date().toISOString() });
    saveData(APP_KEY, users);
    return { success: true, message: "Akun admin berhasil dibuat. Silakan login." };
}

function getEquipmentList() { equipmentData = loadData(EQUIPMENT_KEY, [...defaultEquipmentData]); return equipmentData; }
function refreshEquipmentData() { return getEquipmentList(); }
function getEquipment(id) { return getEquipmentList().find(item => String(item.id) === String(id)) || null; }
function addEquipment(name, category, icon, stock, description = "") {
    const items = getEquipmentList();
    if (items.some(item => item.name.toLowerCase() === String(name).toLowerCase())) return null;
    const item = { id: Math.max(0, ...items.map(x => Number(x.id) || 0)) + 1, name: String(name).trim(), category, icon, stock: Number(stock), description };
    items.push(item); saveData(EQUIPMENT_KEY, items); equipmentData = items; return item;
}
function editEquipment(id, updatedData) {
    const items = getEquipmentList(); const index = items.findIndex(item => String(item.id) === String(id));
    if (index < 0) return false;
    items[index] = { ...items[index], ...updatedData, id: items[index].id, stock: Number(updatedData.stock) };
    saveData(EQUIPMENT_KEY, items); equipmentData = items; return true;
}
function deleteEquipment(id) {
    const items = getEquipmentList();
    if (loadData(BOOKING_KEY, []).some(b => String(b.equipmentId) === String(id) && !["Ditolak", "Dikembalikan"].includes(b.status))) return false;
    const next = items.filter(item => String(item.id) !== String(id));
    saveData(EQUIPMENT_KEY, next); equipmentData = next; return next.length !== items.length;
}

function getAllBookings() { return loadData(BOOKING_KEY, []).slice().sort((a,b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)); }
function getMyBookings() { const user = getCurrentUser(); return user ? getAllBookings().filter(item => String(item.userId) === String(user.id)) : []; }
function createBooking(equipmentId, date, duration, purpose) {
    const user = getCurrentUser();
    if (!user) return { success: false, message: "Silakan login terlebih dahulu." };
    if (user.role !== "mahasiswa") return { success: false, message: "Hanya mahasiswa yang dapat mengajukan peminjaman." };
    if (!date || !duration || !String(purpose || "").trim()) return { success: false, message: "Lengkapi semua data peminjaman." };
    const equipment = getEquipment(equipmentId);
    if (!equipment) return { success: false, message: "Peralatan tidak ditemukan." };
    if (Number(equipment.stock) <= 0) return { success: false, message: "Stok peralatan sedang habis." };
    const booking = { id: makeId("P"), equipmentId: equipment.id, equipment: equipment.name, equipment_name: equipment.name, user: user.name, email: user.email, userId: user.id, userName: user.name, userEmail: user.email, user_name: user.name, user_email: user.email, date, borrowing_date: date, duration: String(duration), purpose: String(purpose).trim(), status: "Menunggu", createdAt: new Date().toISOString(), created_at: new Date().toISOString() };
    const bookings = loadData(BOOKING_KEY, []); bookings.push(booking); saveData(BOOKING_KEY, bookings);
    return { success: true, booking };
}
function updateBookingStatus(id, status) {
    const bookings = loadData(BOOKING_KEY, []); const index = bookings.findIndex(item => String(item.id) === String(id));
    if (index < 0) return false;
    const oldStatus = bookings[index].status;
    if (oldStatus === status) return true;
    const equipment = getEquipment(bookings[index].equipmentId);
    if (status === "Disetujui" && oldStatus !== "Disetujui") {
        if (!equipment || Number(equipment.stock) < 1) return false;
        equipment.stock = Number(equipment.stock) - 1; saveData(EQUIPMENT_KEY, getEquipmentList());
    }
    if (status === "Dikembalikan" && oldStatus !== "Dikembalikan" && equipment) {
        equipment.stock = Number(equipment.stock) + 1; saveData(EQUIPMENT_KEY, getEquipmentList());
    }
    bookings[index].status = status; bookings[index].updatedAt = new Date().toISOString();
    saveData(BOOKING_KEY, bookings); return true;
}
function createReturnRequest(bookingId, date, condition, notes = "") {
    const user = getCurrentUser(); if (!user || user.role !== "mahasiswa") return { success: false, message: "Silakan login sebagai mahasiswa." };
    const bookings = loadData(BOOKING_KEY, []); const index = bookings.findIndex(b => String(b.id) === String(bookingId) && String(b.userId) === String(user.id));
    if (index < 0) return { success: false, message: "Data peminjaman tidak ditemukan." };
    const booking = bookings[index];
    if (booking.status !== "Disetujui" && booking.status !== "Diterima") return { success: false, message: "Peminjaman belum dapat dikembalikan." };
    const returns = loadData(RETURN_KEY, []);
    if (returns.some(item => String(item.booking_id) === String(bookingId))) return { success: false, message: "Pengajuan pengembalian sudah pernah dibuat." };
    const request = { id: makeId("R"), booking_id: booking.id, return_date: date, condition, notes, status: "Menunggu", created_at: new Date().toISOString() };
    returns.push(request); saveData(RETURN_KEY, returns);
    booking.status = "Menunggu Pengembalian"; booking.returnRequest = { date, condition, notes }; booking.updatedAt = new Date().toISOString();
    saveData(BOOKING_KEY, bookings);
    return { success: true, request };
}
function getAllReturns() { return loadData(RETURN_KEY, []).filter(item => item.status === "Menunggu"); }
function saveInspection(bookingId, condition, notes, date) {
    const user = getCurrentUser(); if (!user || user.role !== "admin") return null;
    const inspections = loadData(INSPECTION_KEY, []);
    if (inspections.some(item => String(item.bookingId) === String(bookingId))) return null;
    const inspection = { bookingId, condition, notes, date, inspectedBy: user.email, createdAt: new Date().toISOString() };
    inspections.push(inspection); saveData(INSPECTION_KEY, inspections);
    const bookings = loadData(BOOKING_KEY, []); const index = bookings.findIndex(item => String(item.id) === String(bookingId));
    if (index < 0 || bookings[index].status !== "Menunggu Pengembalian") return null;
    bookings[index].inspection = inspection; bookings[index].status = "Dikembalikan"; bookings[index].updatedAt = new Date().toISOString(); saveData(BOOKING_KEY, bookings);
    const returns = loadData(RETURN_KEY, []); const r = returns.find(item => String(item.booking_id) === String(bookingId)); if (r) r.status = "Diterima"; saveData(RETURN_KEY, returns);
    const equipment = getEquipment(bookings[index].equipmentId); if (equipment) { equipment.stock = Number(equipment.stock) + 1; saveData(EQUIPMENT_KEY, getEquipmentList()); }
    return inspection;
}
function getInspections() { return loadData(INSPECTION_KEY, []); }
function getMyNotifications() { const user = getCurrentUser(); return user ? loadData(NOTIFICATION_KEY, []).filter(n => String(n.userId) === String(user.id)) : []; }
function createNotification(userId, title, message) { const list = loadData(NOTIFICATION_KEY, []); const item = { id: makeId("N"), userId, title, message, is_read: false, created_at: new Date().toISOString() }; list.push(item); saveData(NOTIFICATION_KEY, list); return item; }
function markNotificationRead(id) { const list = loadData(NOTIFICATION_KEY, []); const item = list.find(n => String(n.id) === String(id)); if (!item) return false; item.is_read = true; saveData(NOTIFICATION_KEY, list); return true; }
function showMessage(message) { alert(message); }
