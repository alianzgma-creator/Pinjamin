
const supabaseDB = window.supabaseClient;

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

let equipmentData = [...defaultEquipmentData];

function checkConnection() {
    if (!window.supabaseClient) {
        throw new Error(
            "Supabase belum terhubung. Periksa supabase-config.js."
        );
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

async function getCurrentUser() {
    checkConnection();

    try {
        const { data: { user }, error } =
            await supabaseDB.auth.getUser();

        if (error || !user) {
            return null;
        }

        const { data: profile, error: profileError } =
            await supabaseDB
                .from("profiles")
                .select("id, name, email, role")
                .eq("id", user.id)
                .maybeSingle();

        if (profileError) {
            console.error("Gagal mengambil profil:", profileError);
            return null;
        }

        if (!profile) {
            console.error("Profil pengguna tidak ditemukan.");
            return null;
        }

        return {
            id: user.id,
            name: profile.name || user.user_metadata?.name || "",
            email: profile.email || user.email || "",
            role: profile.role
        };

    } catch (error) {
        console.error("Gagal memeriksa pengguna:", error);
        return null;
    }
}

async function requireRole(role) {
    const user = await getCurrentUser();

    if (!user || user.role !== role) {
        const path = role === "admin"
            ? "../login.html"
            : "pages/login.html";

        window.location.href = path;
        return false;
    }

    return true;
}

async function registerUser(name, email, password) {
    checkConnection();

    name = String(name || "").trim();
    email = String(email || "").trim().toLowerCase();

    if (!name || !email || !password) {
        return {
            success: false,
            message: "Semua kolom wajib diisi."
        };
    }

    if (password.length < 6) {
        return {
            success: false,
            message: "Password minimal 6 karakter."
        };
    }

    try {
        const { data, error } = await supabaseDB.auth.signUp({
            email,
            password,
            options: {
                data: { name }
            }
        });

        if (error) {
            return {
                success: false,
                message: error.message
            };
        }

        return {
            success: true,
            user: data.user,
            message: data.session
                ? "Registrasi berhasil. Silakan login."
                : "Registrasi berhasil. Silakan periksa email untuk konfirmasi."
        };

    } catch (error) {
        console.error("Registrasi gagal:", error);

        return {
            success: false,
            message: "Terjadi kesalahan saat registrasi."
        };
    }
}

async function loginUser(email, password) {
    checkConnection();

    email = String(email || "").trim().toLowerCase();

    if (!email || !password) {
        return {
            success: false,
            message: "Email dan password wajib diisi."
        };
    }

    try {
        const { data, error } =
            await supabaseDB.auth.signInWithPassword({
                email,
                password
            });

        if (error) {
    console.error("Login Supabase gagal:", error);

    return {
        success: false,
        message: error.message
    };
}

        const { data: profile, error: profileError } =
            await supabaseDB
                .from("profiles")
                .select("id, role, name, email")
                .eq("id", data.user.id)
                .maybeSingle();

        if (profileError || !profile) {
            console.error(
                "Profil pengguna gagal ditemukan:",
                profileError
            );

            await supabaseDB.auth.signOut();

            return {
                success: false,
                message: "Profil pengguna tidak ditemukan."
            };
        }

        return {
            success: true,
            role: profile.role,
            user: {
                id: data.user.id,
                name: profile.name,
                email: profile.email
            }
        };

    } catch (error) {
        console.error("Login gagal:", error);

        return {
            success: false,
            message: "Tidak dapat terhubung ke server. Periksa koneksi internet."
        };
    }
}

async function logoutUser() {
    checkConnection();

    const { error } = await supabaseDB.auth.signOut();

    if (error) {
        console.error("Logout gagal:", error);
        return false;
    }

    return true;
}

async function getEquipmentList() {
    checkConnection();

    const { data, error } = await supabaseDB
        .from("equipment")
        .select("*")
        .order("id");

    if (error) {
        console.error("Gagal mengambil peralatan:", error);
        return [];
    }

    equipmentData = data || [];

    return equipmentData;
}

async function refreshEquipmentData() {
    return await getEquipmentList();
}

async function getEquipment(id) {
    checkConnection();

    const { data, error } = await supabaseDB
        .from("equipment")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (error) {
        console.error("Gagal mengambil detail peralatan:", error);
        return null;
    }

    return data;
}

async function createBooking(equipmentId, date, duration, purpose) {
    checkConnection();

    const user = await getCurrentUser();

    if (!user) {
        return {
            success: false,
            message: "Silakan login terlebih dahulu."
        };
    }

    if (user.role !== "mahasiswa") {
        return {
            success: false,
            message: "Hanya mahasiswa yang dapat mengajukan peminjaman."
        };
    }

    if (!date || !duration || !purpose) {
        return {
            success: false,
            message: "Lengkapi semua data peminjaman."
        };
    }

    const equipment = await getEquipment(equipmentId);

    if (!equipment) {
        return {
            success: false,
            message: "Peralatan tidak ditemukan."
        };
    }

    if (Number(equipment.stock) <= 0) {
        return {
            success: false,
            message: "Stok peralatan sedang habis."
        };
    }

    const { data, error } = await supabaseDB
        .from("bookings")
        .insert({
            user_id: user.id,
            equipment_id: equipment.id,
            equipment_name: equipment.name,
            user_name: user.name,
            user_email: user.email,
            borrowing_date: date,
            duration: String(duration),
            purpose: purpose,
            status: "Menunggu"
        })
        .select()
        .single();

    if (error) {
        console.error("Gagal membuat peminjaman:", error);

        return {
            success: false,
            message: error.message
        };
    }

    return {
        success: true,
        booking: mapBooking(data)
    };
}

function mapBooking(booking) {
    return {
        id: booking.id,
        equipmentId: booking.equipment_id,
        equipment: booking.equipment_name,
        equipment_name: booking.equipment_name,
        user: booking.user_name,
        email: booking.user_email,
        userId: booking.user_id,
        userName: booking.user_name,
        userEmail: booking.user_email,
        user_name: booking.user_name,
        user_email: booking.user_email,
        date: booking.borrowing_date,
        borrowing_date: booking.borrowing_date,
        duration: booking.duration,
        purpose: booking.purpose,
        status: booking.status,
        createdAt: booking.created_at,
        created_at: booking.created_at
    };
}

async function getMyBookings() {
    checkConnection();

    const user = await getCurrentUser();

    if (!user) {
        return [];
    }

    const { data, error } = await supabaseDB
        .from("bookings")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Gagal mengambil peminjaman:", error);
        return [];
    }

    return (data || []).map(mapBooking);
}

async function getAllBookings() {
    checkConnection();

    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
        console.error("Hanya admin yang dapat melihat semua peminjaman.");
        return [];
    }

    const { data, error } = await supabaseDB
        .from("bookings")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Gagal mengambil semua peminjaman:", error);
        return [];
    }

    return (data || []).map(mapBooking);
}

