// Memuat komponen HTML
async function loadComponent(id, file) {
    try {
        const response = await fetch(file);

        if (!response.ok) {
            throw new Error(`Gagal memuat ${file}: ${response.status}`);
        }

        let html = await response.text();

        // Menyesuaikan path aset komponen
        html = html.replace(
            /(src|href)="assets\//g,
            '$1="../assets/'
        );

        document.getElementById(id).innerHTML = html;

    } catch (error) {
        console.error(error);
    }
}

// Efek header ketika halaman di-scroll
function initHeaderScroll() {
    const header = document.querySelector('.main-header');

    if (!header) return;

    const updateHeader = () => {
        header.classList.toggle('scrolled', window.scrollY > 50);
    };

    window.addEventListener('scroll', updateHeader);
    updateHeader();
}

function initMobileNavigation() {
    const toggle = document.querySelector('.nav-toggle');
    const navigation = document.querySelector('.main-nav');

    if (!toggle || !navigation) return;

    const closeMenu = () => {
        navigation.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Buka menu navigasi');
        toggle.querySelector('i').className = 'bi bi-list';
    };

    toggle.addEventListener('click', () => {
        const isOpen = navigation.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
        toggle.querySelector('i').className = isOpen ? 'bi bi-x-lg' : 'bi bi-list';
    });

    navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) closeMenu();
    });
}

const itemsPerPage = 24;
let currentPage = 1;
let products;
let filteredProducts;

const productGrid = document.getElementById('product-grid');
const pagination = document.getElementById('product-pagination');
const emptyMessage = document.getElementById('product-empty');

// Format harga Rupiah
function formatRupiah(price) {
    return 'Rp. ' + price.toLocaleString('id-ID');
}

// Membuat kartu produk
function renderProducts() {
    productGrid.innerHTML = '';

    const start = (currentPage - 1) * itemsPerPage;
    const currentProducts = filteredProducts.slice(
        start,
        start + itemsPerPage
    );

    currentProducts.forEach((product) => {
        const card = document.createElement('article');
        card.className = 'product-card';

        const imageContent = product.image
            ? `<img src="${product.image}" alt="${product.name}">`
            : `<div class="product-image-placeholder">
                            <i class="bi ${product.icon}"></i>
                       </div>`;

        card.innerHTML = `
                    <div class="product-image">
                        ${imageContent}
                    </div>

                    <div class="product-information">
                        <div class="product-name-row">
                            <h3>${product.name}</h3>
                            <i class="bi ${product.icon} product-category-icon"></i>
                        </div>

                        <p class="product-price">${formatRupiah(product.price)}</p>

                        <a class="product-detail-button"
                            href="detail.html?id=${product.id}">
                            Lihat Detail
                        </a>
                    </div>
                `;

        productGrid.appendChild(card);
    });

    const hasResults = filteredProducts.length > 0;
    emptyMessage.innerHTML = hasResults
        ? ''
        : `<div class="alert alert-warning alert-dismissible fade show" role="alert">
                Produk yang kamu cari tidak ditemukan.
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup"></button>
           </div>`;
    emptyMessage.hidden = hasResults;
    productGrid.hidden = !hasResults;

    renderPagination();
}

// Membuat pagination
function renderPagination() {
    pagination.innerHTML = '';

    const totalPages = Math.ceil(
        filteredProducts.length / itemsPerPage
    );

    if (totalPages <= 1) return;

    function addPageButton(page) {
        const button = document.createElement('button');
        button.className = 'pagination-number';
        button.textContent = page;
        button.type = 'button';
        button.setAttribute('aria-label', `Halaman ${page}`);

        if (page === currentPage) {
            button.classList.add('active');
            button.setAttribute('aria-current', 'page');
        }

        button.addEventListener('click', () => {
            changePage(page);
        });

        pagination.appendChild(button);
    }

    function addEllipsis() {
        const ellipsis = document.createElement('span');
        ellipsis.className = 'pagination-ellipsis';
        ellipsis.setAttribute('aria-hidden', 'true');
        ellipsis.textContent = '…';
        pagination.appendChild(ellipsis);
    }

    const previous = document.createElement('button');
    previous.className = 'pagination-arrow';
    previous.textContent = '< Sebelumnya';
    previous.type = 'button';
    previous.disabled = currentPage === 1;
    previous.addEventListener('click', () => {
        changePage(currentPage - 1);
    });
    pagination.appendChild(previous);

    if (totalPages <= 5) {
        for (let page = 1; page <= totalPages; page++) {
            addPageButton(page);
        }
    } else if (currentPage <= 3) {
        [1, 2, 3].forEach(addPageButton);
        addEllipsis();
        addPageButton(totalPages);
    } else if (currentPage >= totalPages - 2) {
        addPageButton(1);
        addEllipsis();
        for (let page = totalPages - 2; page <= totalPages; page++) {
            addPageButton(page);
        }
    } else {
        addPageButton(1);
        addEllipsis();
        [currentPage - 1, currentPage, currentPage + 1]
            .forEach(addPageButton);
        addEllipsis();
        addPageButton(totalPages);
    }

    const next = document.createElement('button');
    next.className = 'pagination-arrow';
    next.textContent = 'Selanjutnya >';
    next.type = 'button';
    next.disabled = currentPage === totalPages;
    next.addEventListener('click', () => {
        changePage(currentPage + 1);
    });

    pagination.appendChild(next);
}

