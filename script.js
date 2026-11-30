// ============================================================
// ARP COFFEE BRANCH DATA
// Edit this array when adding/updating a branch.
// 1) Put the branch image in /assets/branches/
// 2) Add image: '/assets/branches/your-file.webp'
// 3) Add the Google Maps short link in mapUrl
// 4) When a branch detail page is ready, add its URL in detailsUrl
// See /BRANCH-UPDATE-GUIDE.md for a copy/paste example.
// ============================================================
// zh-Hant text lives in /assets/i18n/zh-hant.js (window.ARP_I18N); Thai stays the default.
const ARP_I18N = window.ARP_I18N || {};
const arpT = (key, thai) => (ARP_I18N.t && ARP_I18N.t[key]) || thai;

const ARP_BRANCHES = [
    {
        slug: 'sv-square-rama-9',
        name: 'SV Square พระราม 9',
        province: 'กรุงเทพมหานคร',
        description: 'ARP COFFEE ในพื้นที่พระราม 9 กรุงเทพมหานคร',
        image: '',
        mapUrl: 'https://maps.app.goo.gl/ceH6Q7BjBZvuNct18',
        detailsUrl: '',
        contactUrl: 'https://www.facebook.com/arpcoffee',
        contactLabel: 'ตรวจสอบข้อมูลล่าสุด'
    },
    {
        slug: 'phetchaburi-union-tower',
        name: 'ถนนเพชรบุรีตัดใหม่',
        province: 'กรุงเทพมหานคร',
        description: 'ARP COFFEE บริเวณ Union Tower ถนนเพชรบุรีตัดใหม่ กรุงเทพมหานคร',
        image: '',
        mapUrl: '',
        detailsUrl: '',
        contactUrl: 'https://www.facebook.com/arpcoffee',
        contactLabel: 'ตรวจสอบข้อมูลล่าสุด'
    },
    {
        slug: 'victory-monument',
        name: 'พื้นที่อนุสาวรีย์ชัยฯ',
        province: 'กรุงเทพมหานคร',
        description: 'ช่องทางบริการในพื้นที่อนุสาวรีย์ชัยฯ อาจแตกต่างกันตามช่วงเวลา กรุณาตรวจสอบก่อนเดินทางหรือสั่งซื้อ',
        image: '',
        mapUrl: 'https://maps.app.goo.gl/pqvSPBEEwTbaUfKs7',
        detailsUrl: '',
        contactUrl: 'https://lin.ee/732X6ey',
        contactLabel: 'สอบถามผ่าน LINE'
    },
    {
        slug: 'sap-bun-chai-samut-prakan',
        name: 'ซอยทรัพย์บุญชัย สมุทรปราการ',
        province: 'สมุทรปราการ',
        description: 'ARP COFFEE สาขาซอยทรัพย์บุญชัย จังหวัดสมุทรปราการ',
        image: '',
        mapUrl: 'https://maps.app.goo.gl/FPS2cpbKpvLCh9c1A',
        detailsUrl: '',
        contactUrl: 'https://www.facebook.com/arpcoffee',
        contactLabel: 'ตรวจสอบข้อมูลล่าสุด'
    }
];

