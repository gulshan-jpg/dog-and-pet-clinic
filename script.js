/* ==========================================================================
   Dog & Pet Clinic - Interactive Client Script
   Live IST hours, theme toggle, WhatsApp triage, WAI-ARIA tabs,
   photo lightbox, lazy Google Map embed, and observer-driven scroll top.
   ========================================================================== */

(function () {
  'use strict';

  var CLINIC_PHONE_WA = '919822944336';
  var CLINIC_MAPS_SHARE = 'https://maps.app.goo.gl/AQsz2SGdGPoWCa456';
  var CLINIC_EMBED_URL =
    'https://maps.google.com/maps?q=20.2509315,79.0156301+(Dog%20and%20Pet%20Clinic%2C%20Warora)&z=16&output=embed';

  function buildWaUrl(concernText) {
    var message =
      'Hello Dr. Rahul Shendare, I would like to book a consultation at Dog & Pet Clinic, Warora' +
      (concernText ? ' regarding: ' + concernText : '') +
      '.';
    return 'https://wa.me/' + CLINIC_PHONE_WA + '?text=' + encodeURIComponent(message);
  }

  /* ── 1. Live Clinic Hours (10 AM - 9 PM IST, All 7 Days) ── */
  function getIstHour() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: 'numeric',
        hour12: false
      }).formatToParts(new Date());
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].type === 'hour') {
          return parseInt(parts[i].value, 10) % 24;
        }
      }
    } catch (err) {
      // Fallback to UTC+5:30 calculation
    }
    var now = new Date();
    var utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    var ist = new Date(utcMs + 330 * 60000);
    return ist.getHours();
  }

  function updateClinicStatus() {
    var hour = getIstHour();
    var isOpen = hour >= 10 && hour < 21;

    var statusPill = document.getElementById('clinicStatusPill');
    var statusText = document.getElementById('clinicStatusText');
    var afterHoursNote = document.getElementById('afterHoursNote');
    var stickyCallSub = document.getElementById('stickyCallSub');

    if (statusPill && statusText) {
      statusPill.classList.toggle('shut', !isOpen);
      statusText.textContent = isOpen
        ? 'Open now: 10 AM - 9 PM'
        : 'Closed now: Opens 10 AM';
    }

    if (afterHoursNote) {
      afterHoursNote.classList.toggle('show', !isOpen);
    }

    if (stickyCallSub) {
      stickyCallSub.textContent = isOpen
        ? 'Open till 9 PM today'
        : 'OPD 10 AM - 9 PM (Urgent calls)';
    }
  }

  /* ── 2. Light / Dark Theme Toggle ── */
  function setupThemeToggle() {
    var toggle = document.getElementById('themeToggle');
    if (!toggle) return;

    function getCurrentEffectiveTheme() {
      return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    }

    function syncButtonLabel() {
      var active = getCurrentEffectiveTheme();
      toggle.setAttribute(
        'aria-label',
        active === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
      toggle.setAttribute('aria-pressed', active === 'dark' ? 'true' : 'false');
    }

    syncButtonLabel();

    toggle.addEventListener('click', function () {
      var next = getCurrentEffectiveTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem('dpc_theme_v2', next);
      } catch (err) {
        // Ignore storage errors in private browsing
      }
      syncButtonLabel();
    });
  }

  /* ── 3. Mobile Navigation Drawer ── */
  function setupMobileMenu() {
    var toggle = document.getElementById('menuToggle');
    var drawer = document.getElementById('mobileDrawer');
    if (!toggle || !drawer) return;

    function closeDrawer() {
      drawer.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', function () {
      var isOpen = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        closeDrawer();
        toggle.focus();
      }
    });
  }

  /* ── 4. Quick WhatsApp Triage Selector ── */
  function setupTriage() {
    var grid = document.getElementById('triageGrid');
    var resultBox = document.getElementById('triageResult');
    var selectedText = document.getElementById('triageSelectedText');
    var sendLink = document.getElementById('triageSendLink');
    var resetBtn = document.getElementById('triageReset');
    if (!grid || !resultBox || !selectedText || !sendLink) return;

    var tiles = grid.querySelectorAll('.triage-tile');

    function clearSelection() {
      tiles.forEach(function (tile) {
        tile.setAttribute('aria-pressed', 'false');
      });
      resultBox.classList.remove('open');
    }

    tiles.forEach(function (tile) {
      tile.addEventListener('click', function () {
        var concern = tile.getAttribute('data-concern') || tile.textContent.trim();
        tiles.forEach(function (item) {
          item.setAttribute('aria-pressed', item === tile ? 'true' : 'false');
        });
        selectedText.textContent = concern;
        sendLink.setAttribute('href', buildWaUrl(concern));
        resultBox.classList.add('open');
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        clearSelection();
        if (tiles[0]) tiles[0].focus();
      });
    }
  }

  /* ── 5. Clinical Departments Tabs (WAI-ARIA Keyboard Support) ── */
  function setupCareTabs() {
    var tabButtons = Array.prototype.slice.call(
      document.querySelectorAll('.tab-btn[role="tab"]')
    );
    var panels = Array.prototype.slice.call(
      document.querySelectorAll('.care-panel[role="tabpanel"]')
    );
    if (!tabButtons.length || !panels.length) return;

    function activateTab(nextTab) {
      var targetId = nextTab.getAttribute('aria-controls');
      tabButtons.forEach(function (btn) {
        var isActive = btn === nextTab;
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        btn.setAttribute('tabindex', isActive ? '0' : '-1');
      });
      panels.forEach(function (panel) {
        panel.classList.toggle('active', panel.id === targetId);
      });
    }

    tabButtons.forEach(function (btn, idx) {
      btn.setAttribute('tabindex', btn.getAttribute('aria-selected') === 'true' ? '0' : '-1');

      btn.addEventListener('click', function () {
        activateTab(btn);
      });

      btn.addEventListener('keydown', function (e) {
        var nextIndex = null;
        if (e.key === 'ArrowRight') {
          nextIndex = (idx + 1) % tabButtons.length;
        } else if (e.key === 'ArrowLeft') {
          nextIndex = (idx - 1 + tabButtons.length) % tabButtons.length;
        } else if (e.key === 'Home') {
          nextIndex = 0;
        } else if (e.key === 'End') {
          nextIndex = tabButtons.length - 1;
        }
        if (nextIndex !== null) {
          e.preventDefault();
          activateTab(tabButtons[nextIndex]);
          tabButtons[nextIndex].focus();
        }
      });
    });
  }

  /* ── 6. Accessible Clinic Photo Lightbox ── */
  function setupLightbox() {
    var modal = document.getElementById('lightboxModal');
    var img = document.getElementById('lightboxImg');
    var caption = document.getElementById('lightboxCaption');
    var closeBtn = document.getElementById('lightboxClose');
    var triggers = document.querySelectorAll('[data-lightbox-src]');
    if (!modal || !img || !caption || !closeBtn || !triggers.length) return;

    var lastTrigger = null;

    function openLightbox(trigger) {
      var src = trigger.getAttribute('data-lightbox-src');
      var cap = trigger.getAttribute('data-lightbox-caption') || '';
      var thumbImg = trigger.querySelector('img');
      lastTrigger = trigger;

      img.src = src;
      img.alt = thumbImg ? thumbImg.alt : cap;
      caption.textContent = cap;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      closeBtn.focus();
    }

    function closeLightbox() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      if (lastTrigger) {
        lastTrigger.focus();
        lastTrigger = null;
      }
    }

    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        openLightbox(btn);
      });
    });

    closeBtn.addEventListener('click', closeLightbox);

    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeLightbox();
      }
    });
  }

  /* ── 7. Lazy Interactive Google Map Modal ── */
  function setupMapLoader() {
    var loadBtn = document.getElementById('loadMapBtn');
    var modal = document.getElementById('mapModal');
    var frameWrap = document.getElementById('mapModalFrame');
    var closeBtn = document.getElementById('mapModalClose');
    if (!loadBtn || !modal || !frameWrap || !closeBtn) return;

    var mounted = false;

    function openMapModal() {
      if (!mounted) {
        var iframe = document.createElement('iframe');
        iframe.title = 'Dog and Pet Clinic, Mahabank Colony Square, Anandwan, Warora, Maharashtra 442907';
        iframe.loading = 'lazy';
        iframe.referrerPolicy = 'no-referrer-when-downgrade';
        iframe.src = CLINIC_EMBED_URL;
        frameWrap.appendChild(iframe);
        mounted = true;
      }
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      closeBtn.focus();
    }

    function closeMapModal() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      loadBtn.focus();
    }

    loadBtn.addEventListener('click', openMapModal);
    closeBtn.addEventListener('click', closeMapModal);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        closeMapModal();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeMapModal();
      }
    });
  }

  /* ── 8. Observer-Driven Scroll-to-Top Button ── */
  function setupScrollTop() {
    var btn = document.getElementById('scrollTopBtn');
    var hero = document.querySelector('.hero');
    if (!btn || !hero) return;

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            btn.classList.toggle('visible', !entry.isIntersecting);
          });
        },
        { threshold: 0.1 }
      );
      observer.observe(hero);
    }

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ── Init ── */
  document.addEventListener('DOMContentLoaded', function () {
    updateClinicStatus();
    setInterval(updateClinicStatus, 60000);

    setupThemeToggle();
    setupMobileMenu();
    setupTriage();
    setupCareTabs();
    setupLightbox();
    setupMapLoader();
    setupScrollTop();
  });
})();
