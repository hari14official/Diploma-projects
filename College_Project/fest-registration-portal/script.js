/**
 * College Fest Event Registration Portal
 * Multi-Page Architecture with LocalStorage Persistence
 */

// ===== CONFIGURATION =====
const STORAGE_KEYS = {
    EVENTS: 'festPortal_events',
    REGISTRATIONS: 'festPortal_registrations',
    USER_SESSION: 'festPortal_session'
};

const ADMIN_PASSWORD = 'admin123';

// Admin Profile Persistence Keys
const ADMIN_KEYS = {
    NAME: 'festPortal_adminName',
    ID: 'festPortal_adminId',
    AVATAR: 'festPortal_adminAvatar'
};

/**
 * Loads admin profile data and updates header elements if they exist
 */
function loadAdminProfile() {
    const headerAvatar = document.getElementById('header-admin-avatar');
    const headerName = document.getElementById('header-admin-name');
    const welcomeTitle = document.getElementById('admin-welcome-title');

    if (!headerAvatar && !headerName && !welcomeTitle) return;

    const savedName = localStorage.getItem(ADMIN_KEYS.NAME) || 'Administrator';
    const savedAvatar = localStorage.getItem(ADMIN_KEYS.AVATAR);

    if (headerName) {
        headerName.textContent = savedName.split(' ')[0];
    }

    if (welcomeTitle) {
        welcomeTitle.textContent = `Welcome Back, ${savedName.split(' ')[0]}`;
    }

    if (headerAvatar) {
        if (savedAvatar) {
            headerAvatar.style.backgroundImage = `url(${savedAvatar})`;
            headerAvatar.style.backgroundSize = 'cover';
            headerAvatar.style.backgroundPosition = 'center';
            headerAvatar.textContent = '';
        } else {
            const initials = savedName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
            headerAvatar.textContent = initials || 'AD';
            headerAvatar.style.backgroundImage = 'none';
        }
    }
}

// Execute profile load on DOM content loaded
document.addEventListener('DOMContentLoaded', () => {
    loadAdminProfile();
});

// ===== STORAGE SERVICE =====
class StorageService {
    constructor() {
        const storedEvents = localStorage.getItem(STORAGE_KEYS.EVENTS);
        const storedRegs = localStorage.getItem(STORAGE_KEYS.REGISTRATIONS);

        this.events = storedEvents ? JSON.parse(storedEvents) : this.getSampleEvents();
        this.registrations = storedRegs ? JSON.parse(storedRegs) : [];

        // Persist defaults if they weren't in storage
        if (!storedEvents || !storedRegs) {
            this.save();
        }
    }

    load(key, defaultData) {
        const stored = localStorage.getItem(key);
        return stored ? JSON.parse(stored) : defaultData;
    }

    save() {
        localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(this.events));
        localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(this.registrations));
    }

    // Event Operations
    getAllEvents() {
        return this.events.sort((a, b) => new Date(a.date) - new Date(b.date));
    }

    getEventById(id) {
        return this.events.find(e => e.id === id);
    }

    createEvent(event) {
        const newEvent = {
            id: 'evt_' + Date.now(),
            ...event,
            createdAt: new Date().toISOString()
        };
        this.events.push(newEvent);
        this.save();
        return newEvent;
    }

    updateEvent(id, updates) {
        const index = this.events.findIndex(e => e.id === id);
        if (index !== -1) {
            this.events[index] = { ...this.events[index], ...updates };
            this.save();
            return this.events[index];
        }
        return null;
    }

    deleteEvent(id) {
        this.events = this.events.filter(e => e.id !== id);
        this.save();
    }

    // Registration Operations
    registerStudent(registration) {
        const newReg = {
            id: 'reg_' + Date.now(),
            ...registration,
            registeredAt: new Date().toISOString()
        };
        this.registrations.push(newReg);
        this.save();
        return newReg;
    }

    getRegistrations(eventId = null) {
        if (eventId) {
            return this.registrations.filter(r => r.eventId === eventId);
        }
        return this.registrations;
    }

    checkDuplicate(email, eventId) {
        return this.registrations.some(r =>
            r.email.toLowerCase() === email.toLowerCase() && r.eventId === eventId
        );
    }

    getAvailableSeats(eventId) {
        const event = this.getEventById(eventId);
        if (!event) return 0;

        const registered = this.getRegistrations(eventId).length;
        return Math.max(0, event.seatLimit - registered);
    }

    getStudentRegistrations(email) {
        return this.registrations.filter(r =>
            r.email.toLowerCase() === email.toLowerCase()
        );
    }

    // Statistics
    getTotalRegistrations() {
        return this.registrations.length;
    }

    getMostPopularEvent() {
        if (this.events.length === 0) return null;

        const counts = {};
        this.registrations.forEach(r => {
            counts[r.eventId] = (counts[r.eventId] || 0) + 1;
        });

        let maxCount = 0;
        let popularId = null;
        for (const [id, count] of Object.entries(counts)) {
            if (count > maxCount) {
                maxCount = count;
                popularId = id;
            }
        }

        return popularId ? this.getEventById(popularId) : this.events[0];
    }

    // Sample Data
    getSampleEvents() {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);

        return [
            {
                id: 'evt_1',
                title: 'Tech Quiz Championship',
                description: 'Test your technical knowledge in this exciting quiz competition covering programming, algorithms, and current tech trends.',
                date: tomorrow.toISOString().split('T')[0],
                time: '14:00',
                location: 'Main Auditorium',
                category: 'Technical',
                amounts: { student: 250, faculty: 500, external: 1000, sponsor: 5000 },
                seatLimit: 50,
                img: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
                createdAt: new Date().toISOString()
            },
            {
                id: 'evt_2',
                title: 'Cultural Dance Performance',
                description: 'Showcase your dancing talents in various forms including classical, contemporary, and folk dances.',
                date: nextWeek.toISOString().split('T')[0],
                time: '18:30',
                location: 'Convocation Center',
                category: 'Cultural',
                amounts: { student: 150, faculty: 300, external: 600, sponsor: 3000 },
                seatLimit: 30,
                img: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&q=80',
                createdAt: new Date().toISOString()
            },
            {
                id: 'evt_3',
                title: 'Cricket Tournament',
                description: 'Inter-department cricket tournament. Form your team and compete for the championship trophy!',
                date: nextWeek.toISOString().split('T')[0],
                time: '09:00',
                location: 'College Sports Ground',
                category: 'Sports',
                amounts: { student: 500, faculty: 800, external: 1500, sponsor: 10000 },
                seatLimit: 100,
                img: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=800&q=80',
                createdAt: new Date().toISOString()
            }
        ];
    }
}

// ===== AUTH MANAGER =====
class AuthManager {
    constructor() {
        this.sessionKey = STORAGE_KEYS.USER_SESSION;
    }

    loginAdmin(adminId, password) {
        if (adminId === 'admin' && password === ADMIN_PASSWORD) {
            const session = {
                role: 'admin',
                loginTime: new Date().toISOString()
            };
            sessionStorage.setItem(this.sessionKey, JSON.stringify(session));
            return true;
        }
        return false;
    }

    loginStudent(email) {
        const session = {
            role: 'student',
            email: email || 'student@mnc.edu',
            loginTime: new Date().toISOString()
        };
        sessionStorage.setItem(this.sessionKey, JSON.stringify(session));
    }

    logout() {
        sessionStorage.removeItem(this.sessionKey);
        globalThis.location.href = 'index.html';
    }

    getSession() {
        const session = sessionStorage.getItem(this.sessionKey);
        return session ? JSON.parse(session) : null;
    }

    checkAuth(requiredRole) {
        const session = this.getSession();
        if (!session) {
            globalThis.location.href = 'index.html';
            return false;
        }
        if (requiredRole && session.role !== requiredRole) {
            alert('Unauthorized Access');
            globalThis.location.href = 'index.html';
            return false;
        }
        return true;
    }
}

// ===== UTILITY FUNCTIONS =====
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('active');

    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatEventDateRange(startDate, endDate) {
    if (!endDate || startDate === endDate) {
        return formatDate(startDate);
    }
    return `${formatDate(startDate)} - ${formatDate(endDate)}`;
}

// ===== PAGE CONTROLLERS =====

// LOGIN CONTROLLER
class LoginController {
    constructor(storage, auth) {
        this.storage = storage;
        this.auth = auth;
        this.setupListeners();
        this.renderLandingEvents();
        this.initSlider();
    }

