
// KONFIGURASI SUPABASE

const SUPABASE_URL = "https://wsnubphanebwsseojkua.supabase.co";
const SUPABASE_KEY = "sb_publishable_RxYZvaiVhU2B_6TTFEwYIw_O_ZnOjMU";

// Membuat koneksi Supabase
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("Koneksi Supabase berhasil dimuat!");

// Fungsi untuk menampilkan halaman
function tampilkanHalaman(halaman) {

    const konten = document.getElementById("konten");

    // Mengatur menu aktif
    const semuaMenu = document.querySelectorAll(".menu li");

    semuaMenu.forEach(menu => {
        menu.classList.remove("active");
    });

    // Menentukan menu yang sedang dipilih
    const menuDipilih = [...semuaMenu].find(menu =>
        menu.getAttribute("onclick")?.includes(`'${halaman}'`)
    );

    if (menuDipilih) {
        menuDipilih.classList.add("active");
    }

    // HALAMAN DASHBOARD
    if (halaman === "dashboard") {
        tampilkanDashboard();
    }

    // HALAMAN DATA PEGAWAI
    else if (halaman === "pegawai") {
        tampilkanDataPegawai();
    }

    // HALAMAN DEPARTEMEN
    else if (halaman === "departemen") {
        tampilkanDataDepartemen();
    }

    // HALAMAN JABATAN
    else if (halaman === "jabatan") {
        tampilkanDataJabatan();
    }

    // HALAMAN LAPORAN
    else if (halaman === "laporan") {
        tampilkanLaporanPegawai();
    }

}

 // FUNGSI MENGUJI KONEKSI DATABASE
async function tesKoneksiDatabase() {

    const { data, error } = await supabaseClient
        .from("pegawai")
        .select("*");

    if (error) {
        console.error("Koneksi database gagal:", error.message);
        return;
    }

    console.log("Koneksi database berhasil!");
    console.log("Data pegawai:", data);
    console.log("Jumlah pegawai:", data.length);
}

// Menjalankan pengujian koneksi
tesKoneksiDatabase();


async function tampilkanDataPegawai() {
    const konten = document.getElementById("konten");

    konten.innerHTML = `
        <h2>Data Pegawai</h2>
        <p>Memuat data pegawai...</p>
    `;

    const { data, error } = await supabaseClient
        .from("pegawai")
        .select(`
            *,
            departemen(nama_departemen),
            jabatan(nama_jabatan)
        `)
        .order("id_pegawai", { ascending: true });

    if (error) {
        konten.innerHTML = `
            <h2>Data Pegawai</h2>
            <p>Gagal mengambil data: ${error.message}</p>
        `;
        return;
    }

    let tabel = `
        <h2>Data Pegawai</h2>
        <p>Total pegawai: ${data.length}</p>

        <input
            type="text"
            id="cariPegawai"
            placeholder="Cari berdasarkan NIP atau nama pegawai..."
            onkeyup="cariDataPegawai()"
            style="width: 100%; padding: 10px; margin: 15px 0;"
        >

        <button onclick="formTambahPegawai()">
            + Tambah Pegawai
        </button>

        <table border="1" cellpadding="8" cellspacing="0"
            style="width:100%; border-collapse:collapse;">
            <thead>
                <tr>
                    <th>No</th>
                    <th>NIP</th>
                    <th>Nama Pegawai</th>
                    <th>Departemen</th>
                    <th>Jabatan</th>
                    <th>Jenis Kelamin</th>
                    <th>Email</th>
                    <th>No. Telepon</th>
                    <th>Status</th>
                    <th>Aksi</th>
                </tr>
            </thead>
            <tbody>
    `;

    data.forEach((pegawai, index) => {
        tabel += `
            <tr>
                <td>${index + 1}</td>
                <td>${pegawai.nip}</td>
                <td>${pegawai.nama_pegawai}</td>
                <td>${pegawai.departemen?.nama_departemen || "-"}</td>
                <td>${pegawai.jabatan?.nama_jabatan || "-"}</td>
                <td>${pegawai.jenis_kelamin || "-"}</td>
                <td>${pegawai.email || "-"}</td>
                <td>${pegawai.no_telepon || "-"}</td>
                <td>${pegawai.status_pegawai || "-"}</td>
                <td>
                    <button onclick="formEditPegawai(${pegawai.id_pegawai})">
                        Edit
                    </button>

                    <button onclick="hapusPegawai(${pegawai.id_pegawai})">
                        Hapus
                    </button>
                </td>
            </tr>
        `;
    });

    tabel += `
            </tbody>
        </table>
    `;

    konten.innerHTML = tabel;
}