async function updateBookingStatus(id, status) {
    checkConnection();

    const { error } = await supabaseDB
        .from("bookings")
        .update({
            status: status,
            updated_at: new Date().toISOString()
        })
        .eq("id", id);

    if (error) {
        console.error("Gagal memperbarui status peminjaman:", error);
        return false;
    }

    return true;
}

async function addEquipment(name, category, icon, stock, description = "") {
    checkConnection();

    const { data, error } = await supabaseDB
        .from("equipment")
        .insert({
            name,
            category,
            icon,
            stock: Number(stock),
            description
        })
        .select()
        .single();

    if (error) {
        console.error("Gagal menambahkan peralatan:", error);
        return null;
    }

    return data;
}

async function editEquipment(id, updatedData) {
    checkConnection();

    const { error } = await supabaseDB
        .from("equipment")
        .update({
            name: updatedData.name,
            category: updatedData.category,
            icon: updatedData.icon,
            stock: Number(updatedData.stock),
            description: updatedData.description || ""
        })
        .eq("id", id);

    if (error) {
        console.error("Gagal mengubah peralatan:", error);
        return false;
    }

    return true;
}

async function deleteEquipment(id) {
    checkConnection();

    const { error } = await supabaseDB
        .from("equipment")
        .delete()
        .eq("id", id);

    if (error) {
        console.error("Gagal menghapus peralatan:", error);
        return false;
    }

    return true;
}

async function saveInspection(bookingId, condition, notes, date) {
    checkConnection();

    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
        return null;
    }

    const { data, error } = await supabaseDB
        .from("inspections")
        .upsert({
            booking_id: bookingId,
            admin_id: user.id,
            condition,
            notes,
            inspection_date: date
        }, {
            onConflict: "booking_id"
        })
        .select()
        .single();

    if (error) {
        console.error("Gagal menyimpan pemeriksaan:", error);
        return null;
    }

    const { error: returnError } = await supabaseDB
        .from("returns")
        .update({
            status: "Diterima"
        })
        .eq("booking_id", bookingId);

    if (returnError) {
        console.error("Gagal memperbarui pengajuan pengembalian:", returnError);
        return null;
    }

    const statusUpdated = await updateBookingStatus(
        bookingId,
        "Dikembalikan"
    );

    if (!statusUpdated) {
        return null;
    }

    return data;
}

async function getInspections() {
    checkConnection();

    const { data, error } = await supabaseDB
        .from("inspections")
        .select("*")
        .order("inspection_date", { ascending: false });

    if (error) {
        console.error("Gagal mengambil pemeriksaan:", error);
        return [];
    }

    return data || [];
}

async function getMyNotifications() {
    checkConnection();

    const user = await getCurrentUser();

    if (!user) {
        return [];
    }

    const { data, error } = await supabaseDB
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Gagal mengambil notifikasi:", error);
        return [];
    }

    return data || [];
}

async function createNotification(userId, title, message) {
    checkConnection();

    const { data, error } = await supabaseDB
        .from("notifications")
        .insert({
            user_id: userId,
            title,
            message
        })
        .select()
        .single();

    if (error) {
        console.error("Gagal membuat notifikasi:", error);
        return null;
    }

    return data;
}

async function markNotificationRead(id) {
    checkConnection();

    const { error } = await supabaseDB
        .from("notifications")
        .update({
            is_read: true
        })
        .eq("id", id);

    if (error) {
        console.error("Gagal memperbarui notifikasi:", error);
        return false;
    }

    return true;
}

function showMessage(message) {
    alert(message);
}

async function createAdminAccount() {
    return {
        success: false,
        message: "Akun admin harus dibuat melalui Supabase Auth dan role admin ditetapkan secara aman di database."
    };
}