    setupListeners() {
        // Form Switching Logic
        const showAdminBtn = document.getElementById('show-admin-login');
        const showStudentBtn = document.getElementById('show-student-login');
        const studentForm = document.getElementById('student-auth-form');
        const adminForm = document.getElementById('admin-auth-form');

        if (showAdminBtn) {
            showAdminBtn.addEventListener('click', (e) => {
                e.preventDefault();
                studentForm.style.display = 'none';
                adminForm.style.display = 'block';
            });
        }

        if (showStudentBtn) {
            showStudentBtn.addEventListener('click', (e) => {
                e.preventDefault();
                adminForm.style.display = 'none';
                studentForm.style.display = 'block';
            });
        }

        // Student Entry
        const studentLoginForm = document.getElementById('student-login-form');
        if (studentLoginForm) {
            studentLoginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const studentName = document.getElementById('student-full-name').value;
                const studentEmail = document.getElementById('student-email').value;

                // Initialize profile if it doesn't exist
                const existingProfile = JSON.parse(localStorage.getItem('festPortal_userProfile')) || {};
                existingProfile.fullName = studentName;
                existingProfile.email = studentEmail;
                localStorage.setItem('festPortal_userProfile', JSON.stringify(existingProfile));

                // Simple mock login
                this.auth.loginStudent(studentEmail);
                localStorage.setItem('festPortal_showLoginSuccess', 'true');
                globalThis.location.href = 'profile-setup.html';
            });
        }

        // Admin Login
        const adminLoginForm = document.getElementById('admin-login-form');
        if (adminLoginForm) {
            adminLoginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const adminId = document.getElementById('admin-id').value;
                const password = document.getElementById('admin-password').value;
                const errorMsg = document.getElementById('login-error');

                if (this.auth.loginAdmin(adminId, password)) {
                    globalThis.location.href = 'admin-dashboard.html';
                } else {
                    errorMsg.textContent = 'Invalid ID or password! Try admin / admin123';
                }
            });
        }

        // Sign In Modal Logic
        const signInBtn = document.getElementById('sign-in-btn');
        const loginModal = document.getElementById('login-modal');
        const closeModal = document.querySelector('.close-modal');

        if (signInBtn && loginModal) {
            signInBtn.addEventListener('click', () => {
                loginModal.classList.add('active');
            });
        }

        if (closeModal && loginModal) {
            closeModal.addEventListener('click', () => {
                loginModal.classList.remove('active');
            });
        }



        // Home Page Search Logic
        const searchInput = document.querySelector('.header-search-input');
        const searchBtn = document.querySelector('.header-search-btn');

        const handleSearch = () => {
            const query = searchInput ? searchInput.value.trim() : '';
            if (query) {
                const session = this.auth.getSession();
                if (session && session.role === 'student') {
                    globalThis.location.href = `events.html?search=${encodeURIComponent(query)}`;
                } else if (session && session.role === 'admin') {
                    globalThis.location.href = `admin-dashboard.html`;
                } else {
                    if (loginModal) {
                        loginModal.classList.add('active');
                    }
                }
            }
        };

        if (searchBtn) {
            searchBtn.addEventListener('click', handleSearch);
        }

        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    handleSearch();
                }
            });
        }

        // Protected Navigation Auth Guard
        const navAuthGuard = (id, targetUrl) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('click', (e) => {
                e.preventDefault();
                const session = this.auth.getSession();
                if (!session) {
                    if (loginModal) loginModal.classList.add('active');
                    showToast("Please sign in to view this section", "info");
                } else {
                    if (targetUrl === '#') {
                        showToast("This feature is coming soon!", "info");
                    } else {
                        globalThis.location.href = session.role === 'admin' ? 'admin-dashboard.html' : targetUrl;
                    }
                }
            });
        };

        navAuthGuard('nav-events', 'events.html');
        navAuthGuard('nav-about', '#');
        navAuthGuard('nav-services', '#');

        // Contact Modal Logic
        const contactBtn = document.getElementById('nav-contact');
        const contactModal = document.getElementById('contact-modal');
        const closeContactModal = document.getElementById('close-contact-modal');
        const contactPhone = document.getElementById('contact-phone');

        if (contactBtn && contactModal) {
            contactBtn.addEventListener('click', (e) => {
                e.preventDefault();
                contactModal.classList.add('active');
            });
        }

        if (closeContactModal && contactModal) {
            closeContactModal.addEventListener('click', () => {
                contactModal.classList.remove('active');
            });
        }

        if (contactPhone) {
            contactPhone.addEventListener('click', () => {
                showToast("📞 Phone Number: 6383220503", "info");
                // Also copy to clipboard for convenience
                navigator.clipboard.writeText("6383220503");
            });
        }

        // Consolidated Modal Control Logic
        globalThis.addEventListener('click', (e) => {
            const modals = [
                { el: loginModal, id: 'login-modal' },
                { el: contactModal, id: 'contact-modal' },
                { el: document.getElementById('google-modal'), id: 'google-modal' }
            ];

            modals.forEach(m => {
                if (m.el && e.target === m.el) {
                    m.el.classList.remove('active');
                }
            });
        });

        // Google Sign-In Simulation
        const googleBtn = document.querySelector('.auth-btn-google');
        const googleModal = document.getElementById('google-modal');
        const googleAcc1 = document.getElementById('google-acc-1');
        const googleAcc2 = document.getElementById('google-acc-2');

        if (googleBtn && googleModal) {
            googleBtn.addEventListener('click', () => {
                if (loginModal) loginModal.classList.remove('active');
                googleModal.classList.add('active');
            });
        }

        const handleGoogleLogin = (name, email) => {
            const existingProfile = JSON.parse(localStorage.getItem('festPortal_userProfile')) || {};
            existingProfile.fullName = name;
            existingProfile.email = email;
            localStorage.setItem('festPortal_userProfile', JSON.stringify(existingProfile));

            this.auth.loginStudent(email);
            localStorage.setItem('festPortal_showLoginSuccess', 'true');
            if (googleModal) googleModal.classList.remove('active');

            showToast(`Signed in as ${name}`, "success");
            setTimeout(() => {
                globalThis.location.href = 'profile-setup.html';
            }, 800);
        };

        if (googleAcc1) googleAcc1.addEventListener('click', () => handleGoogleLogin('Hari', 'hari14official@gmail.com'));
        if (googleAcc2) googleAcc2.addEventListener('click', () => handleGoogleLogin('Student User', 'student@mnc.edu'));
    }

    initSlider() {
        const slides = [
            {
                img: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80',
                title: 'Introducing MNC Events',
                subtitle: 'Discover a variety of workshops, Faculty Development Programs (FDPs), and events designed to enrich campus life at MNC. Engage in learning, networking, and professional development opportunities that foster innovation and growth.'
            },
            {
                img: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
                title: 'Unleash Your Potential',
                subtitle: 'Join technical hackathons, coding contests, and industry expert sessions. Elevate your skills to the next level and prepare for the future with MNC.'
            },
            {
                img: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
                title: 'Experience the Culture',
                subtitle: 'Participate in vibrant cultural fests, music concerts, and art exhibitions. Make unforgettable memories and celebrate diversity with our student community.'
            }
        ];

        let currentSlide = 0;
        const heroImg = document.getElementById('hero-img');
        const heroTitle = document.getElementById('hero-title');
        const heroSubtitle = document.getElementById('hero-subtitle');
        const dots = document.querySelectorAll('.slider-dots .dot');
        const prevBtn = document.getElementById('hero-prev');
        const nextBtn = document.getElementById('hero-next');

        if (!heroImg) return; // Not on landing page

        const updateSlide = (index) => {
            currentSlide = index;

            // Fade out effect
            heroImg.style.opacity = 0;
            heroTitle.style.opacity = 0;
            heroSubtitle.style.opacity = 0;

            setTimeout(() => {
                heroImg.src = slides[currentSlide].img;
                heroTitle.textContent = slides[currentSlide].title;
                heroSubtitle.textContent = slides[currentSlide].subtitle;

                // Update dots
                dots.forEach((dot, i) => {
                    dot.classList.toggle('active', i === currentSlide);
                });

                // Fade in effect
                heroImg.style.opacity = 1;
                heroTitle.style.opacity = 1;
                heroSubtitle.style.opacity = 1;
            }, 300);
        };

        const nextSlide = () => {
            updateSlide((currentSlide + 1) % slides.length);
        };

        const prevSlide = () => {
            updateSlide((currentSlide - 1 + slides.length) % slides.length);
        };

        if (nextBtn) nextBtn.addEventListener('click', nextSlide);
        if (prevBtn) prevBtn.addEventListener('click', prevSlide);

        dots.forEach((dot, i) => {
            dot.addEventListener('click', () => updateSlide(i));
        });

        // Set transitions
        heroImg.style.transition = 'opacity 0.3s ease';
        heroTitle.style.transition = 'opacity 0.3s ease';
        heroSubtitle.style.transition = 'opacity 0.3s ease';

        // Auto slide
        setInterval(nextSlide, 7000);
    }

    renderLandingEvents() {
        const grid = document.getElementById('landing-events-grid');
        if (!grid) return;

        const events = this.storage.getAllEvents().slice(0, 3); // Get up to 3 featured events

        if (events.length === 0) {
            grid.innerHTML = `
                <div class="empty-state-card glass-card">
                    <i class="fa-solid fa-calendar-xmark"></i>
                    <h3>No Events Available</h3>
                    <p>Check back later for exciting events!</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = events.map(event => {
            const available = this.storage.getAvailableSeats(event.id);
            const isFull = available === 0;

            return `
                <div class="event-card premium-card glass-card">
                    <div class="event-img-wrap">
                        <img src="https://picsum.photos/seed/${event.id}/400/200" alt="${event.title}" class="event-cover-img">
                        <span class="event-badge">${event.category}</span>
                    </div>
                    <div class="event-card-body">
                        <div class="event-title-zone">
                            <h3>${event.title}</h3>
                            <div class="event-date">
                                <i class="fa-regular fa-calendar-check"></i>
                                ${formatEventDateRange(event.date, event.endDate)} ${event.time ? ' | ' + event.time : ''}
                            </div>
                            <div class="event-location" style="font-size: 0.8rem; color: var(--text-muted); margin-top: 5px;">
                                <i class="fa-solid fa-location-dot"></i>
                                ${event.location || 'MNC University'}
                            </div>
                        </div>
                        <p class="event-description line-clamp">${event.description}</p>
                        <div class="event-meta">
                            <div class="seats-info">
                                <i class="fa-solid fa-user-group"></i>
                                <span class="${isFull ? 'seats-full' : 'seats-available'}">
                                    ${available} / ${event.seatLimit} seats left
                                </span>
                            </div>
                            <div class="registration-fee" style="font-weight: 600; color: var(--primary);">
                                <i class="fa-solid fa-indian-rupee-sign"></i> ${(event.amounts && event.amounts.student) || event.amount || 0}
                            </div>
                        </div>
                        <button class="btn btn-primary full-width btn-register premium-btn" onclick="document.getElementById('sign-in-btn').click();">
                            <i class="fa-solid fa-ticket"></i>
                            ${isFull ? 'Sign in to Join (Full)' : 'Sign In to Register'}
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }
}