async function formTambahPegawai() {
    const konten = document.getElementById("konten");

    konten.innerHTML = `
        <h2>Tambah Data Pegawai</h2>
        <p>Memuat data departemen dan jabatan...</p>
    `;

    const { data: departemen, error: errorDepartemen } =
        await supabaseClient
            .from("departemen")
            .select("*")
            .order("id_departemen", { ascending: true });

    const { data: jabatan, error: errorJabatan } =
        await supabaseClient
            .from("jabatan")
            .select("*")
            .order("id_jabatan", { ascending: true });

    if (errorDepartemen || errorJabatan) {
        konten.innerHTML = `
            <h2>Tambah Data Pegawai</h2>
            <p>Gagal mengambil data departemen atau jabatan.</p>
            <button onclick="tampilkanDataPegawai()">Kembali</button>
        `;
        return;
    }

    konten.innerHTML = `
        <h2>Tambah Data Pegawai</h2>

        <form id="formPegawai" onsubmit="simpanPegawai(event)">
            <label>NIP</label>
            <input type="text" id="nip" required>

            <label>Nama Pegawai</label>
            <input type="text" id="nama_pegawai" required>

            <label>Departemen</label>
            <select id="id_departemen" required>
                <option value="">Pilih Departemen</option>
                ${departemen.map(d => `
                    <option value="${d.id_departemen}">
                        ${d.nama_departemen}
                    </option>
                `).join("")}
            </select>

            <label>Jabatan</label>
            <select id="id_jabatan" required>
                <option value="">Pilih Jabatan</option>
                ${jabatan.map(j => `
                    <option value="${j.id_jabatan}">
                        ${j.nama_jabatan}
                    </option>
                `).join("")}
            </select>

            <label>Jenis Kelamin</label>
            <select id="jenis_kelamin">
                <option value="">Pilih Jenis Kelamin</option>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
            </select>

            <label>Tempat Lahir</label>
            <input type="text" id="tempat_lahir">

            <label>Tanggal Lahir</label>
            <input type="date" id="tanggal_lahir">

            <label>Alamat</label>
            <textarea id="alamat"></textarea>

            <label>No. Telepon</label>
            <input type="text" id="no_telepon">

            <label>Email</label>
            <input type="email" id="email">

            <label>Tanggal Masuk</label>
            <input type="date" id="tanggal_masuk">

            <label>Status Pegawai</label>
            <select id="status_pegawai">
                <option value="Aktif">Aktif</option>
                <option value="Tidak Aktif">Tidak Aktif</option>
            </select>

            <br><br>

            <button type="submit">Simpan Pegawai</button>
            <button type="button" onclick="tampilkanDataPegawai()">
                Kembali
            </button>
        </form>
    `;
}



async function simpanPegawai(event) {
    event.preventDefault();

    const pegawaiBaru = {
        nip: document.getElementById("nip").value,
        nama_pegawai: document.getElementById("nama_pegawai").value,

        id_departemen: document.getElementById("id_departemen").value,
        id_jabatan: document.getElementById("id_jabatan").value,

        jenis_kelamin: document.getElementById("jenis_kelamin").value,
        tempat_lahir: document.getElementById("tempat_lahir").value,
        tanggal_lahir: document.getElementById("tanggal_lahir").value || null,
        alamat: document.getElementById("alamat").value,
        no_telepon: document.getElementById("no_telepon").value,
        email: document.getElementById("email").value,
        tanggal_masuk: document.getElementById("tanggal_masuk").value || null,
        status_pegawai: document.getElementById("status_pegawai").value
    };

    const { error } = await supabaseClient
        .from("pegawai")
        .insert([pegawaiBaru]);

    if (error) {
        alert("Gagal menyimpan data pegawai: " + error.message);
        return;
    }

    alert("Data pegawai berhasil ditambahkan!");

    tampilkanDataPegawai();
}


