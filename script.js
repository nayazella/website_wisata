// SWABI - Main JavaScript File
document.addEventListener('DOMContentLoaded', function() {
    initializeWebsite();
});

function initializeWebsite() {
    initializeNavigation();
    initializeSmoothScrolling();
    initializeContactForm();
    initializeAnimations();
    initializeDestinationModal();
    initializeUserDropdown();
    
    console.log('🔄 SWABI Website initialized successfully!');
}

// ==================== USER DROPDOWN ====================
function initializeUserDropdown() {
    const userToggle = document.querySelector('.user-toggle');
    const dropdownMenu = document.querySelector('.dropdown-menu');
    
    if (userToggle && dropdownMenu) {
        userToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            dropdownMenu.classList.toggle('show');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!userToggle.contains(e.target) && !dropdownMenu.contains(e.target)) {
                dropdownMenu.classList.remove('show');
            }
        });
    }
}

// ==================== NAVIGATION ====================
function initializeNavigation() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (!navToggle || !navMenu) return;

    // Toggle mobile menu
    navToggle.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleMobileMenu();
    });

    // Close menu when clicking on links
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (window.innerWidth <= 768) {
                closeMobileMenu();
            }
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', function(e) {
        if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
            closeMobileMenu();
        }
    });

    function toggleMobileMenu() {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    }

    function closeMobileMenu() {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// ==================== SMOOTH SCROLLING ====================
function initializeSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#' || href === '#!') return;
            
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ==================== CONTACT FORM ====================
function initializeContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;

    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        handleFormSubmission(this);
    });

    // Add real-time validation
    const inputs = contactForm.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            clearFieldError(this);
        });
    });
}

function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.getAttribute('name');
    
    clearFieldError(field);
    
    if (field.hasAttribute('required') && !value) {
        showFieldError(field, 'Field ini wajib diisi');
        return false;
    }
    
    if (fieldName === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            showFieldError(field, 'Format email tidak valid');
            return false;
        }
    }
    
    if (fieldName === 'phone' && value) {
        const phoneRegex = /^[\+]?[0-9\s\-\(\)]+$/;
        if (!phoneRegex.test(value)) {
            showFieldError(field, 'Format nomor telepon tidak valid');
            return false;
        }
    }
    
    return true;
}

function showFieldError(field, message) {
    field.style.borderColor = '#dc3545';
    
    let errorElement = field.parentNode.querySelector('.field-error');
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'field-error';
        field.parentNode.appendChild(errorElement);
    }
    
    errorElement.textContent = message;
    errorElement.style.color = '#dc3545';
    errorElement.style.fontSize = '0.8rem';
    errorElement.style.marginTop = '5px';
}

function clearFieldError(field) {
    field.style.borderColor = '#e0e0e0';
    const errorElement = field.parentNode.querySelector('.field-error');
    if (errorElement) {
        errorElement.remove();
    }
}

