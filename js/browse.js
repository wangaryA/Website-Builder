/* ==========================================
   WEBGARI — Browse page behaviour
   Profiles reorder rows and swap the featured banner.
   ========================================== */

(function () {
    var STORAGE_KEY = 'webgari-profile';

    var PROFILES = {
        business: {
            name: 'Business Owner',
            rows: ['plans', 'sites', 'how', 'services', 'projects', 'me', 'skills', 'kids'],
            hero: {
                label: 'A Webgari Original',
                title: 'Web Design for Small Businesses',
                meta: ['TV-G', 'Web Design', 'SEO', 'Free consultation'],
                desc: 'Custom websites for restaurants, barbershops, salons and boutiques. Fast, good-looking, built to show up on Google and turn visitors into paying customers.',
                collage: true,
                primary: ['Start a project', '#contact'],
                secondary: ['See the work', '#row-sites']
            }
        },
        recruiter: {
            name: 'Recruiter',
            rows: ['projects', 'me', 'skills', 'sites', 'services', 'how', 'plans', 'kids'],
            hero: {
                label: 'Now Streaming',
                title: 'Wangary: Developer & Security',
                meta: ['TV-14', 'Full-Stack', 'Cybersecurity', 'Freelance'],
                desc: 'I build client websites, multiplayer games, security labs and tools, then write up how each one works. React, Node.js, Three.js, Kali Linux and a lot of debugging.',
                type: 'W',
                primary: ['Watch the projects', '#row-projects'],
                secondary: ['About me', '/about']
            }
        },
        reader: {
            name: 'Reader',
            rows: ['projects', 'sites', 'kids', 'services', 'how', 'me', 'skills', 'plans'],
            hero: {
                label: 'New Episode',
                title: 'Phishing Awareness Capstone',
                meta: ['S1 · E5', 'Security', 'React', '6 min read'],
                desc: 'How I built an interactive site that trains Port of Seattle internship candidates to spot phishing, with simulated attacks and real stakes.',
                type: 'E5',
                primary: ['Read episode', '/blog/phishing-awareness-capstone'],
                secondary: ['All episodes', '/blog']
            }
        },
        kids: {
            name: 'Kids',
            rows: ['kids', 'sites', 'projects', 'skills', 'services', 'how', 'me', 'plans'],
            hero: {
                label: 'Kids Pick',
                title: '3D Multiplayer Snake',
                meta: ['TV-Y', 'Games', 'Multiplayer'],
                desc: 'The classic snake game, but in 3D and online. Make a room, send a friend the code and race for the top of the leaderboard.',
                type: 'S',
                primary: ['Watch episode', '/blog/3d-multiplayer-snake'],
                secondary: ['More fun stuff', '#row-kids']
            }
        }
    };

    var picker = document.getElementById('profiles');
    var rowsEl = document.getElementById('rows');
    var collageHTML = document.getElementById('heroArt').innerHTML;
    var navAvatar = document.getElementById('navAvatar');
    var navName = document.getElementById('navProfileName');

    function store(get, value) {
        try {
            if (get) return sessionStorage.getItem(STORAGE_KEY);
            sessionStorage.setItem(STORAGE_KEY, value);
        } catch (e) { return null; }
    }

    function setLink(el, pair) {
        el.querySelector('span').textContent = pair[0];
        el.setAttribute('href', pair[1]);
    }

    function renderHero(h) {
        document.getElementById('heroLabel').textContent = h.label;
        document.getElementById('heroTitle').textContent = h.title;
        document.getElementById('heroDesc').textContent = h.desc;

        var meta = document.getElementById('heroMeta');
        meta.textContent = '';
        h.meta.forEach(function (text, i) {
            if (i > 1) meta.appendChild(Object.assign(document.createElement('span'), { textContent: '·' }));
            var span = document.createElement('span');
            span.textContent = text;
            if (i === 0) span.className = 'rating';
            meta.appendChild(span);
        });

        var art = document.getElementById('heroArt');
        if (h.collage) {
            art.className = 'hero-art is-collage';
            art.innerHTML = collageHTML;
        } else {
            art.className = 'hero-art is-type';
            art.textContent = '';
            var big = document.createElement('span');
            big.setAttribute('aria-hidden', 'true');
            big.textContent = h.type;
            art.appendChild(big);
        }

        setLink(document.getElementById('heroPrimary'), h.primary);
        setLink(document.getElementById('heroSecondary'), h.secondary);
    }

    function applyProfile(key) {
        var p = PROFILES[key] || PROFILES.business;
        renderHero(p.hero);

        p.rows.forEach(function (id) {
            var row = rowsEl.querySelector('[data-row="' + id + '"]');
            if (row) rowsEl.appendChild(row);
        });

        var source = document.querySelector('.profile-btn[data-profile="' + key + '"] .avatar');
        if (source) {
            navAvatar.className = source.className;
            navAvatar.innerHTML = source.innerHTML;
        }
        navName.textContent = p.name;
        rowsEl.querySelectorAll('.track').forEach(function (t) { t.scrollLeft = 0; });
    }

    function choose(key) {
        store(false, key);
        applyProfile(key);
        picker.classList.add('is-hidden');
        document.documentElement.classList.add('has-profile');
        window.scrollTo(0, 0);
    }

    function openPicker() {
        document.documentElement.classList.remove('has-profile');
        picker.classList.remove('is-hidden');
        var first = picker.querySelector('.profile-btn');
        if (first) first.focus();
    }

    picker.querySelectorAll('.profile-btn').forEach(function (btn) {
        btn.addEventListener('click', function () { choose(btn.dataset.profile); });
    });
    document.getElementById('switchProfile').addEventListener('click', openPicker);

    var saved = store(true);
    if (saved && PROFILES[saved]) {
        applyProfile(saved);
        picker.classList.add('is-hidden');
    }

    /* ---------- Row arrows ---------- */
    var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';

    rowsEl.querySelectorAll('.row').forEach(function (row) {
        var track = row.querySelector('.track');
        var prev = document.createElement('button');
        var next = document.createElement('button');
        prev.className = 'row-arrow row-arrow--prev';
        next.className = 'row-arrow row-arrow--next';
        prev.setAttribute('aria-label', 'Scroll left');
        next.setAttribute('aria-label', 'Scroll right');
        prev.innerHTML = ARROW.replace('M9 6l6 6-6 6', 'M15 6l-6 6 6 6');
        next.innerHTML = ARROW;
        row.appendChild(prev);
        row.appendChild(next);

        function update() {
            prev.disabled = track.scrollLeft <= 4;
            next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
        }
        function page(dir) {
            track.scrollBy({ left: dir * track.clientWidth * 0.85, behavior: 'smooth' });
        }
        prev.addEventListener('click', function () { page(-1); });
        next.addEventListener('click', function () { page(1); });
        track.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
    });

    /* ---------- Nav background on scroll ---------- */
    var nav = document.getElementById('nav');
    function onScroll() { nav.classList.toggle('is-solid', window.scrollY > 40); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- Plan buttons prefill the form ---------- */
    var planField = document.getElementById('planField');
    var planNote = document.getElementById('planNote');
    document.querySelectorAll('[data-plan]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            planField.value = btn.dataset.plan;
            planNote.textContent = 'Plan: ' + btn.dataset.plan + '. I’ll include a quote for this plan.';
            planNote.hidden = false;
        });
    });
})();