document.addEventListener('DOMContentLoaded', () => {

    // --- Branch Cards (data-driven for easy Local SEO updates) ---
    const branchGrid = document.getElementById('branchGrid');
    if (branchGrid) {
        const escapeHtml = (value = '') => String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');

        branchGrid.innerHTML = ARP_BRANCHES.map(rawBranch => {
            const branch = Object.assign({}, rawBranch, (ARP_I18N.branches && ARP_I18N.branches[rawBranch.slug]) || {});
            const imageBlock = branch.image
                ? `<div class="branch-card-media"><img src="${escapeHtml(branch.image)}" alt="ARP COFFEE ${escapeHtml(branch.name)}" loading="lazy" decoding="async"></div>`
                : `<div class="branch-card-media branch-card-placeholder" aria-hidden="true"><i class="fas fa-location-dot"></i><span>ARP COFFEE</span></div>`;

            const actions = [];
            if (branch.detailsUrl) {
                actions.push(`<a class="branch-btn branch-btn-detail" href="${escapeHtml(branch.detailsUrl)}">${escapeHtml(arpT('branch.detail', 'ดูรายละเอียดสาขา'))}</a>`);
            }
            if (branch.mapUrl) {
                actions.push(`<a class="branch-btn branch-btn-map" href="${escapeHtml(branch.mapUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(arpT('branch.navAria', 'นำทางไป {name} ด้วย Google Maps').replace('{name}', branch.name))}"><i class="fas fa-location-arrow" aria-hidden="true"></i> ${escapeHtml(arpT('branch.nav', 'นำทาง'))}</a>`);
            }
            if (branch.contactUrl) {
                actions.push(`<a class="branch-btn branch-btn-contact" href="${escapeHtml(branch.contactUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(branch.contactLabel || arpT('branch.ask', 'สอบถามข้อมูล'))}</a>`);
            }

            return `
                <article class="seo-card location-card branch-card" data-branch="${escapeHtml(branch.slug)}">
                    ${imageBlock}
                    <div class="branch-card-body">
                        <p class="branch-province"><i class="fas fa-location-dot" aria-hidden="true"></i> ${escapeHtml(branch.province)}</p>
                        <h3>${escapeHtml(branch.name)}</h3>
                        <p>${escapeHtml(branch.description)}</p>
                        <div class="branch-actions">${actions.join('')}</div>
                    </div>
                </article>`;
        }).join('');
    }
    
    // --- Mobile Menu Toggle ---
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    hamburger?.addEventListener('click', () => {
        if (!navLinks) return;
        navLinks.classList.toggle('active');
        // Toggle hamburger icon between bars and times
        const icon = hamburger.querySelector('i');
        if (navLinks.classList.contains('active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });

    // Close mobile menu when a link is clicked
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks?.classList.remove('active');
            const icon = hamburger?.querySelector('i');
            if (!icon) return;
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        });
    });

    // --- Sticky Header & Active Link Highlighting ---
    const navbar = document.getElementById('navbar');
    const sections = document.querySelectorAll('section, header');
    const navItems = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        // Sticky Header
        if (!navbar) return;
        if (window.scrollY > 50) {
            navbar.style.padding = '10px 0';
            navbar.style.boxShadow = '0 4px 15px rgba(0,0,0,0.1)';
        } else {
            navbar.style.padding = '15px 0';
            navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.05)';
        }

        // Active Link
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= (sectionTop - 150)) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href').includes(current) && current !== '') {
                item.classList.add('active');
            }
        });
    });

    // --- Intersection Observer for Animations ---
    const animateElements = document.querySelectorAll('.fade-in-up, .slide-in-left, .slide-in-right');
    const staggerElements = document.querySelectorAll('.stagger-in');

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
                observer.unobserve(entry.target); // Animate only once
            }
        });
    }, observerOptions);

    animateElements.forEach(el => {
        observer.observe(el);
    });

    // Handle staggered animations
    const staggerObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('animate');
                }, 100 * index); // delay based on index for stagger effect
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    staggerElements.forEach(el => {
        staggerObserver.observe(el);
    });

    // --- Activity Galleries ---
    const activityGalleries = {
        rich26: {
            title: 'มหกรรมชี้ช่องรวย Franchise',
            images: ['cc26-1.webp', 'cc26-2.webp', 'cc26-3.webp', 'cc26-4.webp', 'cc26-5.webp', 'cc26-6.webp', 'cc26-7.webp', 'cc26-8.webp', 'cc26-9.webp']
        },
        tfbo: {
            title: 'TFBO 2026',
            images: ['tfbo-1.webp', 'tfbo-2.webp', 'tfbo-3.webp', 'tfbo-4.webp', 'tfbo-5.webp', 'tfbo-6.webp', 'tfbo-7.webp', 'tfbo-8.webp', 'tfbo-9.webp', 'tfbo-10.webp']
        },
        expo: {
            title: 'Expo 2026',
            images: ['expo-1.webp', 'expo-2.webp', 'expo-3.webp', 'expo-4.webp', 'expo-5.webp']
        },
        gsb: {
            title: 'GSB Franchise Standard 2026',
            images: ['gsb-1.webp', 'gsb-2.webp', 'gsb-3.webp', 'gsb-5.webp', 'gsb-6.webp', 'gsb-7.webp', 'gsb-8.webp', 'gsb-9.webp', 'gsb-10.webp', 'gsb-11.webp', 'gsb-12.webp', 'gsb-13.webp']
        },
        smart: {
            title: 'Smart SME Expo 2025',
            images: ['smart-1.webp', 'smart-2.webp', 'smart-3.webp']
        },
        rich: {
            title: 'งานชี้ช่องรวย',
            images: ['rich-1.webp', 'rich-2.webp', 'rich-3.webp']
        },
        dbd29: {
            title: 'DBD รุ่น 29',
            images: ['dbd-1.webp', 'dbd-2.webp', 'dbd-3.webp']
        },
        dbd: {
            title: 'DBD RoadShow Central Rayong',
            images: ['dbdry-1.webp', 'dbdry-2.webp', 'dbdry-3.webp', 'dbdry-4.webp', 'dbdry-5.webp', 'dbdry-6.webp', 'dbdry-7.webp']
        },



    };

    const galleryDialog = document.getElementById('galleryDialog');
    const galleryTitle = document.getElementById('galleryTitle');
    const galleryImages = document.getElementById('galleryImages');
    const galleryClose = document.querySelector('.gallery-close');

    document.querySelectorAll('[data-gallery]').forEach(card => {
        card.addEventListener('click', () => {
            const gallery = activityGalleries[card.dataset.gallery];
            if (!gallery || !galleryDialog) return;

            const galleryName = (ARP_I18N.galleries && ARP_I18N.galleries[card.dataset.gallery]) || gallery.title;
            galleryTitle.textContent = galleryName;
            galleryImages.innerHTML = gallery.images.map((file, index) =>
                `<img src="/assets/events/${file}" alt="${galleryName} ${arpT('gallery.photo', 'ภาพที่ {n}').replace('{n}', index + 1)}" loading="lazy" decoding="async">`
            ).join('');
            galleryDialog.hidden = false;
            document.body.style.overflow = 'hidden';
            galleryClose?.focus();
        });
    });

    const closeGallery = () => {
        if (!galleryDialog) return;
        galleryDialog.hidden = true;
        document.body.style.overflow = '';
    };

    galleryClose?.addEventListener('click', closeGallery);
    galleryDialog?.addEventListener('click', event => {
        if (event.target === galleryDialog) closeGallery();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && galleryDialog && !galleryDialog.hidden) closeGallery();
    });

    // --- Franchise Lead Form -> Vercel API -> Google Sheet ---
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        const packageSelect = document.getElementById('package');

        // Keep the contact form aligned with the current franchise packages.
        if (packageSelect) {
            packageSelect.innerHTML = `
                <option value="STARTER - 190,000 บาท">${arpT('opt.starter', 'STARTER - 190,000 บาท')}</option>
                <option value="SIZE M - 435,000 บาท">${arpT('opt.m', 'SIZE M - 435,000 บาท')}</option>
                <option value="SIZE L - 650,000 บาท">${arpT('opt.l', 'SIZE L - 650,000 บาท')}</option>
                <option value="ยังไม่แน่ใจ ต้องการคำปรึกษา">${arpT('opt.unsure', 'ยังไม่แน่ใจ ต้องการคำปรึกษา')}</option>
            `;
        }

        // Honeypot field: invisible to normal visitors, useful against simple form bots.
        const honeypot = document.createElement('input');
        honeypot.type = 'text';
        honeypot.name = 'website';
        honeypot.autocomplete = 'off';
        honeypot.tabIndex = -1;
        honeypot.setAttribute('aria-hidden', 'true');
        honeypot.style.position = 'absolute';
        honeypot.style.left = '-10000px';
        honeypot.style.width = '1px';
        honeypot.style.height = '1px';
        contactForm.appendChild(honeypot);

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const btn = contactForm.querySelector('button[type="submit"]');
            if (!btn) return;

            const originalText = btn.innerHTML;
            const name = document.getElementById('name')?.value.trim() || '';
            const phone = document.getElementById('phone')?.value.trim() || '';
            const location = document.getElementById('location')?.value.trim() || '';
            const packageName = packageSelect?.value || '';

            if (!name || !phone || !location) {
                btn.innerHTML = '<i class="fas fa-exclamation-circle"></i> ' + arpT('form.incomplete', 'กรุณากรอกข้อมูลให้ครบ');
                setTimeout(() => {
                    btn.innerHTML = originalText;
                }, 2500);
                return;
            }

            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ' + arpT('form.sending', 'กำลังส่งข้อมูล...');
            btn.style.opacity = '0.8';
            btn.disabled = true;

            try {
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name,
                        phone,
                        location,
                        packageName,
                        message: ARP_I18N.lang ? `[${ARP_I18N.lang}]` : '',
                        website: honeypot.value
                    })
                });

                const result = await response.json().catch(() => ({}));

                if (!response.ok || !result.success) {
                    throw new Error(result.message || 'Unable to submit lead');
                }

                // Count a Google Ads conversion only after the lead API confirms success.
                // The function is a no-op until the conversion label is added in /google-ads.js.
                window.trackGoogleAdsFranchiseLead?.();

                btn.innerHTML = '<i class="fas fa-check"></i> ' + arpT('form.ok', 'ส่งข้อมูลสำเร็จ!');
                btn.style.backgroundColor = '#28a745';
                btn.style.borderColor = '#28a745';
                contactForm.reset();

                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.style.backgroundColor = '';
                    btn.style.borderColor = '';
                    btn.style.opacity = '1';
                    btn.disabled = false;
                }, 3000);
            } catch (error) {
                console.error('Lead submission failed:', error);
                btn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> ' + arpT('form.fail', 'ส่งไม่สำเร็จ กรุณาลองอีกครั้ง');
                btn.style.opacity = '1';
                btn.disabled = false;

                setTimeout(() => {
                    btn.innerHTML = originalText;
                }, 3500);
            }
        });
    }
});