// ADMIN CONTROLLER
class AdminController {
    constructor(storage, auth) {
        this.storage = storage;
        this.auth = auth;

        if (!this.auth.checkAuth('admin')) return;

        this.initUI();
    }

    initUI() {
        // Logout
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.auth.logout();
            });
        }

        // Load Statistics
        const statsEvents = document.getElementById('total-events');
        if (statsEvents || document.getElementById('total-reg-count')) this.updateStats();

        // Initialize Slider
        const heroImg = document.getElementById('hero-img');
        if (heroImg) this.initSlider();

        // Create Event Form
        const createForm = document.getElementById('create-event-form');
        if (createForm) {
            createForm.addEventListener('submit', (e) => {
                this.handleCreateEvent(e);
            });
        }

        // Edit Event Form
        const editForm = document.getElementById('edit-event-form');
        if (editForm) {
            editForm.addEventListener('submit', (e) => {
                this.handleEditEvent(e);
            });
        }

        // Close Modal
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => {
                const editModal = document.getElementById('edit-modal');
                if (editModal) editModal.classList.remove('active');
            });
        });

        // Registrations Page Filters
        const regEventFilter = document.getElementById('admin-event-filter');
        const regSubCatFilter = document.getElementById('admin-category-filter');
        const regSpecificFilter = document.getElementById('admin-specific-event-filter');

        [regEventFilter, regSubCatFilter, regSpecificFilter].forEach(filter => {
            if (filter) {
                filter.addEventListener('change', () => this.renderRegistrations());
            }
        });

        // Dashboard/Global Event Filter (if still exists)
        const globalEventFilter = document.getElementById('event-filter');
        if (globalEventFilter) {
            globalEventFilter.addEventListener('change', (e) => this.renderRegistrations(e.target.value));
        }

        // Event Delegation for Edit/Delete
        const eventsTable = document.getElementById('events-table-body');
        if (eventsTable) {
            eventsTable.addEventListener('click', (e) => {
                const editBtn = e.target.closest('.btn-edit');
                const deleteBtn = e.target.closest('.btn-delete');

                if (editBtn) {
                    const id = editBtn.dataset.id;
                    this.openEditModal(id);
                } else if (deleteBtn) {
                    const id = deleteBtn.dataset.id;
                    this.deleteEvent(id);
                }
            });
        }

        // Initial Render
        if (eventsTable) this.renderEvents();
        const regsTable = document.getElementById('registrations-table-body') || document.getElementById('admin-registrations-tbody');
        if (regsTable) this.renderRegistrations();

        // Populate any event filters present on the page
        this.populateEventFilter();
    }

    updateStats() {
        if (document.getElementById('total-events')) {
            document.getElementById('total-events').textContent = this.storage.getAllEvents().length;
        }
        if (document.getElementById('total-registrations')) {
            document.getElementById('total-registrations').textContent = this.storage.getTotalRegistrations();
        }
        if (document.getElementById('total-reg-count')) {
            document.getElementById('total-reg-count').textContent = this.storage.getTotalRegistrations();
        }
        if (document.getElementById('active-events-count')) {
            document.getElementById('active-events-count').textContent = this.storage.getAllEvents().length;
        }

        const popular = this.storage.getMostPopularEvent();
        if (document.getElementById('popular-event')) {
            document.getElementById('popular-event').textContent = popular ? popular.title : '-';
        }
    }

    handleCreateEvent(e) {
        e.preventDefault();

        const imgInput = document.getElementById('event-image');
        const timeInput = document.getElementById('event-time');
        const locationInput = document.getElementById('event-location');
        const endDateInput = document.getElementById('event-end-date');
        const amtStudent = document.getElementById('amount-student');
        const amtFaculty = document.getElementById('amount-faculty');
        const amtExternal = document.getElementById('amount-external');
        const amtSponsor = document.getElementById('amount-sponsor');

        const validationMsg = document.getElementById('validation-msg');
        const form = e.target;

        // Check if all required fields are filled
        const requiredFields = form.querySelectorAll('[required]');
        let allFilled = true;
        requiredFields.forEach(field => {
            if (!field.value || field.value.trim() === '') {
                allFilled = false;
            }
        });

        if (!allFilled) {
            if (validationMsg) validationMsg.style.display = 'block';
            window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll up to see missing fields
            return;
        }

        // If all filled, hide message and proceed
        if (validationMsg) validationMsg.style.display = 'none';

        const event = {
            title: document.getElementById('event-title').value,
            description: document.getElementById('event-description').value,
            date: document.getElementById('event-date').value,
            endDate: endDateInput ? endDateInput.value : document.getElementById('event-date').value,
            category: document.getElementById('event-category').value,
            amounts: {
                student: amtStudent ? Number.parseFloat(amtStudent.value) : 0,
                faculty: amtFaculty ? Number.parseFloat(amtFaculty.value) : 0,
                external: amtExternal ? Number.parseFloat(amtExternal.value) : 0,
                sponsor: amtSponsor ? Number.parseFloat(amtSponsor.value) : 0
            },
            seatLimit: Number.parseInt(document.getElementById('event-seats').value),
            img: imgInput ? imgInput.value : '',
            time: timeInput ? timeInput.value : '',
            location: locationInput ? locationInput.value : ''
        };

        this.storage.createEvent(event);
        showToast('Event created successfully!');

        // Redirect to dashboard after a short delay
        setTimeout(() => {
            window.location.href = 'admin-dashboard.html';
        }, 1200);

        e.target.reset();
        if (document.getElementById('events-table-body')) this.renderEvents();
        if (document.getElementById('total-events')) this.updateStats();
        this.populateEventFilter();
    }

    renderEvents() {
        const tbody = document.getElementById('events-table-body');
        if (!tbody) return;

        const events = this.storage.getAllEvents();

        if (events.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No events created yet</td></tr>';
            return;
        }

        tbody.innerHTML = events.map(event => {
            const registered = this.storage.getRegistrations(event.id).length;
            const available = event.seatLimit - registered;

            return `
                <tr>
                    <td><strong>${event.title}</strong></td>
                    <td><span class="event-category">${event.category}</span></td>
                    <td>${formatEventDateRange(event.date, event.endDate)}</td>
                    <td>₹ ${(event.amounts && event.amounts.student) || 0}</td>
                    <td>${event.seatLimit}</td>
                    <td>
                        <span class="${available > 0 ? 'seats-available' : 'seats-full'}">
                            ${registered} / ${event.seatLimit}
                        </span>
                    </td>
                    <td class="table-actions">
                        <button class="btn-icon btn-edit" data-id="${event.id}">
                            <i class="fa-solid fa-edit"></i>
                        </button>
                        <button class="btn-icon danger btn-delete" data-id="${event.id}">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    openEditModal(id) {
        const event = this.storage.getEventById(id);
        if (!event) return;

        document.getElementById('edit-event-id').value = event.id;
        document.getElementById('edit-title').value = event.title;
        document.getElementById('edit-category').value = event.category;
        document.getElementById('edit-date').value = event.date;
        document.getElementById('edit-seats').value = event.seatLimit;
        document.getElementById('edit-description').value = event.description;

        const timeField = document.getElementById('edit-time');
        const locField = document.getElementById('edit-location');
        const endDateField = document.getElementById('edit-end-date');
        const amtStudentField = document.getElementById('edit-amount-student');
        const amtFacultyField = document.getElementById('edit-amount-faculty');
        const amtExternalField = document.getElementById('edit-amount-external');
        const amtSponsorField = document.getElementById('edit-amount-sponsor');

        if (timeField) timeField.value = event.time || '';
        if (locField) locField.value = event.location || '';
        if (endDateField) endDateField.value = event.endDate || event.date;

        if (event.amounts) {
            if (amtStudentField) amtStudentField.value = event.amounts.student || 0;
            if (amtFacultyField) amtFacultyField.value = event.amounts.faculty || 0;
            if (amtExternalField) amtExternalField.value = event.amounts.external || 0;
            if (amtSponsorField) amtSponsorField.value = event.amounts.sponsor || 0;
        } else if (event.amount) {
            // Fallback for old data
            if (amtStudentField) amtStudentField.value = event.amount;
            if (amtFacultyField) amtFacultyField.value = event.amount;
            if (amtExternalField) amtExternalField.value = event.amount;
            if (amtSponsorField) amtSponsorField.value = event.amount;
        }

        document.getElementById('edit-modal').classList.add('active');
    }

    handleEditEvent(e) {
        e.preventDefault();

        const id = document.getElementById('edit-event-id').value;
        const timeField = document.getElementById('edit-time');
        const locField = document.getElementById('edit-location');

        const updates = {
            title: document.getElementById('edit-title').value,
            description: document.getElementById('edit-description').value,
            date: document.getElementById('edit-date').value,
            endDate: document.getElementById('edit-end-date') ? document.getElementById('edit-end-date').value : document.getElementById('edit-date').value,
            category: document.getElementById('edit-category').value,
            amounts: {
                student: document.getElementById('edit-amount-student') ? Number.parseFloat(document.getElementById('edit-amount-student').value) : 0,
                faculty: document.getElementById('edit-amount-faculty') ? Number.parseFloat(document.getElementById('edit-amount-faculty').value) : 0,
                external: document.getElementById('edit-amount-external') ? Number.parseFloat(document.getElementById('edit-amount-external').value) : 0,
                sponsor: document.getElementById('edit-amount-sponsor') ? Number.parseFloat(document.getElementById('edit-amount-sponsor').value) : 0
            },
            seatLimit: Number.parseInt(document.getElementById('edit-seats').value),
            time: timeField ? timeField.value : '',
            location: locField ? locField.value : ''
        };

        this.storage.updateEvent(id, updates);
        showToast('Event updated successfully!');

        document.getElementById('edit-modal').classList.remove('active');
        this.renderEvents();
        this.updateStats();
        this.populateEventFilter();
    }

    deleteEvent(id) {
        if (confirm('Are you sure you want to delete this event? All registrations will be lost.')) {
            this.storage.deleteEvent(id);
            showToast('Event deleted successfully!');
            this.renderEvents();
            this.updateStats();
            this.populateEventFilter();
            this.renderRegistrations();
        }
    }

    populateEventFilter() {
        const specificFilter = document.getElementById('admin-specific-event-filter');
        const dashboardFilter = document.getElementById('event-filter');
        const events = this.storage.getAllEvents();

        if (specificFilter) {
            specificFilter.innerHTML = '<option value="">Specific Event</option>' +
                events.map(e => `<option value="${e.id}">${e.title}</option>`).join('');
        }

        if (dashboardFilter) {
            dashboardFilter.innerHTML = '<option value="">All Events</option>' +
                events.map(e => `<option value="${e.id}">${e.title}</option>`).join('');
        }
    }

    renderRegistrations() {
        const tbody = document.getElementById('registrations-table-body') || document.getElementById('admin-registrations-tbody');
        if (!tbody) return;

        const subCatFilter = document.getElementById('admin-category-filter');
        const eventCategoryFilter = document.getElementById('admin-event-filter');
        const specificEventFilter = document.getElementById('admin-specific-event-filter');

        const subCatValue = subCatFilter ? subCatFilter.value : '';
        const eventCategoryValue = eventCategoryFilter ? eventCategoryFilter.value : '';
        const specificEventId = specificEventFilter ? specificEventFilter.value : '';

        // Try to get user profiles for full name matching
        const userProfile = JSON.parse(localStorage.getItem('festPortal_userProfile')) || {};

        let registrations = this.storage.getRegistrations();

        // Multi-filtering logic
        if (specificEventId) {
            registrations = registrations.filter(r => r.eventId === specificEventId);
        }

        if (eventCategoryValue) {
            registrations = registrations.filter(r => {
                const event = this.storage.getEventById(r.eventId);
                const actualCategory = event ? event.category : (r.eventCategory || '');
                return actualCategory === eventCategoryValue;
            });
        }

        if (subCatValue) {
            registrations = registrations.filter(r => {
                const regSubCat = (r.department || 'student').toLowerCase();
                return regSubCat === subCatValue.toLowerCase();
            });
        }

        if (registrations.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No registrations match your filters</td></tr>';
            return;
        }

        tbody.innerHTML = registrations.map(reg => {
            // Robust event lookup: try ID first, then Title if ID is missing or not found
            let event = this.storage.getEventById(reg.eventId);
            if (!event && reg.eventTitle) {
                event = this.storage.getAllEvents().find(e => e.title === reg.eventTitle);
            }

            const subCategory = reg.department || 'Student';
            const badgeClass = `badge-${subCategory.toLowerCase()}`;

            // Priority: stored studentName, then profile fullName if emails match
            let displayName = reg.studentName;
            if (userProfile.email && userProfile.email.toLowerCase() === reg.email.toLowerCase()) {
                displayName = userProfile.fullName || displayName;
            }

            const displayEventTitle = event ? event.title : (reg.eventTitle || 'Deleted Event');
            const displayEventCategory = event ? event.category : (reg.eventCategory || 'N/A');

            return `
                <tr>
                    <td><code style="background: rgba(0,0,0,0.05); padding: 2px 6px; border-radius: 4px; font-size: 0.85rem;">${reg.id}</code></td>
                    <td><strong>${displayName}</strong></td>
                    <td>${reg.email}</td>
                    <td>${displayEventTitle}</td>
                    <td><span style="padding: 4px 10px; background: rgba(0,0,0,0.05); border-radius: 6px; font-size: 0.8rem;">${displayEventCategory}</span></td>
                    <td><span class="sub-cat-badge ${badgeClass}">${subCategory}</span></td>
                    <td>${formatDate(reg.registeredAt)}</td>
                </tr>
            `;
        }).join('');
    }

    initSlider() {
        const slides = [
            {
                img: 'https://www.collegechalo.com/news/wp-content/uploads/2021/09/TamilNaduAgriUniver.jpg',
                title: 'Welcome Back, Overseer',
                subtitle: 'Manage your campus fests, track student engagement, and coordinate upcoming technical and cultural events with ease.'
            },
            {
                img: 'https://media.istockphoto.com/id/1307457287/photo/group-of-happy-students-looking-at-exam-results-while-standing-at-university-hallway.jpg?s=612x612&w=0&k=20&c=yIdSjLDNZaCOpKtvsK-UlI2ZYcN5r2heWp4vJtj9aVU=',
                title: 'Campus Leadership Hub',
                subtitle: 'You are viewing the centralized administrative portal. Monitor real-time registrations and event performance across all departments.'
            },
            {
                img: 'https://media.istockphoto.com/id/1913125761/photo/silhouettes-of-people-dancing-and-rising-hands-at-open-air-summer-festival.jpg?s=612x612&w=0&k=20&c=HqEoqMCPEyOR4uhOnc03sDONY267HJqwXcqTMZjqqPw=',
                title: 'Strategic Coordination',
                subtitle: 'Optimize student participation and manage event capacities effectively using our advanced administrative toolkit.'
            }
        ];

        let currentSlide = 0;
        const heroImg = document.getElementById('hero-img');
        const heroTitle = document.getElementById('hero-title');
        const heroSubtitle = document.getElementById('hero-subtitle');
        const dots = document.querySelectorAll('#hero-dots .dot');
        const prevBtn = document.getElementById('hero-prev');
        const nextBtn = document.getElementById('hero-next');

        if (!heroImg) return;

        const updateSlide = (index) => {
            currentSlide = index;

            // Fade out
            heroImg.style.opacity = 0;
            heroTitle.style.opacity = 0;
            heroSubtitle.style.opacity = 0;

            setTimeout(() => {
                heroImg.src = slides[currentSlide].img;
                heroTitle.textContent = slides[currentSlide].title;
                heroSubtitle.textContent = slides[currentSlide].subtitle;

                // Update dots
                if (dots.length > 0) {
                    dots.forEach((dot, i) => {
                        dot.classList.toggle('active', i === currentSlide);
                    });
                }

                // Fade in
                heroImg.style.opacity = 1;
                heroTitle.style.opacity = 1;
                heroSubtitle.style.opacity = 1;
            }, 300);
        };

        if (nextBtn) nextBtn.addEventListener('click', () => updateSlide((currentSlide + 1) % slides.length));
        if (prevBtn) prevBtn.addEventListener('click', () => updateSlide((currentSlide - 1 + slides.length) % slides.length));

        dots.forEach((dot, i) => {
            dot.addEventListener('click', () => updateSlide(i));
        });

        // Setup transitions
        heroImg.style.transition = 'opacity 0.3s ease';
        heroTitle.style.transition = 'opacity 0.3s ease';
        heroSubtitle.style.transition = 'opacity 0.3s ease';

        // Auto transition
        setInterval(() => {
            updateSlide((currentSlide + 1) % slides.length);
        }, 8000);
    }
}


// STUDENT CONTROLLER
class StudentController {
    constructor(storage, auth) {
        this.storage = storage;
        this.auth = auth;

        if (!this.auth.checkAuth('student')) return;

        this.currentEmail = null;
        this.initUI();
    }

    initUI() {
        // Logout
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            this.auth.logout();
        });

        // Search and Filter
        const searchEvents = document.getElementById('search-events');
        if (searchEvents) searchEvents.addEventListener('input', (e) => {
            const catFilter = document.getElementById('category-filter');
            this.renderEvents(e.target.value, catFilter ? catFilter.value : '');
        });

        const categoryFilter = document.getElementById('category-filter');
        if (categoryFilter) categoryFilter.addEventListener('change', (e) => {
            const sEvents = document.getElementById('search-events');
            this.renderEvents(sEvents ? sEvents.value : '', e.target.value);
        });

        // Registration Form
        const regForm = document.getElementById('registration-form');
        if (regForm) regForm.addEventListener('submit', (e) => {
            this.handleRegistration(e);
        });

        // My Registrations Button
        const myRegBtn = document.getElementById('my-registrations-btn');
        if (myRegBtn) myRegBtn.addEventListener('click', () => {
            this.showMyRegistrations();
        });

        // Close Modals
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
            });
        });

        // Event Delegation for Register Buttons
        const eventsGrid = document.getElementById('events-grid');
        if (eventsGrid) {
            eventsGrid.addEventListener('click', (e) => {
                const registerBtn = e.target.closest('.btn-register');
                if (registerBtn) {
                    const id = registerBtn.dataset.id;
                    this.openRegistrationModal(id);
                }
            });
        }

        // Initial Render
        this.renderEvents();
    }

    renderEvents(searchQuery = '', categoryFilter = '') {
        const grid = document.getElementById('events-grid');
        if (!grid) return;

        let events = this.storage.getAllEvents();

        // Apply Filters
        if (searchQuery) {
            events = events.filter(e =>
                e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                e.description.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        if (categoryFilter) {
            events = events.filter(e => e.category === categoryFilter);
        }

        if (events.length === 0) {
            grid.innerHTML = `
                <div class="empty-state-card glass-card">
                    <i class="fa-solid fa-calendar-xmark"></i>
                    <h3>No Events Found</h3>
                    <p>Try adjusting your search or filters</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = events.map(event => {
            const available = this.storage.getAvailableSeats(event.id);
            const isFull = available === 0;

            return `
                <div class="event-card premium-card glass-card" onclick="window.location.href='event-details.html?id=${event.id}'" style="cursor:pointer;">
                    <div class="event-img-wrap">
                        <img src="${event.img || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80'}" alt="${event.title}" class="event-cover-img">
                        <span class="event-badge">${event.category}</span>
                    </div>
                    <div class="event-card-body">
                        <div class="event-title-zone">
                            <h3>${event.title}</h3>
                            <div class="event-date">
                                <i class="fa-regular fa-calendar-check"></i>
                                ${formatEventDateRange(event.date, event.endDate)} ${event.time ? ' | ' + event.time : ''}
                            </div>
                            <div class="event-location" style="font-size: 0.8rem; color: var(--text-muted); margin-top: 5px;">
                                <i class="fa-solid fa-location-dot"></i>
                                ${event.location || 'MNC University'}
                            </div>
                        </div>
                        <p class="event-description line-clamp">${event.description}</p>
                        <div class="event-meta">
                            <div class="seats-info">
                                <i class="fa-solid fa-user-group"></i>
                                <span class="${isFull ? 'seats-full' : 'seats-available'}">
                                    ${available} / ${event.seatLimit} seats left
                                </span>
                            </div>
                            <div class="registration-fee" style="font-weight: 600; color: var(--primary);">
                                <i class="fa-solid fa-indian-rupee-sign"></i> ${(event.amounts && event.amounts.student) || event.amount || 0}
                            </div>
                        </div>
                        <button class="btn btn-primary full-width btn-register premium-btn" data-id="${event.id}" ${isFull ? 'disabled' : ''}>
                            <i class="fa-solid fa-ticket"></i>
                            ${isFull ? 'Sold Out' : 'Register Now'}
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    openRegistrationModal(id) {
        const event = this.storage.getEventById(id);
        if (!event) return;

        const available = this.storage.getAvailableSeats(id);
        if (available === 0) {
            showToast('Sorry, this event is full!', 'error');
            return;
        }

        document.getElementById('reg-event-id').value = id;
        document.getElementById('modal-event-info').innerHTML = `
            <h4>${event.title}</h4>
            <p><i class="fa-solid fa-calendar"></i> ${formatEventDateRange(event.date, event.endDate)} | <i class="fa-solid fa-users"></i> ${available} seats left</p>
        `;

        document.getElementById('registration-error').textContent = '';
        document.getElementById('registration-form').reset();
        document.getElementById('reg-event-id').value = id;

        document.getElementById('registration-modal').classList.add('active');
    }

    handleRegistration(e) {
        e.preventDefault();

        const eventId = document.getElementById('reg-event-id').value;
        const name = document.getElementById('student-name').value;
        const email = document.getElementById('student-email').value;
        const department = document.getElementById('student-department').value;

        // Check for duplicates
        if (this.storage.checkDuplicate(email, eventId)) {
            document.getElementById('registration-error').textContent =
                'You have already registered for this event!';
            return;
        }

        // Check availability
        if (this.storage.getAvailableSeats(eventId) === 0) {
            document.getElementById('registration-error').textContent =
                'Sorry, this event is now full!';
            return;
        }

        // Register
        const event = this.storage.getEventById(eventId);
        const registration = {
            eventId,
            eventTitle: event ? event.title : 'Deleted Event',
            eventCategory: event ? event.category : 'N/A',
            studentName: name,
            email,
            department
        };

        this.storage.registerStudent(registration);
        this.currentEmail = email;

        // Close registration modal and show ticket
        document.getElementById('registration-modal').classList.remove('active');
        this.showTicket(eventId, registration);
        this.renderEvents();
    }

    showTicket(eventId, registration) {
        const event = this.storage.getEventById(eventId);
        if (!event) return;

        document.getElementById('ticket-details').innerHTML = `
            <div class="ticket-detail">
                <strong>Event:</strong>
                <span>${event.title}</span>
            </div>
            <div class="ticket-detail">
                <strong>Student:</strong>
                <span>${registration.studentName}</span>
            </div>
            <div class="ticket-detail">
                <strong>Email:</strong>
                <span>${registration.email}</span>
            </div>
            <div class="ticket-detail">
                <strong>Department:</strong>
                <span>${registration.department}</span>
            </div>
            <div class="ticket-detail">
                <strong>Date:</strong>
                <span>${formatEventDateRange(event.date, event.endDate)}</span>
            </div>
            <div class="ticket-detail">
                <strong>Category:</strong>
                <span>${event.category}</span>
            </div>
        `;

        document.getElementById('ticket-modal').classList.add('active');
        showToast('Registration successful!');
    }

    showMyRegistrations() {
        if (!this.currentEmail) {
            const email = prompt('Enter your email to view your registrations:');
            if (!email) return;
            this.currentEmail = email;
        }

        const registrations = this.storage.getStudentRegistrations(this.currentEmail);
        const listDiv = document.getElementById('my-registrations-list');

        if (registrations.length === 0) {
            listDiv.innerHTML = `
                <div class="empty-state-card glass-card">
                    <i class="fa-solid fa-inbox"></i>
                    <h3>No Registrations Found</h3>
                    <p>You haven't registered for any events yet</p>
                </div>
            `;
        } else {
            listDiv.innerHTML = registrations.map(reg => {
                const event = this.storage.getEventById(reg.eventId);
                return `
                    <div class="registration-item">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                            <h4>${event ? event.title : 'Deleted Event'}</h4>
                            <span style="font-family: monospace; font-size: 0.75rem; color: #c9351e; background: rgba(201, 53, 30, 0.1); padding: 2px 6px; border-radius: 4px;">ID: ${reg.id}</span>
                        </div>
                        <p><i class="fa-solid fa-calendar"></i> ${event ? formatEventDateRange(event.date, event.endDate) : 'N/A'}</p>
                        <p><i class="fa-solid fa-tag"></i> ${event ? event.category : 'N/A'}</p>
                        <p><i class="fa-solid fa-clock"></i> Registered on ${formatDate(reg.registeredAt)}</p>
                    </div>
                `;
            }).join('');
        }

        document.getElementById('my-registrations-modal').classList.add('active');
    }
}

// ===== INITIALIZATION =====
const storage = new StorageService();
const auth = new AuthManager();

// Detect current page and initialize appropriate controller
const path = globalThis.location.pathname;

if (path.includes('admin-dashboard.html') || path.includes('create-event.html') || path.includes('admin-registrations.html')) {
    new AdminController(storage, auth);
} else if (path.includes('student-portal.html')) {
    new StudentController(storage, auth);
} else if (path.includes('index.html') || path === '/' || path === '') {
    new LoginController(storage, auth);
}

// Global Terms & Privacy logic
document.addEventListener('DOMContentLoaded', () => {
    const termsLink = document.getElementById('terms-link');
    const privacyLink = document.getElementById('privacy-link');
    const termsModal = document.getElementById('terms-modal');
    const closeTerms = document.getElementById('close-terms-modal');
    const acceptTerms = document.getElementById('accept-terms-btn');
    const termsTitle = document.getElementById('terms-title');
    const termsBody = document.getElementById('terms-body');

    const openTermsModal = (title, content) => {
        if (!termsModal) return;
        if (termsTitle) termsTitle.textContent = title;
        if (termsBody) termsBody.innerHTML = content;
        termsModal.classList.add('active');
    };

    const closeTermsModalFunc = () => {
        if (termsModal) termsModal.classList.remove('active');
    };

    if (termsLink) {
        termsLink.addEventListener('click', (e) => {
            e.preventDefault();
            openTermsModal('Terms of Service', `
                <strong>1. Acceptance of Terms</strong><br>
                By registering for events through the MNC Events Portal, you agree to comply with and be bound by these Terms of Service. If you do not agree, please do not use the application.<br><br>
                
                <strong>2. User Accounts</strong><br>
                You are responsible for maintaining the confidentiality of your account credentials. All activities occurring under your account are your responsibility.<br><br>
                
                <strong>3. Event Registration</strong><br>
                Registrations are subject to availability and organizer approval. MNC reserves the right to cancel or modify events at any time without prior notice.<br><br>
                
                <strong>4. Code of Conduct</strong><br>
                Users must behave respectfully. Harassment, abuse, or any violation of campus regulations will lead to immediate suspension of your portal access.
            `);
        });
    }

    if (privacyLink) {
        privacyLink.addEventListener('click', (e) => {
            e.preventDefault();
            openTermsModal('Privacy Policy', `
                <strong>1. Information Collection</strong><br>
                We collect personal information such as your name, email address, student ID, and registration history when you use the MNC Events Portal.<br><br>
                
                <strong>2. Usage of Data</strong><br>
                Your data is strictly used for event management, sending updates, and improving campus services. We do not sell your personal data to third parties.<br><br>
                
                <strong>3. Data Security</strong><br>
                MNC implements security measures to protect your information against unauthorized access, alteration, or destruction.<br><br>
                
                <strong>4. Consent</strong><br>
                By using this portal, you consent to the storage and processing of your personal information as outlined in this policy.
            `);
        });
    }

    const navEvents = document.getElementById('nav-events');
    const navAbout = document.getElementById('nav-about');
    const navServices = document.getElementById('nav-services');

    if (navEvents) {
        navEvents.addEventListener('click', (e) => {
            e.preventDefault();
            const session = auth.getSession();
            if (session && session.role === 'student') {
                globalThis.location.href = 'events.html';
            } else if (session && session.role === 'admin') {
                globalThis.location.href = 'admin-dashboard.html';
            } else {
                const loginModal = document.getElementById('login-modal');
                if (loginModal) {
                    loginModal.classList.add('active');
                }
            }
        });
    }

    if (navAbout) {
        navAbout.addEventListener('click', (e) => {
            e.preventDefault();
            openTermsModal('About MNC Events', `
                <div style="padding: 10px 0;">
                    <h3 style="color: #fff; margin-bottom: 10px; font-size: 1.2rem;">MNC University</h3>
                    <p style="margin-bottom: 20px;">Established in 1995, MNC University is a premier institution focused on holistic development, cutting-edge research, and academic excellence.</p>
                    <h3 style="color: #fff; margin-bottom: 10px; font-size: 1.2rem;">Events & Fests</h3>
                    <p style="margin-bottom: 20px;">We host a variety of events throughout the year, from technical hackathons to cultural spectacles, bridging the gap between learning and sheer fun. Our annual fest, "MNC Prime", draws thousands of participants nationwide.</p>
                    <h3 style="color: #fff; margin-bottom: 10px; font-size: 1.2rem;">About This Portal</h3>
                    <p>This Registration Portal is designed to streamline event discovery and participation. Built by students, for students, it offers a seamless way to register, view ticket details, and discover what's happening on campus.</p>
                </div>
            `);
        });
    }

    if (navServices) {
        navServices.addEventListener('click', (e) => {
            e.preventDefault();
            openTermsModal('Our Services', `
                <div style="padding: 10px 0;">
                    <ul style="list-style-type: none; padding: 0;">
                        <li style="margin-bottom: 15px;"><i class="fa-solid fa-check" style="color: var(--primary); margin-right: 10px;"></i> <strong>Event Registration:</strong> Quick and easy online event sign-ups.</li>
                        <li style="margin-bottom: 15px;"><i class="fa-solid fa-check" style="color: var(--primary); margin-right: 10px;"></i> <strong>E-Ticketing:</strong> Instant digital tickets with seat allocation info.</li>
                        <li style="margin-bottom: 15px;"><i class="fa-solid fa-check" style="color: var(--primary); margin-right: 10px;"></i> <strong>Personalized Dashboard:</strong> Track your upcoming and past events efficiently.</li>
                        <li style="margin-bottom: 15px;"><i class="fa-solid fa-check" style="color: var(--primary); margin-right: 10px;"></i> <strong>Admin Tools:</strong> Dashboard for administrators to manage and track event metrics.</li>
                        <li><i class="fa-solid fa-check" style="color: var(--primary); margin-right: 10px;"></i> <strong>Student Support:</strong> Dedicated helpdesk during fest season.</li>
                    </ul>
                </div>
            `);
        });
    }

    if (closeTerms) closeTerms.addEventListener('click', closeTermsModalFunc);
    if (acceptTerms) acceptTerms.addEventListener('click', closeTermsModalFunc);

    globalThis.addEventListener('click', (e) => {
        if (termsModal && e.target === termsModal) {
            termsModal.classList.remove('active');
        }
    });

    // Profile page specific - Image Upload
    const profileImgInput = document.getElementById('profile-img-upload');
    const profileAvatar = document.getElementById('profile-avatar');
    if (profileImgInput && profileAvatar) {
        profileImgInput.addEventListener('change', function (e) {
            if (e.target.files && e.target.files[0]) {
                const reader = new FileReader();
                reader.onload = function (evt) {
                    profileAvatar.src = evt.target.result;
                };
                reader.readAsDataURL(e.target.files[0]);
            }
        });
    }

    // Global Sync Logic
    const syncUI = () => {
        const profileData = JSON.parse(localStorage.getItem('festPortal_userProfile'));
        const sessionData = auth.getSession();

        if (sessionData && sessionData.role === 'student' && sessionData.email) {
            // Update email inputs
            const profileEmailInput = document.getElementById('profile-email-input');
            if (profileEmailInput) profileEmailInput.value = sessionData.email;

            const dropdownUserEmail = document.getElementById('dropdown-user-email');
            if (dropdownUserEmail) dropdownUserEmail.textContent = sessionData.email;
        }

        let avatarSrc = null;
        let initials = 'U';
        let displayName = 'User';

        // Check for Admin Session first if we are an admin
        if (sessionData && sessionData.role === 'admin') {
            displayName = localStorage.getItem(ADMIN_KEYS.NAME) || 'Administrator';
            avatarSrc = localStorage.getItem(ADMIN_KEYS.AVATAR);
            initials = displayName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);

            // Sync Admin header name if it exists
            const headerAdminName = document.getElementById('header-admin-name');
            if (headerAdminName) headerAdminName.textContent = displayName;
        } else if (profileData) {
            avatarSrc = profileData.avatar;
            initials = profileData.fullName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
            displayName = profileData.fullName;

            // Sync dropdown name
            const dropName = document.getElementById('dropdown-user-name');
            if (dropName) dropName.textContent = displayName;
        } else if (sessionData) {
            initials = sessionData.email.substring(0, 2).toUpperCase();
            displayName = sessionData.email.split('@')[0];
            const dropName = document.getElementById('dropdown-user-name');
            if (dropName) dropName.textContent = displayName;
        }

        const avatarSelectors = ['#user-profile-btn', '#user-avatar', '.user-avatar-circle', '.header-avatar', '#profile-avatar', '#header-admin-avatar'];
        avatarSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
                if (avatarSrc && avatarSrc.startsWith('data:image')) {
                    el.innerHTML = `<img src="${avatarSrc}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
                    el.style.padding = '0';
                    el.style.overflow = 'hidden';
                    el.style.backgroundImage = 'none'; // Clear any CSS background
                } else if (!el.id.includes('profile-avatar')) {
                    el.textContent = initials;
                    el.style.backgroundImage = 'none';
                    el.innerHTML = initials; // Ensure text is visible
                }
            });
        });
    };

    // Run sync on load and export for others
    syncUI();
    globalThis.syncPortalUI = syncUI;

    // Show login success if flag is set
    if (localStorage.getItem('festPortal_showLoginSuccess') === 'true') {
        setTimeout(() => {
            showToast('You have logged in successfully');
            localStorage.removeItem('festPortal_showLoginSuccess');
        }, 500);
    }

    // Header Profile Dropdown Logic (events.html)
    const userProfileBtn = document.getElementById('user-profile-btn');
    const profileDropdownMenu = document.getElementById('profile-dropdown-menu');
    if (userProfileBtn && profileDropdownMenu) {
        userProfileBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            profileDropdownMenu.style.display = profileDropdownMenu.style.display === 'flex' ? 'none' : 'flex';
        });

        globalThis.addEventListener('click', (e) => {
            if (!profileDropdownMenu.contains(e.target) && e.target !== userProfileBtn) {
                profileDropdownMenu.style.display = 'none';
            }
        });
    }

    // Events Page Search Logic
    const eventsSearchOpener = document.getElementById('events-search-opener');
    const eventsSearchOverlay = document.getElementById('events-search-overlay');
    const closeEventsSearch = document.getElementById('close-events-search');
    const eventsSearchInput = document.getElementById('events-search-input');
    const featureCards = document.querySelectorAll('.feature-event-card');

    const toggleSearchOverlay = () => {
        if (eventsSearchOverlay) {
            eventsSearchOverlay.classList.toggle('active');
            if (eventsSearchOverlay.classList.contains('active')) {
                eventsSearchInput.focus();
            }
        }
    };

    if (eventsSearchOpener) eventsSearchOpener.addEventListener('click', toggleSearchOverlay);
    if (closeEventsSearch) closeEventsSearch.addEventListener('click', toggleSearchOverlay);

    const filterEvents = (query) => {
        const lowerQuery = query.toLowerCase().trim();
        featureCards.forEach(card => {
            const innerText = card.innerText.toLowerCase();
            if (innerText.includes(lowerQuery)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    };

    if (eventsSearchInput) {
        eventsSearchInput.addEventListener('input', (e) => {
            filterEvents(e.target.value);
        });
    }

    // Check for search query parameter on load
    if (globalThis.location.pathname.includes('events.html') && globalThis.location.search.includes('search=')) {
        const urlParams = new URLSearchParams(globalThis.location.search);
        const searchQuery = urlParams.get('search');
        if (searchQuery && eventsSearchOverlay) {
            eventsSearchOverlay.classList.add('active');
            eventsSearchInput.value = searchQuery;
            filterEvents(searchQuery);
        }
    }

    // Navigate to Event Details Page
    if (featureCards) {
        featureCards.forEach(card => {
            card.addEventListener('click', () => {
                const img = card.querySelector('img').src;
                const badge = card.querySelector('.event-type-badge').textContent;
                const title = card.querySelector('h3').textContent;
                const dateMeta = card.querySelector('.event-meta-info span').textContent;

                const queryParams = new URLSearchParams({
                    img: img,
                    category: badge,
                    title: title,
                    date: dateMeta
                });

                globalThis.location.href = `event-details.html?${queryParams.toString()}`;
            });
        });
    }

    // Populate Event Details Page
    if (globalThis.location.pathname.includes('event-details.html')) {
        const urlParams = new URLSearchParams(globalThis.location.search);

        const img = urlParams.get('img');
        const title = urlParams.get('title');
        const category = urlParams.get('category');
        const date = urlParams.get('date');
        const id = urlParams.get('id');

        let eventDetails = null;
        if (id) {
            eventDetails = storage.getEventById(id);
        }

        if (title || (eventDetails && eventDetails.title)) {
            const finalTitle = title || eventDetails.title;
            document.getElementById('details-title').textContent = finalTitle;
            document.getElementById('details-desc-title').textContent = finalTitle;
        }
        if (img || (eventDetails && eventDetails.img)) {
            document.getElementById('details-img').src = img || eventDetails.img;
        }
        if (category || (eventDetails && eventDetails.category)) {
            document.getElementById('details-category').textContent = category || eventDetails.category;
        }
        if (date || (eventDetails && eventDetails.date)) {
            const displayDate = eventDetails ? formatEventDateRange(eventDetails.date, eventDetails.endDate) : date;
            document.getElementById('details-date').textContent = displayDate;
        }

        if (eventDetails) {
            const available = storage.getAvailableSeats(eventDetails.id);
            const seatsEl = document.getElementById('details-seats');
            if (seatsEl) {
                seatsEl.textContent = `${available}/${eventDetails.seatLimit} seats remaining`;
                if (available === 0) {
                    seatsEl.style.color = '#ef4444';
                    const regBtn = document.getElementById('details-register-btn');
                    if (regBtn) {
                        regBtn.textContent = 'Event Full';
                        regBtn.disabled = true;
                        regBtn.style.background = '#6b7280';
                        regBtn.classList.remove('premium-btn');
                    }
                } else {
                    seatsEl.style.color = '#10b981';
                }
            }
        }


        // Populate detailed description if available
        if (eventDetails && eventDetails.description) {
            document.getElementById('details-desc-body').textContent = eventDetails.description;
        }

        // Check if student is already registered for this specific event
        const session = auth.getSession();
        if (session && session.role === 'student' && id) {
            if (storage.checkDuplicate(session.email, id)) {
                const regBtn = document.getElementById('details-register-btn');
                if (regBtn) {
                    regBtn.textContent = 'Already Registered';
                    regBtn.style.background = '#059669'; // Green success color
                    regBtn.disabled = true;
                    regBtn.classList.remove('premium-btn');
                }
            }
        }

        // Handle Register Now button & Side Panel
        const detailsRegBtn = document.getElementById('details-register-btn');
        const sidePanel = document.getElementById('register-side-panel');
        const sidePanelOverlay = document.getElementById('register-offcanvas-overlay');
        const closeSidePanelBtn = document.getElementById('close-side-panel');
        const proceedRegistrationBtn = document.getElementById('proceed-registration');

        const openSidePanel = () => {
            if (sidePanel && sidePanelOverlay) {
                const available = storage.getAvailableSeats(id);
                const panelSub = sidePanel.querySelector('.panel-header p');
                if (panelSub) {
                    panelSub.innerHTML = `Please select option. <span style="font-weight:700; color:#ea580c;">(${available}/${eventDetails ? eventDetails.seatLimit : '?'}) available</span>`;
                }
                sidePanelOverlay.classList.add('active');
                sidePanel.classList.add('active');
            }
        };

        const closeSidePanel = () => {
            if (sidePanel && sidePanelOverlay) {
                sidePanelOverlay.classList.remove('active');
                sidePanel.classList.remove('active');
            }
        };

        if (detailsRegBtn) detailsRegBtn.addEventListener('click', openSidePanel);
        if (closeSidePanelBtn) closeSidePanelBtn.addEventListener('click', closeSidePanel);
        if (sidePanelOverlay) sidePanelOverlay.addEventListener('click', closeSidePanel);

        const categorySelect = document.getElementById('event-category-select');
        const subCategorySelect = document.getElementById('event-subcategory-select');
        const totalContainer = document.getElementById('total-amount-container');
        const totalAmountDisplay = document.getElementById('display-total-amount');

        if (categorySelect) {
            const eventTitle = title || (eventDetails ? eventDetails.title : 'Event');
            const eventCategory = eventDetails ? eventDetails.category : 'Campus Event';

            let optionsHtml = `<option value="" disabled selected>Select category...</option>`;

            // Add both category and title as options
            if (eventCategory) {
                optionsHtml += `<option value="event_category" selected>${eventCategory}</option>`;
            }
            if (eventTitle && eventTitle !== eventCategory) {
                optionsHtml += `<option value="event_title">${eventTitle}</option>`;
            }

            categorySelect.innerHTML = optionsHtml;
        }

        const calculateTotal = () => {
            if (categorySelect && subCategorySelect && totalContainer && totalAmountDisplay) {
                if (categorySelect.value && subCategorySelect.value) {
                    let price = 0;
                    const subcat = subCategorySelect.value;
                    if (eventDetails && eventDetails.amounts) {
                        price = eventDetails.amounts[subcat] || 0;
                    } else {
                        // Fallback to multipliers
                        const basePrice = eventDetails ? (eventDetails.amount || 0) : 500;
                        price = basePrice;
                        if (subcat === 'student' && basePrice > 0) price = basePrice * 0.4;
                        else if (subcat === 'faculty') price = basePrice;
                        else if (subcat === 'external') price = basePrice * 2;
                        else if (subcat === 'sponsor') price = basePrice * 10;
                    }

                    totalAmountDisplay.textContent = `₹ ${price.toFixed(2)}`;
                    totalContainer.style.display = 'flex';
                } else {
                    totalContainer.style.display = 'none';
                }
            }
        };

        if (categorySelect) categorySelect.addEventListener('change', calculateTotal);
        if (subCategorySelect) subCategorySelect.addEventListener('change', calculateTotal);

        if (proceedRegistrationBtn) {
            proceedRegistrationBtn.addEventListener('click', () => {
                const session = auth.getSession();

                if (!categorySelect || !categorySelect.value || !subCategorySelect || !subCategorySelect.value) {
                    alert('Please select both a category and a sub-category first.');
                    return;
                }

                if (session && session.role === 'student') {
                    closeSidePanel();

                    const titleEl = document.getElementById('details-title');
                    const dateEl = document.getElementById('details-date');
                    const imgEl = document.getElementById('details-img');

                    let price = 0;
                    const subcat = subCategorySelect.value;
                    if (eventDetails && eventDetails.amounts) {
                        price = eventDetails.amounts[subcat] || 0;
                    } else {
                        const basePrice = eventDetails ? (eventDetails.amount || 0) : 500;
                        price = basePrice;
                        if (subcat === 'student' && basePrice > 0) price = basePrice * 0.4;
                        else if (subcat === 'faculty') price = basePrice;
                        else if (subcat === 'external') price = basePrice * 2;
                        else if (subcat === 'sponsor') price = basePrice * 10;
                    }

                    const checkoutData = {
                        title: titleEl ? titleEl.textContent : 'Event Name',
                        date: dateEl ? dateEl.textContent : 'TBD',
                        price: price,
                        img: imgEl ? imgEl.src : '',
                        category: categorySelect.options[categorySelect.selectedIndex].text,
                        subcategory: subCategorySelect.options[subCategorySelect.selectedIndex].text,
                        eventId: id || (eventDetails ? eventDetails.id : 'evt_1')
                    };

                    localStorage.setItem('checkoutData', JSON.stringify(checkoutData));
                    globalThis.location.href = 'checkout.html';
                } else if (session && session.role === 'admin') {
                    closeSidePanel();
                    alert('Admin registration is handled through the dashboard.');
                } else {
                    // Fallback if not logged in - let's show login or alert
                    alert('Please sign in first to complete registration.');
                    if (document.getElementById('login-modal')) {
                        closeSidePanel();
                        document.getElementById('login-modal').classList.add('active');
                    } else {
                        globalThis.location.href = 'index.html';
                    }
                }
            });
        }

        // Handle share button
        const shareBtn = document.querySelector('.btn-share');
        if (shareBtn) {
            shareBtn.addEventListener('click', () => {
                navigator.clipboard.writeText(globalThis.location.href);
                alert("Event link copied to clipboard!");
            });
        }
    }

    // Handle registration form flow
    const regModal = document.getElementById('registration-modal');
    if (regModal) {
        const closeBtn = regModal.querySelector('.close-modal');
        if (closeBtn) closeBtn.addEventListener('click', () => regModal.classList.remove('active'));
        globalThis.addEventListener('click', (e) => {
            if (e.target === regModal) regModal.classList.remove('active');
        });
    }

    const regForm = document.getElementById('registration-form');
    const ticketModal = document.getElementById('ticket-modal');
    if (ticketModal) {
        const closeTicketBtn = ticketModal.querySelector('.close-modal');
        if (closeTicketBtn) closeTicketBtn.addEventListener('click', () => ticketModal.classList.remove('active'));
    }

    if (regForm) {
        regForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (regModal) regModal.classList.remove('active');
            if (ticketModal) {
                ticketModal.classList.add('active');
                const details = document.getElementById('ticket-details');
                const name = document.getElementById('student-name').value;
                const titleEl = document.getElementById('details-title');

                if (details) {
                    details.innerHTML = `
                            <div style="text-align: left;">
                                <div style="margin-bottom: 15px; padding: 10px; background: rgba(0,0,0,0.02); border-left: 3px solid #ea580c; border-radius: 4px;">
                                    <strong>Event:</strong> <span>${titleEl ? titleEl.textContent : 'Event'}</span>
                                </div>
                                <div style="margin-bottom: 15px; padding: 10px; background: rgba(0,0,0,0.02); border-left: 3px solid #ea580c; border-radius: 4px;">
                                    <strong>Name:</strong> <span>${name || 'Student'}</span>
                                </div>
                                <div style="padding: 10px; background: rgba(0,0,0,0.02); border-left: 3px solid #ea580c; border-radius: 4px;">
                                    <strong>Ticket ID:</strong> <span style="font-weight:700; color:#ea580c;">MNC-${Math.floor(Math.random() * 90000) + 10000}</span>
                                </div>
                            </div>
                        `;
                }
            }
        });
    }

    /**
     * Public Events Logic (for events.html)
     */
    const publicEventsGrid = document.getElementById('public-events-grid');
    if (publicEventsGrid) {
        const renderPublicEvents = () => {
            const events = storage.getAllEvents();
            if (events.length === 0) {
                publicEventsGrid.innerHTML = `
                    <div class="empty-state-card glass-card">
                        <i class="fa-solid fa-calendar-xmark"></i>
                        <h3>No Events Published Yet</h3>
                        <p>Stay tuned for upcoming campus activities!</p>
                    </div>
                `;
                return;
            }

            publicEventsGrid.innerHTML = events.map(event => {
                const available = storage.getAvailableSeats(event.id);
                const isFull = available === 0;

                // Better Placeholder Logic based on category
                let placeholder = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80';
                if (event.category === 'Technical') placeholder = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80';
                else if (event.category === 'Cultural') placeholder = 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&q=80';
                else if (event.category === 'Sports') placeholder = 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=800&q=80';
                else if (event.category === 'Workshop') placeholder = 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80';

                return `
                    <div class="feature-event-card" onclick="window.location.href='event-details.html?id=${event.id}'">
                        <div class="event-img-banner">
                            <img src="${event.img || placeholder}" alt="${event.title}">
                        </div>
                        <div class="event-card-content">
                            <span class="event-type-badge event-badge-label">${event.category}</span>
                            <h3>${event.title}</h3>
                            <div class="event-meta-info">
                                <span><i class="fa-regular fa-calendar"></i> ${formatEventDateRange(event.date, event.endDate)} | ${event.time || ''}</span>
                                <span><i class="fa-solid fa-location-dot"></i> ${event.location || 'MNC University'}</span>
                                <span style="margin-top: 5px; color: ${isFull ? '#ef4444' : '#10b981'}; font-weight: 600;">
                                    <i class="fa-solid fa-users-viewfinder"></i> ${available}/${event.seatLimit} seats remaining
                                </span>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        };
        renderPublicEvents();
    }

    /**
     * Active Events Admin Page Logic (for active-events.html)
     */
    globalThis.initActiveEventsPage = () => {
        const activeEventsGrid = document.getElementById('active-events-grid');
        if (!activeEventsGrid) return;

        const renderActiveEvents = () => {
            const events = storage.getAllEvents();
            if (events.length === 0) {
                activeEventsGrid.innerHTML = `
                    <div class="empty-state-card glass-card">
                        <i class="fa-solid fa-calendar-xmark"></i>
                        <h3>No Published Events</h3>
                        <p>Use the "Launch Event" button to create one!</p>
                    </div>
                `;
                return;
            }

            activeEventsGrid.innerHTML = events.map(event => {
                const available = storage.getAvailableSeats(event.id);
                const isFull = available === 0;

                // Better Placeholder Logic
                let placeholder = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80';
                if (event.category === 'Technical') placeholder = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80';
                else if (event.category === 'Cultural') placeholder = 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&q=80';
                else if (event.category === 'Sports') placeholder = 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=800&q=80';
                else if (event.category === 'Workshop') placeholder = 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80';

                return `
                    <div class="feature-event-card" style="position: relative;">
                        <div class="admin-edit-overlay" style="flex-direction: column; gap: 10px;">
                            <button class="edit-badge" onclick="event.stopPropagation(); globalThis.openEditModalInActiveEvents('${event.id}')" style="border:none; cursor:pointer; width: 180px; justify-content: center;">
                                <i class="fa-solid fa-pencil"></i> Edit Event
                            </button>
                            <button class="edit-badge" onclick="event.stopPropagation(); if(confirm('Delete this event permanently?')) { storage.deleteEvent('${event.id}'); globalThis.initActiveEventsPage(); showToast('Event deleted successfully!', 'error'); }" style="border:none; cursor:pointer; background: #ef4444; width: 180px; justify-content: center;">
                                <i class="fa-solid fa-trash"></i> Delete Event
                            </button>
                        </div>
                        <div class="event-img-banner">
                            <img src="${event.img || placeholder}" alt="${event.title}">
                        </div>
                        <div class="event-card-content">
                            <span class="event-type-badge event-badge-label">${event.category}</span>
                            <h3>${event.title}</h3>
                            <div class="event-meta-info">
                                <span><i class="fa-regular fa-calendar"></i> ${formatEventDateRange(event.date, event.endDate)} | ${event.time || ''}</span>
                                <span><i class="fa-solid fa-location-dot"></i> ${event.location || 'MNC University'}</span>
                                <span style="margin-top: 5px; color: ${isFull ? '#ef4444' : '#10b981'}; font-weight: 600;">
                                    <i class="fa-solid fa-users-viewfinder"></i> ${available}/${event.seatLimit} seats remaining
                                </span>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        };

        globalThis.openEditModalInActiveEvents = (id) => {
            const event = storage.getEventById(id);
            if (!event) return;

            document.getElementById('edit-event-id').value = id;
            document.getElementById('edit-title').value = event.title;
            document.getElementById('edit-category').value = event.category;
            document.getElementById('edit-seats').value = event.seatLimit;
            document.getElementById('edit-date').value = event.date;
            document.getElementById('edit-end-date').value = event.endDate || event.date;
            document.getElementById('edit-time').value = event.time || '';
            document.getElementById('edit-location').value = event.location || '';
            document.getElementById('edit-image').value = event.img || '';
            document.getElementById('edit-description').value = event.description;

            if (event.amounts) {
                document.getElementById('edit-amount-student').value = event.amounts.student || 0;
                document.getElementById('edit-amount-faculty').value = event.amounts.faculty || 0;
                document.getElementById('edit-amount-external').value = event.amounts.external || 0;
                document.getElementById('edit-amount-sponsor').value = event.amounts.sponsor || 0;
            } else if (event.amount !== undefined) {
                document.getElementById('edit-amount-student').value = event.amount;
                document.getElementById('edit-amount-faculty').value = event.amount;
                document.getElementById('edit-amount-external').value = event.amount;
                document.getElementById('edit-amount-sponsor').value = event.amount;
            }

            document.getElementById('edit-modal').classList.add('active');
        };

        const editForm = document.getElementById('edit-event-form');
        if (editForm) {
            editForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const id = document.getElementById('edit-event-id').value;
                const updatedEvent = {
                    title: document.getElementById('edit-title').value,
                    category: document.getElementById('edit-category').value,
                    seatLimit: Number(document.getElementById('edit-seats').value),
                    date: document.getElementById('edit-date').value,
                    endDate: document.getElementById('edit-end-date').value,
                    time: document.getElementById('edit-time').value,
                    location: document.getElementById('edit-location').value,
                    img: document.getElementById('edit-image').value,
                    description: document.getElementById('edit-description').value,
                    amounts: {
                        student: Number(document.getElementById('edit-amount-student').value),
                        faculty: Number(document.getElementById('edit-amount-faculty').value),
                        external: Number(document.getElementById('edit-amount-external').value),
                        sponsor: Number(document.getElementById('edit-amount-sponsor').value)
                    }
                };

                storage.updateEvent(id, updatedEvent);
                showToast('Event updated successfully!');
                document.getElementById('edit-modal').classList.remove('active');
                renderActiveEvents();
            });
        }

        // Explicit close listener for the Admin Active Portal to ensure buttons work
        const modal = document.getElementById('edit-modal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target.closest('.close-modal') || e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        }

        renderActiveEvents();
    };

    // Global Sign Out Handler
    document.addEventListener('click', (e) => {
        const logoutBtn = e.target.closest('#logout-btn');
        if (logoutBtn) {
            e.preventDefault();
            auth.logout();
        }
    });

});