async function hapusPegawai(id) {
    const konfirmasi = confirm(
        "Apakah kamu yakin ingin menghapus data pegawai ini?"
    );

    if (!konfirmasi) {
        return;
    }

    const { error } = await supabaseClient
        .from("pegawai")
        .delete()
        .eq("id_pegawai", id);

    if (error) {
        alert("Gagal menghapus data: " + error.message);
        return;
    }

    alert("Data pegawai berhasil dihapus!");

    tampilkanDataPegawai();
}


async function formEditPegawai(id) {
    const { data, error } = await supabaseClient
        .from("pegawai")
        .select("*")
        .eq("id_pegawai", id)
        .single();

    if (error) {
        alert("Gagal mengambil data pegawai: " + error.message);
        return;
    }

    const { data: departemen, error: errorDepartemen } =
        await supabaseClient
            .from("departemen")
            .select("*")
            .order("id_departemen", { ascending: true });

    const { data: jabatan, error: errorJabatan } =
        await supabaseClient
            .from("jabatan")
            .select("*")
            .order("id_jabatan", { ascending: true });

    if (errorDepartemen || errorJabatan) {
        alert("Gagal mengambil data departemen atau jabatan.");
        return;
    }

    const konten = document.getElementById("konten");

    konten.innerHTML = `
        <h2>Edit Data Pegawai</h2>

        <form id="formEditPegawai"
            onsubmit="updatePegawai(event, ${data.id_pegawai})">

            <label>NIP</label>
            <input type="text" id="nip" value="${data.nip || ""}" required>

            <label>Nama Pegawai</label>
            <input type="text" id="nama_pegawai"
                value="${data.nama_pegawai || ""}" required>

            <label>Departemen</label>
            <select id="id_departemen" required>
                <option value="">Pilih Departemen</option>
                ${departemen.map(d => `
                    <option value="${d.id_departemen}"
                        ${String(data.id_departemen) === String(d.id_departemen) ? "selected" : ""}>
                        ${d.nama_departemen}
                    </option>
                `).join("")}
            </select>

            <label>Jabatan</label>
            <select id="id_jabatan" required>
                <option value="">Pilih Jabatan</option>
                ${jabatan.map(j => `
                    <option value="${j.id_jabatan}"
                        ${String(data.id_jabatan) === String(j.id_jabatan) ? "selected" : ""}>
                        ${j.nama_jabatan}
                    </option>
                `).join("")}
            </select>

            <label>Jenis Kelamin</label>
            <select id="jenis_kelamin">
                <option value="Laki-laki" ${data.jenis_kelamin === "Laki-laki" ? "selected" : ""}>Laki-laki</option>
                <option value="Perempuan" ${data.jenis_kelamin === "Perempuan" ? "selected" : ""}>Perempuan</option>
            </select>

            <label>Tempat Lahir</label>
            <input type="text" id="tempat_lahir"
                value="${data.tempat_lahir || ""}">

            <label>Tanggal Lahir</label>
            <input type="date" id="tanggal_lahir"
                value="${data.tanggal_lahir || ""}">

            <label>Alamat</label>
            <textarea id="alamat">${data.alamat || ""}</textarea>

            <label>No. Telepon</label>
            <input type="text" id="no_telepon"
                value="${data.no_telepon || ""}">

            <label>Email</label>
            <input type="email" id="email"
                value="${data.email || ""}">

            <label>Tanggal Masuk</label>
            <input type="date" id="tanggal_masuk"
                value="${data.tanggal_masuk || ""}">

            <label>Status Pegawai</label>
            <select id="status_pegawai">
                <option value="Aktif" ${data.status_pegawai === "Aktif" ? "selected" : ""}>Aktif</option>
                <option value="Tidak Aktif" ${data.status_pegawai === "Tidak Aktif" ? "selected" : ""}>Tidak Aktif</option>
            </select>

            <br><br>

            <button type="submit">Simpan Perubahan</button>

            <button type="button"
                onclick="tampilkanDataPegawai()">
                Kembali
            </button>
        </form>
    `;
}


