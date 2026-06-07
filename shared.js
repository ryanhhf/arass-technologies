/* ============================================================
   ARASS Technologies — Shared Navigation, Footer & Utilities
   ============================================================ */

(function() {
    'use strict';

    // Detect current page
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    // ---- Inject Navbar ----
    const navPlaceholder = document.getElementById('navbar-placeholder');
    if (navPlaceholder) {
        const navLinks = [
            { href: 'index.html', label: 'Home', id: 'index.html' },
            { href: 'services.html', label: 'Services', id: 'services.html' },
            { href: 'about.html', label: 'About', id: 'about.html' },
            { href: 'pricing.html', label: 'Pricing', id: 'pricing.html' },
            { href: 'contact.html', label: 'Contact', id: 'contact.html' }
        ];

        const linksHTML = navLinks.map(link => {
            const isActive = currentPage === link.id ? ' active' : '';
            return `<li><a href="${link.href}" class="nav-link${isActive}">${link.label}</a></li>`;
        }).join('');

        navPlaceholder.innerHTML = `
        <nav id="navbar" class="navbar">
            <div class="nav-container">
                <a href="index.html" class="nav-logo">
                    <span class="logo-text">ARASS</span>
                    <span class="logo-sub">T E C H N O L O G I E S</span>
                </a>
                <ul class="nav-links" id="nav-links">
                    ${linksHTML}
                </ul>
                <a href="contact.html" class="nav-cta">Get Started</a>
                <button class="nav-toggle" id="nav-toggle" aria-label="Toggle navigation">
                    <span></span><span></span><span></span>
                </button>
            </div>
        </nav>`;
    }

    // ---- Inject Footer ----
    const footerPlaceholder = document.getElementById('footer-placeholder');
    if (footerPlaceholder) {
        footerPlaceholder.innerHTML = `
        <footer class="footer">
            <div class="container">
                <div class="footer-grid">
                    <div class="footer-brand">
                        <a href="index.html" class="nav-logo">
                            <span class="logo-text">ARASS</span>
                            <span class="logo-sub">T E C H N O L O G I E S</span>
                        </a>
                        <p>Empowering businesses with next-generation technology solutions since 2018.</p>
                        <div class="social-links">
                            <a href="#" aria-label="LinkedIn" class="social-link">
                                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
                            </a>
                            <a href="#" aria-label="Twitter" class="social-link">
                                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                            </a>
                            <a href="#" aria-label="GitHub" class="social-link">
                                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                            </a>
                        </div>
                    </div>
                    <div class="footer-links">
                        <h4>Solutions</h4>
                        <ul>
                            <li><a href="services.html">AI & Machine Learning</a></li>
                            <li><a href="services.html">Cloud Infrastructure</a></li>
                            <li><a href="services.html">Cybersecurity</a></li>
                            <li><a href="services.html">Custom Software</a></li>
                        </ul>
                    </div>
                    <div class="footer-links">
                        <h4>Company</h4>
                        <ul>
                            <li><a href="about.html">About Us</a></li>
                            <li><a href="#">Careers</a></li>
                            <li><a href="#">Blog</a></li>
                            <li><a href="contact.html">Contact</a></li>
                        </ul>
                    </div>
                    <div class="footer-links">
                        <h4>Resources</h4>
                        <ul>
                            <li><a href="#">Documentation</a></li>
                            <li><a href="#">Case Studies</a></li>
                            <li><a href="#">API Reference</a></li>
                            <li><a href="#">Status Page</a></li>
                        </ul>
                    </div>
                </div>
                <div class="footer-bottom">
                    <p>&copy; 2026 ARASS Technologies. All rights reserved.</p>
                    <div class="footer-legal">
                        <a href="#">Privacy Policy</a>
                        <a href="#">Terms of Service</a>
                        <a href="#">Cookie Settings</a>
                    </div>
                </div>
            </div>
        </footer>`;
    }


    // ---- Navbar Scroll Effect ----
    const navbar = document.getElementById('navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 50);
        });
        // Apply on load too
        if (window.scrollY > 50) navbar.classList.add('scrolled');
    }


    // ---- Mobile Nav Toggle ----
    const navToggle = document.getElementById('nav-toggle');
    const navLinksEl = document.getElementById('nav-links');

    if (navToggle && navLinksEl) {
        navToggle.addEventListener('click', () => {
            navLinksEl.classList.toggle('open');
            const spans = navToggle.querySelectorAll('span');
            if (navLinksEl.classList.contains('open')) {
                spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
            } else {
                spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
            }
        });
    }


    // ---- Scroll Animations (Intersection Observer) ----
    const animateEls = document.querySelectorAll('[data-animate]');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => entry.target.classList.add('visible'), parseInt(delay));
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

    animateEls.forEach(el => observer.observe(el));


    // ---- Counter Animation ----
    function animateCounters(container) {
        const counters = container.querySelectorAll('[data-count]');
        counters.forEach(counter => {
            if (counter.dataset.counted) return;
            counter.dataset.counted = 'true';

            const target = parseFloat(counter.dataset.count);
            const isDecimal = target % 1 !== 0;
            const duration = 2000;
            const startTime = performance.now();

            function tick(now) {
                const progress = Math.min((now - startTime) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = eased * target;

                if (isDecimal) {
                    counter.textContent = current.toFixed(target >= 10 ? 2 : 1);
                } else {
                    counter.textContent = Math.floor(current).toLocaleString();
                }

                if (progress < 1) {
                    requestAnimationFrame(tick);
                } else {
                    counter.textContent = isDecimal ? target.toFixed(target >= 10 ? 2 : 1) : target.toLocaleString();
                }
            }
            requestAnimationFrame(tick);
        });
    }

    // Observe stat containers
    const statContainers = document.querySelectorAll('.stats-grid, .hero-stats');
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounters(entry.target);
                entry.target.querySelectorAll('.stat-bar-fill').forEach(bar => {
                    setTimeout(() => bar.classList.add('animate'), 300);
                });
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    statContainers.forEach(el => counterObserver.observe(el));


    // ---- Pricing Toggle ----
    const pricingToggle = document.getElementById('pricing-toggle');
    if (pricingToggle) {
        const monthlyLabel = document.getElementById('monthly-label');
        const annualLabel = document.getElementById('annual-label');
        let isAnnual = false;

        pricingToggle.addEventListener('click', () => {
            isAnnual = !isAnnual;
            pricingToggle.classList.toggle('active', isAnnual);
            monthlyLabel.classList.toggle('active', !isAnnual);
            annualLabel.classList.toggle('active', isAnnual);

            document.querySelectorAll('.price').forEach(price => {
                price.textContent = isAnnual ? price.dataset.annual : price.dataset.monthly;
            });
        });
    }


    // ---- FAQ Accordion ----
    document.querySelectorAll('.faq-question').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.parentElement;
            const answer = item.querySelector('.faq-answer');
            const isOpen = item.classList.contains('open');

            // Close all
            document.querySelectorAll('.faq-item.open').forEach(openItem => {
                openItem.classList.remove('open');
                openItem.querySelector('.faq-answer').style.maxHeight = '0';
            });

            if (!isOpen) {
                item.classList.add('open');
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });


    // ---- Contact Form ----
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');

    if (contactForm && submitBtn) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const originalHTML = submitBtn.innerHTML;
            submitBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10" stroke-dasharray="60" stroke-dashoffset="20" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite"/></circle></svg><span>Sending...</span>`;
            submitBtn.disabled = true;
            submitBtn.style.opacity = '0.7';

            setTimeout(() => {
                submitBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg><span>Message Sent!</span>`;
                submitBtn.style.background = 'linear-gradient(135deg, #22c55e, #10b981)';
                submitBtn.style.opacity = '1';
                setTimeout(() => {
                    contactForm.reset();
                    submitBtn.innerHTML = originalHTML;
                    submitBtn.disabled = false;
                    submitBtn.style.background = '';
                }, 3000);
            }, 2000);
        });
    }


    // ---- Card Tilt Effect ----
    document.querySelectorAll('.service-card, .pricing-card, .testimonial-card, .feature-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            card.style.transform = `perspective(800px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg) translateY(-6px)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

})();