function changePage(page) {
    const totalPages = Math.ceil(
        filteredProducts.length / itemsPerPage
    );

    if (page < 1 || page > totalPages || page === currentPage) return;

    currentPage = page;
    renderProducts();

    document.querySelector('.product-content').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Pencarian dan filter kategori
function initProductFilter() {
    const searchInput = document.getElementById('product-search');
    const categorySelect = document.getElementById('product-category');

    function filterProducts() {
        const keyword = searchInput.value.trim().toLocaleLowerCase('id');
        const category = categorySelect.value;

        filteredProducts = products.filter((product) => {
            const matchesName = product.name
                .toLocaleLowerCase('id')
                .includes(keyword);

            const matchesCategory = !category ||
                product.category === category;

            return matchesName && matchesCategory;
        });

        currentPage = 1;
        renderProducts();
    }

    searchInput.addEventListener('input', filterProducts);
    categorySelect.addEventListener('change', filterProducts);
}

// Memuat halaman
async function loadLandingPage() {
    await loadComponent('header', '../components/header.html');
    initHeaderScroll();
    initMobileNavigation();

    const currentLink = document.querySelector(
        '.main-nav a[href="/pages/produk.html"], .main-nav a[href="produk.html"]'
    );

    if (currentLink) {
        currentLink.setAttribute('aria-current', 'page');
    }

    await loadComponent('footer', '../components/footer.html');
    await loadComponent('whatsapp', '../components/whatsapp.html');
}

window.VerkoopProducts = [
    { id: 1, name: "Pop Mie", price: 7000, category: "Makanan Berat", icon: "bi-egg-fried", image: "../assets/images/produk/Popmie.jpg", partner: "", description: "Mie instan dalam cup yang praktis disajikan dengan air panas." },
    { id: 2, name: "Tahu Kocek", price: 4500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Tahukocek.jpg", partner: "Jingga-Food", description: "Camilan tahu dengan cita rasa gurih dan pedas." },
    { id: 3, name: "Mineral Botol Vit", price: 3000, category: "Minuman", icon: "bi-cup-straw", image: "../assets/images/produk/Mineralvit.jpg", partner: "", description: "Air mineral dalam botol yang praktis dibawa dan diminum kapan saja." },
    { id: 4, name: "Bollpoint", price: 3000, category: "Alat Tulis", icon: "bi-pencil", image: "../assets/images/produk/Bolpoint.jpg", partner: "", description: "Balpoint hitam dengan ukuran 0,5 sesuai untuk menulis." },
    { id: 5, name: "Nasi Ayam Katsu", price: 10000, category: "Makanan Berat", icon: "bi-egg-fried", image: "../assets/images/produk/Ayam.jpg", partner: "Ibu Sri Utami", description: "Nasi hangat dengan ayam katsu berbalut tepung renyah, disajikan dengan saus yang menggugah selera." },
    { id: 6, name: "Chitato Lite", price: 2500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Citatolite.jpg", partner: "", description: "Keripik kentang tipis dan renyah dengan cita rasa gurih." },
    { id: 7, name: "Nesscafe", price: 7000, category: "Minuman", icon: "bi-cup-straw", image: "../assets/images/produk/Nescafe.jpg", partner: "", description: "Minuman kopi kaleng siap minum dengan aroma dan cita rasa kopi yang khas." },
    { id: 8, name: "Kertas HVS", price: 500, category: "Alat Tulis", icon: "bi-pencil", image: "../assets/images/produk/HVS.jpg", partner: "", description: "Kertas HVS untuk kebutuhan menulis." },
    { id: 9, name: "Nasi Ayam Suwir", price: 6500, category: "Makanan Berat", icon: "bi-egg-fried", image: "../assets/images/produk/Ayamsuwir.jpg", partner: "Ibu Faiqori", description: "Nasi hangat dengan ayam suwir berbumbu yang gurih dan kaya rasa, cocok untuk menu makan praktis." },
    { id: 10, name: "Risol Sayur", price: 3000, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Risolsayur.jpg", partner: "Ibu Surya", description: "Risol dengan isian sayuran yang gurih." },
    { id: 11, name: "Jamu", price: 6000, category: "Minuman", icon: "bi-cup-straw", image: "../assets/images/produk/Jamu.jpg", partner: "Bapak Yudi", description: "Minuman tradisional berbahan rempah yang memiliki cita rasa khas serta cocok dinikmati untuk menjaga kebugaran tubuh." },
    { id: 12, name: "Map Kertas", price: 1000, category: "Alat Tulis", icon: "bi-pencil", image: "../assets/images/produk/Map.jpg", partner: "", description: "Map kertas untuk merapikan dokumen penting." },
    { id: 13, name: "Nasi Ayam Karage", price: 10000, category: "Makanan Berat", icon: "bi-egg-fried", image: "../assets/images/produk/Karage.jpg", partner: "Kak Memey", description: "Nasi dengan potongan ayam karage yang renyah di luar dan juicy di dalam, cocok untuk menemani waktu makan." },
    { id: 14, name: "Gery Salut", price: 1500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Gerysalut.jpg", partner: "", description: "Biskuit atau wafer Gery dengan aneka varian ras yang khas dan manis." },
    { id: 15, name: "Susu UHT Ultramilk", price: 6000, category: "Minuman", icon: "bi-cup-straw", image: "../assets/images/produk/Ultramilk.jpg", partner: "", description: "Susu UHT Ultra Milk (250 ml) Tersedia Varian : Full cream, Coklat, Stroberi, Caramel, dan Taro." },
    { id: 16, name: "Penghapus", price: 1500, category: "Alat Tulis", icon: "bi-pencil", image: "../assets/images/produk/Penghapus.jpg", partner: "", description: "Penghapus karet untuk menghapus tulisan pensil." },
    { id: 17, name: "Nasi Ayam Telur", price: 7000, category: "Makanan Berat", icon: "bi-egg-fried", image: "../assets/images/produk/Nasitelur.jpg", partner: "Ibu Endang Sisyati", description: "Nasi dengan kombinasi ayam dan telur yang lezat, menjadi pilihan menu sederhana, mengenyangkan, dan nikmat." },
    { id: 18, name: "Tahu Aci", price: 4000, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Tahuaci.jpg", partner: "Aynun", description: "Tahu dengan isian adonan aci yang gurih dan kenyal, digoreng hingga renyah di luar, cocok dinikmati sebagai camilan hangat." },
    { id: 19, name: "Mineral Cup Indosari", price: 500, category: "Minuman", icon: "bi-cup-straw", image: "../assets/images/produk/Mineralindosari.jpg", partner: "", description: "Air minum dalam kemasan gelas yang praktis untuk kebutuhan minum sehari-hari." },
    { id: 20, name: "Kertas Folio", price: 8000, category: "Alat Tulis", icon: "bi-pencil", image: "../assets/images/produk/Folio.jpg", partner: "", description: "Kertas Folio untuk kebutuhan menulis." },
    { id: 21, name: "Gabin", price: 3000, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Gabin.jpg", partner: "", description: "Gabin dengan isian yang gurih." },
    { id: 22, name: "Pentol aci", price: 4000, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Pentolaci.jpg", partner: "", description: "Pentol aci ini memiliki ciri khas tekstur yang kenyal, rasa gurih yang ringan." },
    { id: 23, name: "Roti bakar", price: 4000, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Rotibakar.jpg", partner: "", description: "Roti bakar dengan beroles mentega dengan cita rasa gurih dan manis yang nikmat." },
    { id: 24, name: "Sosis krispi", price: 3000, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Sosiskrispi.jpg", partner: "", description: "Sosis krispi yang renyah dan gurih." },
    { id: 25, name: "Terangbulan", price: 2500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Terangbulan.jpg", partner: "", description: "Terang bulan lembut dengan cita rasa manis dan beragam isian lezat untuk camilan." },
    { id: 26, name: "Aoka", price: 3000, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Aoka.jpg", partner: "", description: "Roti lembut dengan rasa manis, cocok untuk sarapan ringan atau cemilan." },
    { id: 27, name: "Jetz", price: 2500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Jetz.jpg", partner: "", description: "Camilan stik atau biskuit renyah dengan rasa gurih, praktis untuk dibawa." },
    { id: 28, name: "Gopotato", price: 500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Gopotato.jpg", partner: "", description: "Cemilan berbahan kentang dengan tekstur renyah dan rasa gurih." },
    { id: 29, name: "Siip", price: 500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Siip.jpg",  partner: "", description:" Camilan dengan pilihan rasa yang cocok untuk ngemil." },
    { id: 30, name: "Slaiolei", price: 2500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Slaiolei.jpg", partner: "", description: "Biskuit sandwich dengan isian selai buah yang manis ." },
    { id: 31, name: "Arden", price: 2500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Arden.jpg", partner: "", description: "Biskuit renyah dengan rasa cokelat yang manis, cocok dinikmati sebagai camilan ringan.." },
    { id: 32, name: "Bengbeng", price: 3000, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Bengbeng.jpg", partner: "", description: "Camilan cokelat dengan lapisan wafer dan karamel yang manis dan renyah." },
    { id: 33, name: "Mie Boyki", price: 1500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Boyki.jpg", partner: "", description: "Mie kering camilan dengan rasa gurih yang bisa dinikmati langsung.." },
    { id: 34, name: "Chacha", price: 1000, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Chaca.jpg", partner: "", description: "Camilan cokelat berlapis warna-warni yang manis dan menyenangkan." },
    { id: 35, name: "Cimory", price: 6500, category: "Minuman", icon: "bi-cup-straw", image: "../assets/images/produk/Cimory.jpg", partner: "", description: "Susu siap minum berbahan susu segar dengan rasa creamy, praktis dinikmati kapan saja.." },
    { id: 36, name: "Chitato sapi", price: 2500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Citatosapi.jpg", partner: "", description: "Keripik kentang bergelombang dengan bumbu gurih rasa sapi panggang." },
    { id: 37, name: "Chocholatos", price: 3000, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Cokolatos.jpg", partner: "", description: "Camilan wafer atau stik berbalut rasa cokelat yang lezat untuk teman bersantai.." },
    { id: 38, name: "Coklat Dilan", price: 2500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Dilan.jpg", partner: "", description: "Camilan bercita rasa dengan perpaduan rasa manis." },
    { id: 39, name: "Javana", price: 3500, category: "Minuman", icon: "bi-cup-straw", image: "../assets/images/produk/Javana.jpg", partner: "", description: "Minuman teh siap minum dengan rasa teh yang ringan dan menyegarkan." },
    { id: 40, name: "Golda", price: 3500, category: "Minuman", icon: "bi-cup-straw", image: "../assets/images/produk/Golda.jpg", partner: "", description: "Kopi susu siap minum dengan cita rasa kopi dan susu yang praktis." },
    { id: 41, name: "Nabati", price: 1500, category: "Makanan", icon: "bi-cookie", image: "../assets/images/produk/nabati.jpg", partner: "", description: "afer renyah dan ringan dengan lapisan krim yang tebal dan terasa." },
    { id: 42, name: "kiss", price: 500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Kiss.jpg", partner: "", description: "Permen kiss berbagai aneka rasa." },
    { id: 43, name: "Sari Gandum ", price: 2500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Sarigandum.jpg", partner: "", description: "Roma sari gandum rasa kacang dan coklat." },
    { id: 44, name: "Tipe X", price: 6000, category: "Alat tulis", icon: "bi-pencil", image: "../assets/images/produk/TipeX.jpg", partner: "", description: "TipX cair merek kenko." },
    { id: 45, name: "Pensil", price: 3000, category: "Alat tulis", icon: "bi-pencil", image: "../assets/images/produk/Pensil.jpg", partner: "", description: "Pensil kayu merek Fabertestell." },
    { id: 46, name: "Taiko", price: 1500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Taiko.jpg", partner: "", description: "Camilan Taiko dengan aneka rasa." },
    { id: 48, name: "Keju cake", price: 2500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Kejucake.jpg", partner: "", description: "Kue lembut dengan isian keju yang lezat." },
    { id: 49, name: "Nextar", price: 2500, category: "Makanan Ringan", icon: "bi-cookie", image: "../assets/images/produk/Nextar.jpg", partner: "", description: "Kue lembut dengan isian slai." }
];
products = window.VerkoopProducts;
filteredProducts = [...products];

if (productGrid) {
    renderProducts();
    initProductFilter();
    loadLandingPage();
}