async function updatePegawai(event, id) {
    event.preventDefault();

    const dataPegawai = {
        nip: document.getElementById("nip").value,
        nama_pegawai: document.getElementById("nama_pegawai").value,
        jenis_kelamin: document.getElementById("jenis_kelamin").value,
        tempat_lahir: document.getElementById("tempat_lahir").value,
        tanggal_lahir: document.getElementById("tanggal_lahir").value || null,
        alamat: document.getElementById("alamat").value,
        no_telepon: document.getElementById("no_telepon").value,
        email: document.getElementById("email").value,
        tanggal_masuk: document.getElementById("tanggal_masuk").value || null,
        status_pegawai: document.getElementById("status_pegawai").value
    };

    const { error } = await supabaseClient
        .from("pegawai")
        .update(dataPegawai)
        .eq("id_pegawai", id);

    if (error) {
        alert("Gagal memperbarui data: " + error.message);
        return;
    }

    alert("Data pegawai berhasil diperbarui!");

    tampilkanDataPegawai();
}

function cariDataPegawai() {
    const input = document.getElementById("cariPegawai");
    const kataKunci = input.value.toLowerCase();

    const tabel = document.querySelector("#konten table");
    const baris = tabel.querySelectorAll("tbody tr");

    baris.forEach(function(row) {
        const nip = row.cells[1].textContent.toLowerCase();
        const nama = row.cells[2].textContent.toLowerCase();

        if (nip.includes(kataKunci) || nama.includes(kataKunci)) {
            row.style.display = "";
        } else {
            row.style.display = "none";
        }
    });
}

async function tampilkanDashboard() {
    const konten = document.getElementById("konten");

    konten.innerHTML = `
        <h2>Dashboard</h2>
        <p>Memuat ringkasan data pegawai...</p>
    `;

    const { data, error } = await supabaseClient
        .from("pegawai")
        .select("status_pegawai");

    if (error) {
        konten.innerHTML = `
            <h2>Dashboard</h2>
            <p>Gagal mengambil data: ${error.message}</p>
        `;
        return;
    }

    const totalPegawai = data.length;

    const { data: dataDepartemen, error: errorDepartemen } =
        await supabaseClient
            .from("departemen")
            .select("id_departemen");

    if (errorDepartemen) {
        console.error("Gagal mengambil departemen:", errorDepartemen.message);
        return;
    }

    const { data: dataJabatan, error: errorJabatan } =
        await supabaseClient
            .from("jabatan")
            .select("id_jabatan");

    if (errorJabatan) {
        console.error("Gagal mengambil jabatan:", errorJabatan.message);
        return;
    }

    const totalDepartemen = dataDepartemen.length;
    const totalJabatan = dataJabatan.length;

    const pegawaiAktif = data.filter(
        pegawai => pegawai.status_pegawai === "Aktif"
    ).length;

    const pegawaiTidakAktif = data.filter(
        pegawai => pegawai.status_pegawai === "Tidak Aktif"
    ).length;

    
    konten.innerHTML = `
        <h2>Dashboard</h2>
        <p>Selamat datang di Aplikasi Sistem Informasi Kepegawaian.</p>

        <div class="dashboard-cards">

            <div class="dashboard-card">
                <div class="card-icon">👥</div>
                <h3>Total Pegawai</h3>
                <h1>${totalPegawai}</h1>
            </div>

            <div class="dashboard-card">
                <div class="card-icon">🏢</div>
                <h3>Total Departemen</h3>
                <h1>${totalDepartemen}</h1>
            </div>

            <div class="dashboard-card">
                <div class="card-icon">💼</div>
                <h3>Total Jabatan</h3>
                <h1>${totalJabatan}</h1>
            </div>

            <div class="dashboard-card">
                <div class="card-icon">✅</div>
                <h3>Pegawai Aktif</h3>
                <h1>${pegawaiAktif}</h1>
            </div>

            <div class="dashboard-card">
                <div class="card-icon">⏸️</div>
                <h3>Pegawai Tidak Aktif</h3>
                <h1>${pegawaiTidakAktif}</h1>
            </div>

        </div>
    `;

}

