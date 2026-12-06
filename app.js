
const APP_KEY = "pinjamin_users";
const SESSION_KEY = "pinjamin_session";
const BOOKING_KEY = "pinjamin_bookings";
const EXTRA_EQUIPMENT_KEY = "pinjamin_extra_equipment";
const INSPECTION_KEY = "pinjamin_inspections";

const defaultEquipmentData = [
    { id: 1, name: "Laptop", category: "Elektronik", icon: "💻", stock: 5 },
    { id: 2, name: "Tablet", category: "Elektronik", icon: "📱", stock: 4 },
    { id: 3, name: "Kalkulator", category: "Alat Tulis", icon: "🧮", stock: 8 },
    { id: 4, name: "Proyektor", category: "Presentasi", icon: "📽️", stock: 3 },
    { id: 5, name: "Pointer", category: "Presentasi", icon: "🔦", stock: 5 },
    { id: 6, name: "Keyboard", category: "Aksesoris", icon: "⌨️", stock: 6 },
    { id: 7, name: "Mouse", category: "Aksesoris", icon: "🖱️", stock: 8 },
    { id: 8, name: "Speaker", category: "Audio", icon: "🔊", stock: 3 },
    { id: 9, name: "Flashdisk", category: "Penyimpanan", icon: "💾", stock: 10 },
    { id: 10, name: "USB Hub", category: "Aksesoris", icon: "🔌", stock: 5 },
    { id: 11, name: "Adaptor", category: "Aksesoris", icon: "🔋", stock: 7 }
];

function getData(key, fallback = []) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return data ?? fallback;
    } catch {
        return fallback;
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getCurrentUser() {
    return getData(SESSION_KEY, null);
}

function requireRole(role) {
    const user = getCurrentUser();

    if (!user || user.role !== role) {
        window.location.href = role === "admin"
            ? "../login.html"
            : "pages/login.html";
        return false;
    }

    return true;
}

function getEquipmentList() {
    const extra = getData(EXTRA_EQUIPMENT_KEY, []);
    return [...defaultEquipmentData, ...extra];
}

let equipmentData = getEquipmentList();

function refreshEquipmentData() {
    equipmentData = getEquipmentList();
    return equipmentData;
}

function getEquipment(id) {
    return getEquipmentList().find(
        item => String(item.id) === String(id)
    );
}

function registerUser(name, email, password, role = "mahasiswa") {
    const users = getData(APP_KEY);

    name = name.trim();
    email = email.trim().toLowerCase();

    if (!name || !email || !password) {
        return { success: false, message: "Semua kolom wajib diisi." };
    }

    if (role !== "mahasiswa") {
        return { success: false, message: "Pendaftaran hanya tersedia untuk mahasiswa." };
    }

    if (users.some(user => user.email === email)) {
        return { success: false, message: "Email sudah terdaftar." };
    }

    users.push({
        name,
        email,
        password,
        role: "mahasiswa"
    });

    saveData(APP_KEY, users);

    return { success: true, message: "Registrasi berhasil." };
}

function loginUser(email, password) {
    const users = getData(APP_KEY);

    email = email.trim().toLowerCase();

    const user = users.find(item =>
        item.email === email &&
        item.password === password
    );

    if (!user) {
        return { success: false, message: "Email atau password salah." };
    }

    const session = {
        name: user.name,
        email: user.email,
        role: user.role
    };

    saveData(SESSION_KEY, session);

    return {
        success: true,
        role: user.role
    };
}

function logoutUser() {
    localStorage.removeItem(SESSION_KEY);
}

function createBooking(equipmentId, date, duration, purpose) {
    const user = getCurrentUser();

    if (!user) {
        return { success: false, message: "Silakan login terlebih dahulu." };
    }

    if (user.role !== "mahasiswa") {
        return { success: false, message: "Hanya mahasiswa yang dapat mengajukan peminjaman." };
    }

    if (!date || !duration || !purpose) {
        return { success: false, message: "Lengkapi semua data peminjaman." };
    }

    const equipment = getEquipment(equipmentId);

    if (!equipment) {
        return { success: false, message: "Peralatan tidak ditemukan." };
    }

    if (Number(equipment.stock) <= 0) {
        return { success: false, message: "Stok peralatan sedang habis." };
    }

    const bookings = getData(BOOKING_KEY);

    const booking = {
        id: Date.now(),
        equipmentId: equipment.id,
        equipment: equipment.name,
        user: user.name,
        email: user.email,
        userId: user.email,
        userName: user.name,
        userEmail: user.email,
        date,
        duration,
        purpose,
        status: "Menunggu",
        createdAt: new Date().toISOString()
    };

    bookings.push(booking);
    saveData(BOOKING_KEY, bookings);

    return {
        success: true,
        booking
    };
}

function getMyBookings() {
    const user = getCurrentUser();

    if (!user) return [];

    return getData(BOOKING_KEY).filter(
        booking => booking.email === user.email
    );
}

function getAllBookings() {
    return getData(BOOKING_KEY);
}

function updateBookingStatus(id, status) {
    const bookings = getData(BOOKING_KEY);

    const booking = bookings.find(
        item => String(item.id) === String(id)
    );

    if (!booking) return false;

    booking.status = status;
    booking.updatedAt = new Date().toISOString();

    saveData(BOOKING_KEY, bookings);

    return true;
}

function addEquipment(name, category, icon, stock, description = "") {
    const equipment = getData(EXTRA_EQUIPMENT_KEY, []);

    const newEquipment = {
        id: Date.now(),
        name,
        category,
        icon,
        stock: Number(stock),
        description
    };

    equipment.push(newEquipment);
    saveData(EXTRA_EQUIPMENT_KEY, equipment);
    refreshEquipmentData();

    return newEquipment;
}

function editEquipment(id, updatedData) {
    const equipment = getData(EXTRA_EQUIPMENT_KEY, []);

    const index = equipment.findIndex(
        item => String(item.id) === String(id)
    );

    if (index === -1) return false;

    equipment[index] = {
        ...equipment[index],
        ...updatedData,
        stock: Number(updatedData.stock)
    };

    saveData(EXTRA_EQUIPMENT_KEY, equipment);
    refreshEquipmentData();

    return true;
}

function deleteEquipment(id) {
    const equipment = getData(EXTRA_EQUIPMENT_KEY, []);

    const updated = equipment.filter(
        item => String(item.id) !== String(id)
    );

    if (updated.length === equipment.length) return false;

    saveData(EXTRA_EQUIPMENT_KEY, updated);
    refreshEquipmentData();

    return true;
}

function saveInspection(bookingId, condition, notes, date) {
    const inspections = getData(INSPECTION_KEY, []);

    const inspection = {
        bookingId,
        condition,
        notes,
        date,
        createdAt: new Date().toISOString()
    };

    inspections.push(inspection);
    saveData(INSPECTION_KEY, inspections);

    updateBookingStatus(bookingId, "Dikembalikan");

    return inspection;
}

function getInspections() {
    return getData(INSPECTION_KEY, []);
}

function showMessage(message) {
    alert(message);
}

function createAdminAccount(name, email, password) {
    const users = getData(APP_KEY);

    email = email.trim().toLowerCase();
    name = name.trim();

    if (!name || !email || !password) {
        return {
            success: false,
            message: "Semua data wajib diisi."
        };
    }

    if (users.some(user => user.email === email)) {
        return {
            success: false,
            message: "Email sudah digunakan."
        };
    }

    users.push({
        name,
        email,
        password,
        role: "admin"
    });

    saveData(APP_KEY, users);

    return {
        success: true,
        message: "Akun admin berhasil dibuat."
    };
}