function handleFormSubmission(form) {
    const submitBtn = form.querySelector('.btn-primary');
    const btnText = submitBtn?.querySelector('.btn-text');
    const btnLoading = submitBtn?.querySelector('.btn-loading');

    // Validate all fields
    const inputs = form.querySelectorAll('input, textarea, select');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!validateField(input)) {
            isValid = false;
        }
    });
    
    if (!isValid) {
        alert('Harap perbaiki error pada form sebelum mengirim.');
        return;
    }

    // Show loading state
    if (btnText && btnLoading) {
        btnText.style.display = 'none';
        btnLoading.style.display = 'flex';
        submitBtn.disabled = true;
    }
    
    // Get form data
    const formData = new FormData(form);
    
    // Kirim ke API contact.php
    fetch(form.action, {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification(`Terima kasih ${formData.get('name')}! Pesan Anda berhasil dikirim. Kami akan menghubungi Anda dalam 24 jam.`, 'success');
            form.reset();
        } else {
            showNotification(`Error: ${data.message}`, 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Terjadi kesalahan saat mengirim pesan. Silakan coba lagi.', 'error');
    })
    .finally(() => {
        // Reset button state
        if (btnText && btnLoading) {
            btnText.style.display = 'flex';
            btnLoading.style.display = 'none';
            submitBtn.disabled = false;
        }
    });
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    const icon = type === 'success' ? 'check-circle' : 
                 type === 'error' ? 'exclamation-circle' : 'info-circle';
    
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">&times;</button>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#d4edda' : 
                     type === 'error' ? '#f8d7da' : '#d1ecf1'};
        color: ${type === 'success' ? '#155724' : 
                type === 'error' ? '#721c24' : '#0c5460'};
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        z-index: 3000;
        display: flex;
        align-items: center;
        gap: 10px;
        max-width: 400px;
        border-left: 4px solid ${type === 'success' ? '#28a745' : 
                            type === 'error' ? '#dc3545' : '#17a2b8'};
        animation: slideInRight 0.3s ease;
    `;
    
    // Close button
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.style.cssText = `
        background: none;
        border: none;
        font-size: 1.2rem;
        cursor: pointer;
        padding: 0;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
    `;
    
    closeBtn.addEventListener('click', () => {
        notification.remove();
    });
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// ==================== DESTINATION MODAL ====================
function initializeDestinationModal() {
    const modal = document.getElementById('destinationModal');
    const detailBtns = document.querySelectorAll('.detail-btn');
    const closeBtns = document.querySelectorAll('.modal-close, .modal-close-btn');
    const bookBtn = document.getElementById('modalBookBtn');

    if (!modal) return;

    // Data statis untuk fallback
    const destinationData = {
        lakey: {
            title: 'Pantai Lakey - Sumbawa',
            image: 'pantai lakey.jpg',
            description: 'Pantai Lakey adalah surga bagi para peselancar dengan ombak yang konsisten sepanjang tahun. Pantai ini terkenal dengan pasir putihnya yang halus dan pemandangan sunset yang menakjubkan. Lokasi yang sempurna untuk berselancar baik untuk pemula maupun profesional.',
            facilities: ['Area berselancar', 'Penyewaan papan selancar', 'Warung makan', 'Penginapan', 'Toilet umum', 'Area parkir'],
            location: 'Desa Hu\'u, Kecamatan Hu\'u, Kabupaten Dompu, Sumbawa, Nusa Tenggara Barat',
            tips: 'Waktu terbaik berkunjung adalah April-Oktober. Bawa tabir surya dan perlengkapan selancar sendiri untuk menghemat biaya.'
        },
        kenawa: {
            title: 'Pulau Kenawa - Sumbawa',
            image: 'pulau kenawa.jpg',
            description: 'Pulau Kenawa menawarkan padang savana hijau yang kontras dengan laut biru jernih. Pulau kecil ini cocok untuk camping, snorkeling, dan menikmati keindahan alam yang masih alami.',
            facilities: ['Area camping', 'Spot snorkeling', 'Warung sederhana', 'Toilet darurat', 'Dermaga'],
            location: 'Perairan Sumbawa Barat, dekat Pelabuhan Kayangan, Nusa Tenggara Barat',
            tips: 'Bawa persediaan air dan makanan cukup. Perfect untuk melihat sunrise dan sunset. Gunakan sepatu untuk trekking ke bukit.'
        },
        tambora: {
            title: 'Gunung Tambora - Sumbawa',
            image: 'gunung tembora.jpg',
            description: 'Gunung Tambora terkenal dengan letusan dahsyatnya tahun 1815 yang mengubah iklim global. Sekarang menawarkan kaldera megah dengan diameter 7km dan pemandangan spektakuler.',
            facilities: ['Pos pendakian', 'Guide lokal', 'Homestay', 'Warung pendakian', 'Area camping'],
            location: 'Kabupaten Dompu dan Bima, Pulau Sumbawa, Nusa Tenggara Barat',
            tips: 'Pendakian membutuhkan 2-3 hari. Bawa perlengkapan mendaki lengkap. Musim terbaik adalah April-September.'
        },
        pink: {
            title: 'Pantai Pink - Bima',
            image: 'pantai pink.jpg',
            description: 'Pantai Pink adalah keajaiban alam dengan pasir berwarna pink yang langka. Warna ini berasal dari fragmen koral merah yang bercampur dengan pasir putih.',
            facilities: ['Area berfoto', 'Warung makan', 'Toilet umum', 'Area parkir', 'Spot bersantai'],
            location: 'Desa Kolo, Kecamatan Bolo, Kabupaten Bima, Nusa Tenggara Barat',
            tips: 'Warna pink terlihat jelas saat matahari terik. Datang pagi hari untuk menghindari keramaian. Jangan lupa bawa kamera!'
        },
        satonda: {
            title: 'Pulau Satonda - Sumbawa',
            image: 'pulau satonda.jpg',
            description: 'Pulau Satonda memiliki danau air asin di tengah pulau yang terbentuk dari kawah gunung berapi. Air danau dipercaya memiliki kekuatan magis oleh penduduk lokal.',
            facilities: ['Area berenang', 'Spot snorkeling', 'Warung makan', 'Penginapan', 'Toilet'],
            location: 'Kecamatan Tambora, Kabupaten Dompu, Sumbawa, Nusa Tenggara Barat',
            tips: 'Coba berenang di danau - airnya sangat asin! Bawa perlengkapan snorkeling untuk melihat terumbu karang.'
        },
        marai: {
            title: 'Air Terjun Oi Marai - Bima',
            image: 'wisata 3.jpg',
            description: 'Air Terjun Oi Marai adalah hidden gem di tengah hutan Bima dengan air jernih yang segar. Perjalanan menuju air terjun melalui hutan yang asri menambah pengalaman petualangan.',
            facilities: ['Area berenang', 'Warung sederhana', 'Toilet darurat', 'Area parkir', 'Spot foto'],
            location: 'Desa Kole, Kecamatan Monta, Kabupaten Bima, Nusa Tenggara Barat',
            tips: 'Pakai sepatu trekking karena medan cukup menantang. Bawa baju ganti dan handuk. Perfect untuk melepas penat.'
        }
    };

    // Event listener untuk tombol detail
    detailBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const destination = this.getAttribute('data-destination');
            showDestinationModal(destination);
        });
    });

    // Event listener untuk menutup modal
    closeBtns.forEach(btn => {
        btn.addEventListener('click', closeModal);
    });

    // Event listener untuk tombol pesan
    if (bookBtn) {
        bookBtn.addEventListener('click', function() {
            const title = document.getElementById('modalTitle').textContent;
            const isLoggedIn = bookBtn.innerHTML.includes('Login') ? false : true;
            
            if (isLoggedIn) {
                showNotification(`Terima kasih! Anda akan diarahkan untuk memesan paket wisata: ${title}`, 'success');
                closeModal();
                // Arahkan ke halaman pemesanan
                window.location.href = 'dashboard/user/book.php';
            } else {
                showNotification('Silakan login terlebih dahulu untuk melakukan pemesanan', 'info');
                closeModal();
                window.location.href = 'auth/login.php';
            }
        });
    }

    // Tutup modal ketika klik di luar konten
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Tutup modal dengan tombol ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeModal();
        }
    });

    function showDestinationModal(destination) {
        // Coba ambil data dari API terlebih dahulu
        fetch(`api/destinations.php?id=${destination}`)
            .then(response => response.json())
            .then(data => {
                if (data.success && data.data) {
                    loadDestinationData(data.data);
                } else {
                    // Fallback ke data statis
                    loadStaticData(destination);
                }
            })
            .catch(error => {
                console.error('Error fetching destination:', error);
                // Fallback ke data statis
                loadStaticData(destination);
            });
    }

    function loadDestinationData(data) {
        // Isi data ke modal dari database
        document.getElementById('modalTitle').textContent = data.name;
        document.getElementById('modalImage').src = data.image_url;
        document.getElementById('modalImage').alt = data.name;
        document.getElementById('modalDescription').textContent = data.description;
        document.getElementById('modalLocation').textContent = data.location;
        document.getElementById('modalTips').textContent = data.tips;

        // Isi fasilitas
        const facilitiesList = document.getElementById('modalFacilities');
        facilitiesList.innerHTML = '';
        if (data.facilities) {
            const facilities = data.facilities.split(',');
            facilities.forEach(facility => {
                const li = document.createElement('li');
                li.textContent = facility.trim();
                facilitiesList.appendChild(li);
            });
        }

        // Tampilkan modal
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    function loadStaticData(destinationId) {
        const data = destinationData[destinationId];
        if (!data) return;

        // Isi data ke modal dari data statis
        document.getElementById('modalTitle').textContent = data.title;
        document.getElementById('modalImage').src = data.image;
        document.getElementById('modalImage').alt = data.title;
        document.getElementById('modalDescription').textContent = data.description;
        document.getElementById('modalLocation').textContent = data.location;
        document.getElementById('modalTips').textContent = data.tips;

        // Isi fasilitas
        const facilitiesList = document.getElementById('modalFacilities');
        facilitiesList.innerHTML = '';
        data.facilities.forEach(facility => {
            const li = document.createElement('li');
            li.textContent = facility;
            facilitiesList.appendChild(li);
        });

        // Tampilkan modal
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.classList.remove('show');
        document.body.style.overflow = '';
    }
}

// ==================== ANIMATIONS ====================
function initializeAnimations() {
    animateOnScroll();
    initializeCardAnimations();
}

function animateOnScroll() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe elements for animation
    const animatedElements = document.querySelectorAll('.destination-card, .service-card');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

function initializeCardAnimations() {
    // Destination cards hover effects
    const destinationCards = document.querySelectorAll('.destination-card');
    destinationCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

    // Service cards hover effects
    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

// Add CSS for notifications and dropdown
const additionalStyles = `
@keyframes slideInRight {
    from {
        transform: translateX(100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
}

.notification {
    animation: slideInRight 0.3s ease;
}

/* User Dropdown Styles */
.user-dropdown {
    position: relative;
    display: inline-block;
}

.dropdown-menu {
    position: absolute;
    top: 100%;
    right: 0;
    background: white;
    border-radius: 10px;
    box-shadow: var(--shadow);
    min-width: 200px;
    margin-top: 10px;
    opacity: 0;
    visibility: hidden;
    transform: translateY(-10px);
    transition: var(--transition);
    z-index: 1000;
}

.dropdown-menu.show {
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
}

.dropdown-menu a {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 20px;
    color: var(--dark);
    text-decoration: none;
    border-bottom: 1px solid rgba(0,0,0,0.1);
    transition: var(--transition);
    font-size: 0.9rem;
}

.dropdown-menu a:last-child {
    border-bottom: none;
}

.dropdown-menu a:hover {
    background: var(--light);
    color: var(--primary);
}

.dropdown-menu a i {
    width: 20px;
    text-align: center;
}

/* Favorite Button */
.favorite-btn {
    background: transparent;
    color: white;
    border: 2px solid white;
    padding: 10px 15px;
    border-radius: 25px;
    cursor: pointer;
    font-family: 'Poppins', sans-serif;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 8px;
    transition: var(--transition);
    font-size: 0.9rem;
}

.favorite-btn:hover {
    background: white;
    color: var(--primary);
    transform: translateY(-2px);
}

.favorite-btn.active {
    background: #dc3545;
    border-color: #dc3545;
}

.favorite-btn.active:hover {
    background: #c82333;
    border-color: #c82333;
}
`;

// Add styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);
// ==================== AUTH MODAL ====================
function initializeAuthModal() {
    const loginTrigger = document.getElementById('loginTrigger');
    const authModal = document.getElementById('authModal');
    const authModalClose = document.querySelector('.auth-modal-close');
    
    if (loginTrigger && authModal) {
        // Open auth modal
        loginTrigger.addEventListener('click', function(e) {
            e.preventDefault();
            openAuthModal('login');
        });
        
        // Close auth modal
        if (authModalClose) {
            authModalClose.addEventListener('click', closeAuthModal);
        }
        
        // Close modal when clicking outside
        authModal.addEventListener('click', function(e) {
            if (e.target === authModal) {
                closeAuthModal();
            }
        });
        
        // Close modal with ESC key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && authModal.classList.contains('show')) {
                closeAuthModal();
            }
        });
        
        // Tab switching
        const authTabBtns = document.querySelectorAll('.auth-tab-btn');
        const authTabContents = document.querySelectorAll('.auth-tab-content');
        
        authTabBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const tabId = this.getAttribute('data-tab');
                switchAuthTab(tabId);
            });
        });
        
        // Password toggle
        document.querySelectorAll('.password-toggle').forEach(toggle => {
            toggle.addEventListener('click', function() {
                const targetId = this.getAttribute('data-target');
                const input = document.getElementById(targetId);
                const icon = this.querySelector('i');
                
                if (input.type === 'password') {
                    input.type = 'text';
                    icon.classList.remove('fa-eye');
                    icon.classList.add('fa-eye-slash');
                } else {
                    input.type = 'password';
                    icon.classList.remove('fa-eye-slash');
                    icon.classList.add('fa-eye');
                }
            });
        });
        
        // Form submissions
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        
        if (loginForm) {
            loginForm.addEventListener('submit', handleLogin);
        }
        
        if (registerForm) {
            registerForm.addEventListener('submit', handleRegister);
        }
    }
    
    function openAuthModal(initialTab = 'login') {
        authModal.classList.add('show');
        document.body.style.overflow = 'hidden';
        switchAuthTab(initialTab);
        
        // Clear forms
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        if (loginForm) loginForm.reset();
        if (registerForm) registerForm.reset();
        hideAuthMessage();
    }
    
    function closeAuthModal() {
        authModal.classList.remove('show');
        document.body.style.overflow = '';
    }
    
    function switchAuthTab(tabId) {
        const authTabBtns = document.querySelectorAll('.auth-tab-btn');
        const authTabContents = document.querySelectorAll('.auth-tab-content');
        const authModalTitle = document.getElementById('authModalTitle');
        
        // Update active tab button
        authTabBtns.forEach(btn => {
            btn.classList.remove('active');
            if (btn.getAttribute('data-tab') === tabId) {
                btn.classList.add('active');
            }
        });
        
        // Show active tab content
        authTabContents.forEach(content => {
            content.classList.remove('active');
            if (content.id === tabId + 'Tab') {
                content.classList.add('active');
            }
        });
        
        // Update modal title
        if (authModalTitle) {
            authModalTitle.textContent = tabId === 'login' ? 'Masuk ke SWABI' : 'Daftar Akun Baru';
        }
        
        hideAuthMessage();
    }
    
    function showAuthMessage(message, type = 'error') {
        const msgDiv = document.getElementById('authMessage');
        const msgText = document.getElementById('authMessageText');
        
        if (msgDiv && msgText) {
            msgDiv.className = `auth-message ${type}`;
            msgText.textContent = message;
            msgDiv.classList.add('show');
            
            setTimeout(() => {
                msgDiv.classList.remove('show');
            }, 5000);
        }
    }
    
    function hideAuthMessage() {
        const msgDiv = document.getElementById('authMessage');
        if (msgDiv) {
            msgDiv.classList.remove('show');
        }
    }
    
    async function handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail')?.value.trim();
        const password = document.getElementById('loginPassword')?.value;
        const remember = document.getElementById('remember')?.checked;
        
        if (!email || !password) {
            showAuthMessage('Email dan password harus diisi');
            return;
        }
        
        if (!validateEmail(email)) {
            showAuthMessage('Format email tidak valid');
            return;
        }
        
        toggleLoading('loginForm', true);
        
        // Simulate API call
        setTimeout(() => {
            // Demo credentials
            let userData = null;
            
            if (email === 'admin@swabi.com' && password === 'password123') {
                userData = {
                    id: 1,
                    name: 'Admin SWABI',
                    email: email,
                    role: 'admin',
                    avatar: 'A'
                };
            } else if (email === 'user@swabi.com' && password === 'password123') {
                userData = {
                    id: 2,
                    name: 'User Demo',
                    email: email,
                    role: 'user',
                    avatar: 'U'
                };
            }
            
            if (userData) {
                // Save to localStorage (for demo)
                localStorage.setItem('swabi_user', JSON.stringify(userData));
                if (remember) {
                    localStorage.setItem('swabi_remember', 'true');
                }
                
                showAuthMessage('Login berhasil!', 'success');
                
                // Update UI
                updateUserUI(userData);
                
                // Close modal after delay
                setTimeout(() => {
                    closeAuthModal();
                    showNotification(`Selamat datang, ${userData.name}!`, 'success');
                }, 1500);
            } else {
                showAuthMessage('Email atau password salah');
            }
            
            toggleLoading('loginForm', false);
        }, 1500);
    }
    
    async function handleRegister(e) {
        e.preventDefault();
        
        const name = document.getElementById('registerName')?.value.trim();
        const email = document.getElementById('registerEmail')?.value.trim();
        const password = document.getElementById('registerPassword')?.value;
        const confirmPassword = document.getElementById('confirmPassword')?.value;
        const terms = document.getElementById('terms')?.checked;
        
        // Validation
        if (!name || !email || !password || !confirmPassword) {
            showAuthMessage('Semua field harus diisi');
            return;
        }
        
        if (!validateEmail(email)) {
            showAuthMessage('Format email tidak valid');
            return;
        }
        
        if (password.length < 6) {
            showAuthMessage('Password minimal 6 karakter');
            return;
        }
        
        if (password !== confirmPassword) {
            showAuthMessage('Password tidak cocok');
            return;
        }
        
        if (!terms) {
            showAuthMessage('Anda harus menyetujui Syarat & Ketentuan');
            return;
        }
        
        toggleLoading('registerForm', true);
        
        // Simulate API call
        setTimeout(() => {
            // Check if email exists (demo)
            const existingUsers = ['admin@swabi.com', 'user@swabi.com'];
            if (existingUsers.includes(email)) {
                showAuthMessage('Email sudah terdaftar');
                toggleLoading('registerForm', false);
                return;
            }
            
            // Create user data
            const userData = {
                id: Date.now(),
                name: name,
                email: email,
                role: 'user',
                avatar: name.charAt(0).toUpperCase()
            };
            
            // Save to localStorage
            localStorage.setItem('swabi_user', JSON.stringify(userData));
            
            showAuthMessage('Registrasi berhasil! Anda telah login.', 'success');
            
            // Update UI
            updateUserUI(userData);
            
            // Close modal after delay
            setTimeout(() => {
                closeAuthModal();
                showNotification(`Selamat datang, ${name}!`, 'success');
            }, 1500);
            
            toggleLoading('registerForm', false);
        }, 1500);
    }
    
    function toggleLoading(formId, isLoading) {
        const form = document.getElementById(formId);
        if (!form) return;
        
        const submitBtn = form.querySelector('.btn-auth-submit');
        if (!submitBtn) return;
        
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoading = submitBtn.querySelector('.btn-loading');
        
        if (isLoading) {
            btnText.style.display = 'none';
            btnLoading.style.display = 'flex';
            submitBtn.disabled = true;
        } else {
            btnText.style.display = 'flex';
            btnLoading.style.display = 'none';
            submitBtn.disabled = false;
        }
    }
    
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
}

// Update initializeWebsite function
function initializeWebsite() {
    initializeNavigation();
    initializeSmoothScrolling();
    initializeContactForm();
    initializeAnimations();
    initializeDestinationModal();
    initializeUserDropdown();
    initializeAuthModal();
    checkLoginStatus(); // Check if user is already logged in
    
    console.log('🔄 SWABI Website initialized successfully!');
}

// Check login status and update UI
function checkLoginStatus() {
    const userData = JSON.parse(localStorage.getItem('swabi_user'));
    if (userData) {
        updateUserUI(userData);
    }
}

// Update user UI
function updateUserUI(userData) {
    const navAuth = document.getElementById('navAuth');
    const navUser = document.getElementById('navUser');
    const userAvatar = document.getElementById('userAvatar');
    const userName = document.getElementById('userName');
    const modalBookBtn = document.getElementById('modalBookBtn');
    
    if (navAuth && navUser) {
        navAuth.style.display = 'none';
        navUser.style.display = 'block';
    }
    
    if (userAvatar && userName && userData) {
        userAvatar.textContent = userData.avatar || userData.name.charAt(0).toUpperCase();
        userName.textContent = userData.name;
    }
    
    // Update modal book button
    if (modalBookBtn && userData) {
        modalBookBtn.innerHTML = `
            <i class="fas fa-calendar-check"></i>
            Pesan Sekarang
        `;
    }
}

// Logout function
function logout() {
    localStorage.removeItem('swabi_user');
    localStorage.removeItem('swabi_remember');
    
    // Update UI
    const navAuth = document.getElementById('navAuth');
    const navUser = document.getElementById('navUser');
    const userDropdown = document.getElementById('userDropdown');
    const modalBookBtn = document.getElementById('modalBookBtn');
    
    if (navAuth && navUser) {
        navAuth.style.display = 'block';
        navUser.style.display = 'none';
    }
    
    // Hide dropdown
    if (userDropdown) {
        userDropdown.classList.remove('show');
    }
    
    // Show notification
    showNotification('Anda telah logout', 'info');
    
    // Update modal book button
    if (modalBookBtn) {
        modalBookBtn.innerHTML = `
            <i class="fas fa-sign-in-alt"></i>
            Login untuk Pesan
        `;
    }
}

// Add logout functionality to existing initializeUserDropdown
function initializeUserDropdown() {
    const userToggle = document.querySelector('.user-toggle');
    const dropdownMenu = document.querySelector('.dropdown-menu');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (userToggle && dropdownMenu) {
        userToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            dropdownMenu.classList.toggle('show');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!userToggle.contains(e.target) && !dropdownMenu.contains(e.target)) {
                dropdownMenu.classList.remove('show');
            }
        });
    }
    
    // Add logout functionality
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
}