async function tampilkanDataDepartemen() {
    const konten = document.getElementById("konten");

    konten.innerHTML = `
        <h2>Data Departemen</h2>
        <p>Memuat data departemen...</p>
    `;

    const { data, error } = await supabaseClient
        .from("departemen")
        .select("*")
        .order("id_departemen", { ascending: true });

    if (error) {
        konten.innerHTML = `
            <h2>Data Departemen</h2>
            <p>Gagal mengambil data: ${error.message}</p>
        `;
        return;
    }

    let tabel = `
        <h2>Data Departemen</h2>
        <p>Total Departemen: ${data.length}</p>

        <button onclick="formTambahDepartemen()">
            + Tambah Departemen
        </button>

        <table border="1" cellpadding="8" cellspacing="0"
            style="width:100%; border-collapse:collapse;">

            <thead>
                <tr>
                    <th>No</th>
                    <th>Nama Departemen</th>
                    <th>Deskripsi</th>
                    <th>Aksi</th>
                </tr>
            </thead>

            <tbody>
    `;

    data.forEach((departemen, index) => {
        tabel += `
            <tr>
                <td>${index + 1}</td>
                <td>${departemen.nama_departemen}</td>
                <td>${departemen.deskripsi || "-"}</td>
                <td>
                    <button onclick="formEditDepartemen(${departemen.id_departemen})">
                        Edit
                    </button>

                    <button onclick="hapusDepartemen(${departemen.id_departemen})">
                        Hapus
                    </button>
                </td>
            </tr>
        `;
    });

    tabel += `
            </tbody>
        </table>
    `;

    konten.innerHTML = tabel;
}


function formTambahDepartemen() {
    const konten = document.getElementById("konten");

    konten.innerHTML = `
        <h2>Tambah Departemen</h2>

        <form id="formDepartemen"
            onsubmit="simpanDepartemen(event)">

            <label>Nama Departemen</label>
            <input
                type="text"
                id="nama_departemen"
                placeholder="Masukkan nama departemen"
                required
            >

            <label>Deskripsi Departemen</label>
            <textarea
                id="deskripsi"
                placeholder="Masukkan deskripsi departemen"
            ></textarea>

            <br><br>

            <button type="submit">
                Simpan Departemen
            </button>

            <button type="button"
                onclick="tampilkanDataDepartemen()">
                Kembali
            </button>

        </form>
    `;
}


async function simpanDepartemen(event) {
    event.preventDefault();

    const departemenBaru = {
        nama_departemen: document.getElementById("nama_departemen").value,
        deskripsi: document.getElementById("deskripsi").value
    };

    const { error } = await supabaseClient
        .from("departemen")
        .insert([departemenBaru]);

    if (error) {
        alert("Gagal menyimpan departemen: " + error.message);
        return;
    }

    alert("Departemen berhasil ditambahkan!");

    tampilkanDataDepartemen();
}

async function formEditDepartemen(id) {
    const konten = document.getElementById("konten");

    const { data, error } = await supabaseClient
        .from("departemen")
        .select("*")
        .eq("id_departemen", id)
        .single();

    if (error) {
        alert("Gagal mengambil data departemen: " + error.message);
        return;
    }

    konten.innerHTML = `
        <h2>Edit Departemen</h2>

        <form onsubmit="updateDepartemen(event, ${id})">

            <label>Nama Departemen</label>
            <input
                type="text"
                id="nama_departemen"
                value="${data.nama_departemen}"
                required
            >

            <label>Deskripsi Departemen</label>
            <textarea id="deskripsi">${data.deskripsi || ""}</textarea>

            <br><br>

            <button type="submit">Simpan Perubahan</button>

            <button type="button"
                onclick="tampilkanDataDepartemen()">
                Kembali
            </button>

        </form>
    `;
}

async function updateDepartemen(event, id) {
    event.preventDefault();

    const departemenUpdate = {
        nama_departemen: document.getElementById("nama_departemen").value,
        deskripsi: document.getElementById("deskripsi").value
    };

    const { error } = await supabaseClient
        .from("departemen")
        .update(departemenUpdate)
        .eq("id_departemen", id);

    if (error) {
        alert("Gagal memperbarui departemen: " + error.message);
        return;
    }

    alert("Departemen berhasil diperbarui!");

    tampilkanDataDepartemen();
}

