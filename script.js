/* ============================================================
   Jayant Agarwal — portfolio
   Vanilla JS, no dependencies, no build step.
   ============================================================ */
(function () {
    'use strict';

    var root = document.documentElement;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Theme ---------- */
    var themeToggle = document.getElementById('themeToggle');

    function setTheme(theme) {
        root.setAttribute('data-theme', theme);
        try { localStorage.setItem('theme', theme); } catch (e) { /* private mode */ }
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            setTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
        });
    }

    // Follow the OS only while the visitor hasn't picked a theme themselves.
    var systemDark = window.matchMedia('(prefers-color-scheme: dark)');
    var onSystemChange = function (e) {
        var stored = null;
        try { stored = localStorage.getItem('theme'); } catch (err) { /* ignore */ }
        if (!stored) root.setAttribute('data-theme', e.matches ? 'dark' : 'light');
    };
    if (systemDark.addEventListener) systemDark.addEventListener('change', onSystemChange);
    else if (systemDark.addListener) systemDark.addListener(onSystemChange);

    /* ---------- Mobile menu ---------- */
    var menuToggle = document.getElementById('menuToggle');
    var navLinks = document.getElementById('navLinks');

    function closeMenu() {
        if (!navLinks || !menuToggle) return;
        navLinks.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Open menu');
    }

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', function () {
            var open = navLinks.classList.toggle('is-open');
            menuToggle.setAttribute('aria-expanded', String(open));
            menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        });
        navLinks.addEventListener('click', function (e) {
            if (e.target.tagName === 'A') closeMenu();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeMenu();
        });
    }

    /* ---------- Nav state, scroll-spy and progress bar ---------- */
    var nav = document.getElementById('nav');
    var progress = document.getElementById('scrollProgress');
    var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
    var linkFor = {};

    document.querySelectorAll('.nav-links a[href^="#"]').forEach(function (a) {
        linkFor[a.getAttribute('href').slice(1)] = a;
    });

    var ticking = false;

    function onScroll() {
        var y = window.scrollY || window.pageYOffset;

        if (nav) nav.classList.toggle('is-stuck', y > 12);

        if (progress) {
            var max = document.documentElement.scrollHeight - window.innerHeight;
            progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
        }

        // Active section = the last one whose top has passed just below the navbar.
        var marker = y + (window.innerHeight * 0.3);
        var current = sections.length ? sections[0].id : null;
        for (var i = 0; i < sections.length; i++) {
            if (sections[i].offsetTop <= marker) current = sections[i].id;
        }
        for (var id in linkFor) {
            if (Object.prototype.hasOwnProperty.call(linkFor, id)) {
                linkFor[id].classList.toggle('is-active', id === current);
            }
        }

        ticking = false;
    }

    window.addEventListener('scroll', function () {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(onScroll);
        }
    }, { passive: true });

    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();

    /* ---------- Reveal on scroll ---------- */
    var revealables = document.querySelectorAll('.reveal');

    if (reduceMotion || !('IntersectionObserver' in window)) {
        revealables.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
        // Stagger siblings so groups cascade instead of popping in together.
        var seen = new Map();
        revealables.forEach(function (el) {
            var parent = el.parentElement;
            var n = seen.get(parent) || 0;
            seen.set(parent, n + 1);
            el.style.setProperty('--delay', Math.min(n, 6) * 70 + 'ms');
        });

        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        revealables.forEach(function (el) { revealObserver.observe(el); });
    }

    /* ---------- Hero role rotator ---------- */
    var rotator = document.getElementById('roleRotator');
    var roles = [
        'Backend Engineer',
        'Money movement & data protection',
        'Python · Go · AWS',
        'Event-driven, idempotent, observable'
    ];

    if (rotator) {
        if (reduceMotion) {
            rotator.textContent = roles[0];
        } else {
            var roleIndex = 0;
            var charIndex = 0;
            var deleting = false;

            (function tick() {
                var word = roles[roleIndex];
                charIndex += deleting ? -1 : 1;
                rotator.textContent = word.slice(0, charIndex);

                var delay = deleting ? 28 : 62;

                if (!deleting && charIndex === word.length) {
                    deleting = true;
                    delay = 2000;                       // hold the finished phrase
                } else if (deleting && charIndex === 0) {
                    deleting = false;
                    roleIndex = (roleIndex + 1) % roles.length;
                    delay = 320;
                }

                setTimeout(tick, delay);
            })();
        }
    }

    /* ---------- Project filters ---------- */
    var filters = document.querySelectorAll('.filter');
    var projects = document.querySelectorAll('.project');

    filters.forEach(function (btn) {
        btn.addEventListener('click', function () {
            var want = btn.getAttribute('data-filter');

            filters.forEach(function (b) {
                var on = b === btn;
                b.classList.toggle('is-active', on);
                b.setAttribute('aria-selected', String(on));
            });

            projects.forEach(function (card) {
                var show = want === 'all' || card.getAttribute('data-category') === want;
                card.classList.toggle('is-hidden', !show);
                if (show) card.classList.add('is-visible');
            });
        });
    });

    /* ---------- Cursor glow on cards ---------- */
    if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
        document.querySelectorAll('.card').forEach(function (card) {
            card.addEventListener('mousemove', function (e) {
                var rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
                card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
            });
        });
    }

    /* ---------- Copy email ---------- */
    var copyBtn = document.getElementById('copyEmail');

    if (copyBtn) {
        copyBtn.addEventListener('click', function () {
            var email = copyBtn.getAttribute('data-email');
            var label = copyBtn.querySelector('.copy-label');

            var done = function (ok) {
                if (!label) return;
                label.textContent = ok ? 'copied' : 'select & copy';
                copyBtn.classList.toggle('is-copied', ok);
                setTimeout(function () {
                    label.textContent = 'copy';
                    copyBtn.classList.remove('is-copied');
                }, 1800);
            };

            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(email).then(function () { done(true); },
                                                          function () { done(false); });
            } else {
                done(false);
            }
        });
    }

    /* ---------- Footer year ---------- */
    var year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
})();