async function hapusDepartemen(id) {
    const konfirmasi = confirm(
        "Apakah kamu yakin ingin menghapus departemen ini?"
    );

    if (!konfirmasi) {
        return;
    }

    const { error } = await supabaseClient
        .from("departemen")
        .delete()
        .eq("id_departemen", id);

    if (error) {
        alert("Gagal menghapus departemen: " + error.message);
        return;
    }

    alert("Departemen berhasil dihapus!");

    tampilkanDataDepartemen();
}

async function tampilkanDataJabatan() {
    const konten = document.getElementById("konten");

    konten.innerHTML = `
        <h2>Data Jabatan</h2>
        <p>Memuat data jabatan...</p>
    `;

    const { data, error } = await supabaseClient
        .from("jabatan")
        .select("*")
        .order("id_jabatan", { ascending: true });

    if (error) {
        konten.innerHTML = `
            <h2>Data Jabatan</h2>
            <p>Gagal mengambil data: ${error.message}</p>
        `;
        return;
    }

    let tabel = `
        <h2>Data Jabatan</h2>
        <p>Total Jabatan: ${data.length}</p>

        <button onclick="formTambahJabatan()">
            + Tambah Jabatan
        </button>

        <table border="1" cellpadding="8" cellspacing="0"
            style="width:100%; border-collapse:collapse;">

            <thead>
                <tr>
                    <th>No</th>
                    <th>Nama Jabatan</th>
                    <th>Gaji Pokok</th>
                    <th>Aksi</th>
                </tr>
            </thead>

            <tbody>
    `;

    data.forEach((jabatan, index) => {
        tabel += `
            <tr>
                <td>${index + 1}</td>
                <td>${jabatan.nama_jabatan}</td>
                <td>Rp ${Number(jabatan.gaji_pokok).toLocaleString("id-ID")}</td>    
            <td>
                <button onclick="formEditJabatan(${jabatan.id_jabatan})">
                    Edit
                </button>

                <button onclick="hapusJabatan(${jabatan.id_jabatan})">
                    Hapus
                </button>
            </td>
            </tr>
        `;
    });

    tabel += `
            </tbody>
        </table>
    `;

    konten.innerHTML = tabel;
}

function formTambahJabatan() {
    const konten = document.getElementById("konten");

    konten.innerHTML = `
        <h2>Tambah Jabatan</h2>

        <form onsubmit="simpanJabatan(event)">

            <label>Nama Jabatan</label>
            <input
                type="text"
                id="nama_jabatan"
                placeholder="Masukkan nama jabatan"
                required
            >

            <label>Gaji Pokok</label>
            <input
                type="number"
                id="gaji_pokok"
                placeholder="Masukkan gaji pokok"
                min="0"
                required
            >

            <br><br>

            <button type="submit">
                Simpan Jabatan
            </button>

            <button type="button"
                onclick="tampilkanDataJabatan()">
                Kembali
            </button>

        </form>
    `;
}

async function simpanJabatan(event) {
    event.preventDefault();

    const jabatanBaru = {
        nama_jabatan: document.getElementById("nama_jabatan").value,
        gaji_pokok: Number(document.getElementById("gaji_pokok").value)
    };

    const { error } = await supabaseClient
        .from("jabatan")
        .insert([jabatanBaru]);

    if (error) {
        alert("Gagal menyimpan jabatan: " + error.message);
        return;
    }

    alert("Jabatan berhasil ditambahkan!");

    tampilkanDataJabatan();
}

async function formEditJabatan(id) {
    const konten = document.getElementById("konten");

    const { data, error } = await supabaseClient
        .from("jabatan")
        .select("*")
        .eq("id_jabatan", id)
        .single();

    if (error) {
        alert("Gagal mengambil data jabatan: " + error.message);
        return;
    }

    konten.innerHTML = `
        <h2>Edit Jabatan</h2>

        <form onsubmit="updateJabatan(event, ${id})">

            <label>Nama Jabatan</label>
            <input
                type="text"
                id="nama_jabatan"
                value="${data.nama_jabatan}"
                required
            >

            <label>Gaji Pokok</label>
            <input
                type="number"
                id="gaji_pokok"
                value="${data.gaji_pokok}"
                min="0"
                required
            >

            <br><br>

            <button type="submit">
                Simpan Perubahan
            </button>

            <button type="button"
                onclick="tampilkanDataJabatan()">
                Kembali
            </button>

        </form>
    `;
}

async function updateJabatan(event, id) {
    event.preventDefault();

    const jabatanUpdate = {
        nama_jabatan: document.getElementById("nama_jabatan").value,
        gaji_pokok: Number(document.getElementById("gaji_pokok").value)
    };

    const { error } = await supabaseClient
        .from("jabatan")
        .update(jabatanUpdate)
        .eq("id_jabatan", id);

    if (error) {
        alert("Gagal memperbarui jabatan: " + error.message);
        return;
    }

    alert("Jabatan berhasil diperbarui!");

    tampilkanDataJabatan();
}

async function hapusJabatan(id) {
    const konfirmasi = confirm(
        "Apakah kamu yakin ingin menghapus jabatan ini?"
    );

    if (!konfirmasi) {
        return;
    }

    const { error } = await supabaseClient
        .from("jabatan")
        .delete()
        .eq("id_jabatan", id);

    if (error) {
        alert("Gagal menghapus jabatan: " + error.message);
        return;
    }

    alert("Jabatan berhasil dihapus!");

    tampilkanDataJabatan();
}

async function tampilkanLaporanPegawai() {
    const konten = document.getElementById("konten");

    konten.innerHTML = `
        <h2>Laporan Pegawai</h2>
        <p>Memuat laporan pegawai...</p>
    `;

    const { data, error } = await supabaseClient
        .from("pegawai")
        .select("*")
        .order("id_pegawai", { ascending: true });

    if (error) {
        konten.innerHTML = `
            <h2>Laporan Pegawai</h2>
            <p>Gagal mengambil laporan: ${error.message}</p>
        `;
        return;
    }

    let laporan = `
        <h2>Laporan Data Pegawai</h2>
        <p>Total Pegawai: ${data.length}</p>

        <button onclick="window.print()">
            Cetak Laporan
        </button>

        <table border="1" cellpadding="8" cellspacing="0"
            style="width:100%; border-collapse:collapse;">

            <thead>
                <tr>
                    <th>No</th>
                    <th>NIP</th>
                    <th>Nama Pegawai</th>
                    <th>Jenis Kelamin</th>
                    <th>Email</th>
                    <th>No. Telepon</th>
                    <th>Status</th>
                </tr>
            </thead>

            <tbody>
    `;

    data.forEach((pegawai, index) => {
        laporan += `
            <tr>
                <td>${index + 1}</td>
                <td>${pegawai.nip}</td>
                <td>${pegawai.nama_pegawai}</td>
                <td>${pegawai.jenis_kelamin || "-"}</td>
                <td>${pegawai.email || "-"}</td>
                <td>${pegawai.no_telepon || "-"}</td>
                <td>${pegawai.status_pegawai || "-"}</td>
            </tr>
        `;
    });

    laporan += `
            </tbody>
        </table>
    `;

    konten.innerHTML = laporan;
}

// PROSES LOGIN ADMIN
document.getElementById("form-login").addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email-login").value;
    const password = document.getElementById("password-login").value;
    const pesan = document.getElementById("pesan-login");

    pesan.textContent = "Sedang memproses login...";

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        pesan.textContent = "Login gagal: " + error.message;
        return;
    }

    document.getElementById("login-page").style.display = "none";
    document.querySelector(".container").style.display = "flex";

    pesan.textContent = "";

    tampilkanDashboard();
});

// MEMERIKSA STATUS LOGIN
async function periksaLogin() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Gagal memeriksa login:", error.message);
        return;
    }

    if (data.session) {
        document.getElementById("login-page").style.display = "none";
        document.querySelector(".container").style.display = "flex";
        tampilkanDashboard();
    } else {
        document.getElementById("login-page").style.display = "flex";
        document.querySelector(".container").style.display = "none";
    }
}

periksaLogin();

async function logoutAdmin() {
    const konfirmasi = confirm("Apakah kamu yakin ingin keluar?");

    if (!konfirmasi) {
        return;
    }

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Gagal logout: " + error.message);
        return;
    }

    document.getElementById("login-page").style.display = "flex";
    document.querySelector(".container").style.display = "none";

    document.getElementById("form-login").reset();

    alert("Berhasil logout!");
}
