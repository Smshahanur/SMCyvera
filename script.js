/**
 * SMCyvera by Shahanur Mollah — Core Website Scripts
 * Provides mobile navigation, guide search & category filtering,
 * URL parameter handling (?category=Android), and tool calculators.
 */

(function () {
  'use strict';

  // 1. Mobile Navigation Toggle
  function initNavigation() {
    const navToggle = document.querySelector('.nav-toggle');
    const mainNav = document.getElementById('main-nav');

    if (!navToggle || !mainNav) return;

    function toggleMenu(show) {
      const isExpanded = show !== undefined ? show : navToggle.getAttribute('aria-expanded') !== 'true';
      navToggle.setAttribute('aria-expanded', String(isExpanded));
      if (isExpanded) {
        mainNav.classList.add('open');
        navToggle.textContent = '✕';
        navToggle.setAttribute('aria-label', 'Close menu');
      } else {
        mainNav.classList.remove('open');
        navToggle.textContent = '☰';
        navToggle.setAttribute('aria-label', 'Open menu');
      }
    }

    navToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleMenu();
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (mainNav.classList.contains('open') && !mainNav.contains(e.target) && e.target !== navToggle) {
        toggleMenu(false);
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mainNav.classList.contains('open')) {
        toggleMenu(false);
        navToggle.focus();
      }
    });

    // Highlight active link based on current path
    const currentPath = window.location.pathname.replace(/\/$/, '') || '/';
    const navLinks = mainNav.querySelectorAll('a');
    navLinks.forEach(function (link) {
      const href = link.getAttribute('href');
      if (!href) return;
      const cleanHref = href.replace(/\/$/, '') || '/';
      if (cleanHref === currentPath || (currentPath === '' && cleanHref === '/index.html') || (currentPath === '/index.html' && cleanHref === '/')) {
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  // 2. Guides Page Filter & Search
  function initGuidesFilter() {
    const guideGrid = document.getElementById('guideGrid');
    const searchInput = document.getElementById('siteSearch');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const noResults = document.getElementById('noResults');

    if (!guideGrid) return;

    const cards = Array.from(guideGrid.querySelectorAll('.guide-card'));
    let activeFilter = 'All';
    let searchQuery = '';

    function applyFilter() {
      let visibleCount = 0;
      const query = searchQuery.trim().toLowerCase();

      cards.forEach(function (card) {
        const category = card.getAttribute('data-category') || '';
        const searchData = (card.getAttribute('data-search') || card.textContent || '').toLowerCase();

        const matchesCategory = activeFilter === 'All' || category.toLowerCase() === activeFilter.toLowerCase();
        const matchesSearch = !query || searchData.includes(query);

        if (matchesCategory && matchesSearch) {
          card.style.display = '';
          visibleCount++;
        } else {
          card.style.display = 'none';
        }
      });

      const matchCountEl = document.getElementById('guidesMatchCount');
      if (matchCountEl) {
        matchCountEl.textContent = `${visibleCount} of ${cards.length} guides`;
      }

      if (noResults) {
        noResults.hidden = visibleCount > 0;
      }
    }

    // Filter button click
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.getAttribute('data-filter') || 'All';
        applyFilter();
      });
    });

    // Search input
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        searchQuery = searchInput.value;
        applyFilter();
      });
    }

    // Check URL parameters: e.g. ?category=Android or ?category=Solar%20%26%20Power
    try {
      const params = new URLSearchParams(window.location.search);
      const catParam = params.get('category');
      const searchParam = params.get('search');

      if (catParam) {
        const matchingBtn = Array.from(filterButtons).find(function (btn) {
          const f = (btn.getAttribute('data-filter') || '').toLowerCase();
          return f === catParam.toLowerCase() || f.replace('&amp;', '&') === catParam.toLowerCase();
        });
        if (matchingBtn) {
          filterButtons.forEach(b => b.classList.remove('active'));
          matchingBtn.classList.add('active');
          activeFilter = matchingBtn.getAttribute('data-filter') || 'All';
        }
      }

      if (searchParam && searchInput) {
        searchInput.value = searchParam;
        searchQuery = searchParam;
      }

      applyFilter();
    } catch (err) {
      console.error('Error parsing URL params:', err);
    }
  }

  // 3. Homepage Live Search (indexes all 28 guides and 7 digital tools)
  function initHeroSearch() {
    const input = document.getElementById('heroSearchInput');
    const resultsContainer = document.getElementById('heroSearchResults');
    if (!input || !resultsContainer) return;

    const searchableItems = [
      // 28 Verified Existing Guides
      { title: 'How to Back Up Android Before a Factory Reset', cat: 'Android', type: 'Guide', url: '/android-backup-reset.html', keywords: 'android backup factory reset photos contacts google drive data restore' },
      { title: 'Android Battery Health: What the Numbers Mean', cat: 'Android', type: 'Guide', url: '/android-battery-health.html', keywords: 'android battery health capacity cycles wear diagnostic charging' },
      { title: 'How to Make an Android Phone Faster', cat: 'Android', type: 'Guide', url: '/android-make-phone-faster.html', keywords: 'android phone speed lag stutter ram animations cache apps' },
      { title: 'Android App Permissions: What to Review and Why', cat: 'Android', type: 'Guide', url: '/android-permissions.html', keywords: 'android app permissions privacy location background camera adware' },
      { title: 'Android Storage Full Even After Deleting Files', cat: 'Android', type: 'Guide', url: '/android-storage-full.html', keywords: 'android storage full phantom space trash recently deleted cache whatsapp' },
      { title: 'How to Free Up Storage on Android Safely', cat: 'Android', type: 'Guide', url: '/android-storage.html', keywords: 'android storage free space cache media downloads cleanup safely' },
      { title: 'How to Transfer Photos From Android to PC', cat: 'Android', type: 'Guide', url: '/android-transfer-photos.html', keywords: 'android transfer photos pc usb mtp file transfer cable' },
      { title: 'Why Your Phone Battery Drains Quickly', cat: 'Android', type: 'Guide', url: '/phone-battery-drain.html', keywords: 'phone battery drain wakelock standby signal background apps' },
      { title: 'How to Find What Is Using Your Internet Bandwidth', cat: 'Internet', type: 'Guide', url: '/bandwidth-usage.html', keywords: 'internet bandwidth usage streaming updates background downloads router' },
      { title: 'What Browser Cache Does and When to Clear It', cat: 'Internet', type: 'Guide', url: '/browser-cache.html', keywords: 'browser cache cookies clear storage website loading slow' },
      { title: 'What Internet Speed Do You Actually Need?', cat: 'Internet', type: 'Guide', url: '/internet-speed-needed.html', keywords: 'internet speed mbps streaming 4k video calls gaming bandwidth' },
      { title: 'How to Improve Wi-Fi Coverage at Home', cat: 'Internet', type: 'Guide', url: '/wifi-coverage.html', keywords: 'wifi coverage dead zone router placement access point mesh extender 5ghz' },
      { title: 'Wi-Fi Connected but No Internet: What to Check', cat: 'Internet', type: 'Guide', url: '/wifi-no-internet.html', keywords: 'wifi connected no internet dns gateway ip address router modem' },
      { title: 'Why Wi-Fi Is Slow and How to Troubleshoot It', cat: 'Internet', type: 'Guide', url: '/wifi-slow.html', keywords: 'wifi internet slow speed connection latency ping 5ghz 2.4ghz router' },
      { title: 'How to Choose RAM for a Laptop or Desktop', cat: 'PC', type: 'Guide', url: '/choose-ram.html', keywords: 'pc ram memory laptop desktop 8gb 16gb 32gb ddr4 ddr5 upgrade' },
      { title: 'How to Check Laptop Battery Health', cat: 'PC', type: 'Guide', url: '/laptop-battery-health.html', keywords: 'laptop battery health windows powercfg batteryreport cycle count wear' },
      { title: 'SSD Storage Nearly Full: What to Delete Safely', cat: 'PC', type: 'Guide', url: '/ssd-full.html', keywords: 'ssd storage full windows cleanup temp files disk space slow' },
      { title: 'SSD vs HDD: Which Storage Type Fits Your Needs?', cat: 'PC', type: 'Guide', url: '/ssd-vs-hdd.html', keywords: 'ssd hdd hard drive solid state nvme sata boot speed' },
      { title: 'How to Fix Common Bluetooth Problems on Windows', cat: 'PC', type: 'Guide', url: '/windows-bluetooth.html', keywords: 'windows bluetooth pairing audio disconnect driver headphones' },
      { title: 'Windows PC Running Slow: Step-by-Step Diagnosis', cat: 'PC', type: 'Guide', url: '/windows-slow.html', keywords: 'windows pc computer slow startup task manager disk 100 ssd cpu' },
      { title: 'Battery Ah vs Wh Explained', cat: 'Solar & Power', type: 'Guide', url: '/battery-ah-wh.html', keywords: 'battery ah amp-hour wh watt-hour formula calculation nominal voltage' },
      { title: 'How to Calculate the Right Inverter Size', cat: 'Solar & Power', type: 'Guide', url: '/inverter-size.html', keywords: 'inverter size wattage surge pure sine wave solar load capacity' },
      { title: 'MPPT vs PWM Solar Charge Controllers', cat: 'Solar & Power', type: 'Guide', url: '/mppt-vs-pwm.html', keywords: 'mppt pwm solar charge controller efficiency solar panels voltage' },
      { title: 'How to Calculate Solar Battery Backup Time', cat: 'Solar & Power', type: 'Guide', url: '/solar-battery-backup.html', keywords: 'solar battery backup runtime watt hour inverter load discharge calculation' },
      { title: 'How to Read a Solar Panel Specification Label', cat: 'Solar & Power', type: 'Guide', url: '/solar-label.html', keywords: 'solar panel label pmax vmp imp voc isc specification datasheet' },
      { title: 'Solar Panels in Series vs Parallel: What Changes?', cat: 'Solar & Power', type: 'Guide', url: '/solar-panel-series-parallel.html', keywords: 'solar panels series parallel voltage current amps wiring' },
      { title: 'How to Calculate Solar Panel Wattage', cat: 'Solar & Power', type: 'Guide', url: '/solar-wattage.html', keywords: 'solar panel wattage volts amps power calculation rating' },
      { title: 'USB-C Charging Explained: Power, Cables and Chargers', cat: 'Electronics', type: 'Guide', url: '/usb-c-charging.html', keywords: 'usb-c pd power delivery fast charging watts cable thunderbolt amps' },
      // 6 Verified Interactive Tools (5 Calculators + Android Troubleshooting Center)
      { title: 'Battery Runtime Calculator', cat: 'Solar & Power', type: 'Tool', url: '/tools.html#battery-runtime', keywords: 'battery runtime calculator inverter hours backup estimator ah volts watts' },
      { title: 'Power to Energy Calculator', cat: 'Electronics', type: 'Tool', url: '/tools.html#power-energy', keywords: 'power energy electricity kwh daily monthly yearly consumption calculator' },
      { title: 'Data Unit Converter (MB / GB)', cat: 'Internet', type: 'Tool', url: '/tools.html#data-converter', keywords: 'data unit converter mb gb mib gib tb decimal binary storage' },
      { title: 'Solar Panel Energy Estimator', cat: 'Solar & Power', type: 'Tool', url: '/tools.html#solar-energy', keywords: 'solar energy daily output calculator watt hours peak sun hours generation' },
      { title: 'Inverter Load Calculator', cat: 'Solar & Power', type: 'Tool', url: '/tools.html#inverter-load', keywords: 'inverter load sizing calculator wattage safety margin rating appliance' },
      { title: 'Android Troubleshooting Center (60 Problems)', cat: 'Android', type: 'Interactive Tool', url: '/android-troubleshooting.html', keywords: 'android troubleshooting diagnostic interactive tool fix battery wifi screen bluetooth' }
    ];

    function renderResults(query) {
      const q = query.trim().toLowerCase();
      if (q.length < 2) {
        resultsContainer.innerHTML = '';
        resultsContainer.classList.remove('active');
        return;
      }

      const matches = searchableItems.filter(item => {
        return item.title.toLowerCase().includes(q) ||
               item.cat.toLowerCase().includes(q) ||
               item.keywords.toLowerCase().includes(q);
      }).slice(0, 6);

      if (matches.length === 0) {
        resultsContainer.innerHTML = `
          <div class="hero-search-no-match">
            <p>No guides or tools found matching "<strong>${escapeHtml(query)}</strong>"</p>
            <a href="/guides.html?search=${encodeURIComponent(query)}" class="hero-search-fallback-link">Search full 28-guide library →</a>
          </div>
        `;
        resultsContainer.classList.add('active');
        return;
      }

      const itemsHtml = matches.map(item => `
        <a href="${item.url}" class="hero-search-item">
          <span class="hero-search-badge ${item.type === 'Tool' || item.type === 'Interactive Tool' ? 'badge-tool' : 'badge-guide'}">${item.type}</span>
          <div class="hero-search-info">
            <span class="hero-search-title">${escapeHtml(item.title)}</span>
            <span class="hero-search-category">${escapeHtml(item.cat)}</span>
          </div>
          <span class="hero-search-arrow" aria-hidden="true">→</span>
        </a>
      `).join('');

      resultsContainer.innerHTML = `
        <div class="hero-search-list">${itemsHtml}</div>
        <div class="hero-search-footer">
          <a href="/guides.html?search=${encodeURIComponent(query)}">Explore all results for "${escapeHtml(query)}" in Library →</a>
        </div>
      `;
      resultsContainer.classList.add('active');
    }

    function escapeHtml(str) {
      return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    input.addEventListener('input', function () {
      renderResults(input.value);
    });

    input.addEventListener('focus', function () {
      if (input.value.trim().length >= 2) {
        renderResults(input.value);
      }
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        const q = input.value.trim();
        if (q) {
          window.location.href = `/guides.html?search=${encodeURIComponent(q)}`;
        }
      } else if (e.key === 'Escape') {
        resultsContainer.classList.remove('active');
      }
    });

    document.addEventListener('click', function (e) {
      if (!input.contains(e.target) && !resultsContainer.contains(e.target)) {
        resultsContainer.classList.remove('active');
      }
    });
  }

  // 4. Calculators for tools.html
  function initTools() {
    function readInput(id) {
      const el = document.getElementById(id);
      if (!el) return { raw: '', num: NaN, empty: true };
      const raw = String(el.value).trim();
      const num = raw === '' ? NaN : Number(raw);
      return { raw: raw, num: num, empty: raw === '' };
    }

    function getVal(id) {
      const res = readInput(id);
      return Number.isFinite(res.num) ? res.num : 0;
    }

    window.calc = function () {
      const v = getVal('v');
      const ah = getVal('ah');
      const w = getVal('w');
      const dodEl = document.getElementById('dod');
      const dodIn = readInput('dod');
      const dod = dodEl ? (dodIn.empty ? 80 : dodIn.num) : 100;
      const effIn = readInput('eff');
      const eff = effIn.empty ? 90 : effIn.num;
      const out = document.getElementById('out');
      if (!out) return;

      if (v <= 0 || ah <= 0) {
        out.innerHTML = '<span class="calc-err">Please enter valid positive battery voltage (V) and capacity (Ah).</span>';
        return;
      }
      if (w <= 0) {
        out.innerHTML = '<span class="calc-err">Please enter an appliance load greater than 0 W.</span>';
        return;
      }
      if (!Number.isFinite(dod) || dod <= 0 || dod > 100) {
        out.innerHTML = '<span class="calc-err">Enter a Depth of Discharge (DoD) between 1% and 100%.</span>';
        return;
      }
      if (!Number.isFinite(eff) || eff <= 0 || eff > 100) {
        out.innerHTML = '<span class="calc-err">Enter an inverter / system efficiency between 1% and 100%.</span>';
        return;
      }

      const totalWh = v * ah;
      const batteryUsableWh = totalWh * (dod / 100);
      const deliveredWh = batteryUsableWh * (eff / 100);
      const rawHours = deliveredWh / w;
      const roundedHours = Math.round(rawHours * 100) / 100;
      const totalMinutes = Math.round(roundedHours * 60);
      const wholeHours = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;
      const estBatteryCurrent = w / (v * (eff / 100));

      out.innerHTML = `
        <div class="result-box">
          <div class="result-primary">Estimated Runtime: <strong>${roundedHours.toFixed(2)} hours</strong> (~${wholeHours}h ${mins}m)</div>
          <div class="result-details">
            <span>Nominal Pack: ${totalWh.toFixed(0)} Wh</span> · 
            <span>Usable (${dod}% DoD): ${batteryUsableWh.toFixed(0)} Wh</span> · 
            <span>Net AC/Load (${eff}% eff.): ${deliveredWh.toFixed(0)} Wh</span> · 
            <span>Est. DC Draw: ~${estBatteryCurrent.toFixed(1)} A @ ${v} V (excludes idle tare, cold &amp; Peukert sag)</span>
          </div>
        </div>
      `;
    };

    window.energy = function () {
      const pw = getVal('pw');
      const ph = getVal('ph');
      const out = document.getElementById('eout');
      if (!out) return;

      if (pw <= 0 || ph <= 0) {
        out.innerHTML = '<span class="calc-err">Enter positive power (W) and daily operating hours.</span>';
        return;
      }
      if (ph > 24) {
        out.innerHTML = '<span class="calc-err">Operating hours per day cannot exceed 24 hours.</span>';
        return;
      }

      const dailyWh = pw * ph;
      const dailyKwh = dailyWh / 1000;
      const monthlyKwh = dailyKwh * 30;
      const yearlyKwh = dailyKwh * 365;

      out.innerHTML = `
        <div class="result-box">
          <div class="result-primary">Estimated Daily Energy: <strong>${dailyKwh.toFixed(2)} kWh/day</strong> (${dailyWh.toFixed(0)} Wh/day)</div>
          <div class="result-details">
            <span>~${monthlyKwh.toFixed(1)} kWh/month (30d)</span> · 
            <span>~${yearlyKwh.toFixed(0)} kWh/year</span>
          </div>
        </div>
      `;
    };

    window.dataConvert = function () {
      const dvIn = readInput('dv');
      const x = dvIn.num;
      const unitEl = document.getElementById('du');
      const u = unitEl ? unitEl.value : 'gb';
      const out = document.getElementById('dout');
      if (!out) return;

      if (dvIn.empty || !Number.isFinite(x) || x < 0) {
        out.innerHTML = '<span class="calc-err">Please enter a valid non-negative number.</span>';
        return;
      }

      if (u === 'gb') {
        const bytes = x * 1e9;
        const mb = x * 1000;
        const mib = bytes / 1048576;
        const gib = bytes / 1073741824;
        const tb = x / 1000;
        out.innerHTML = `
          <div class="result-box">
            <div class="result-primary">${x} GB = <strong>${mb.toLocaleString()} MB</strong> (Decimal SI)</div>
            <div class="result-details">
              <span>Binary IEC: ${gib.toFixed(3)} GiB (${mib.toLocaleString(undefined, { maximumFractionDigits: 2 })} MiB)</span> · 
              <span>${tb.toFixed(3)} TB</span>
            </div>
          </div>
        `;
      } else if (u === 'mb') {
        const bytes = x * 1e6;
        const gb = x / 1000;
        const mib = bytes / 1048576;
        const gib = bytes / 1073741824;
        const kb = x * 1000;
        out.innerHTML = `
          <div class="result-box">
            <div class="result-primary">${x} MB = <strong>${gb.toFixed(3)} GB</strong> (Decimal SI)</div>
            <div class="result-details">
              <span>Binary IEC: ${mib.toFixed(2)} MiB (${gib.toFixed(4)} GiB)</span> · 
              <span>${kb.toLocaleString()} KB</span>
            </div>
          </div>
        `;
      } else if (u === 'gib') {
        const bytes = x * 1073741824;
        const mib = x * 1024;
        const gb = bytes / 1e9;
        const mb = bytes / 1e6;
        out.innerHTML = `
          <div class="result-box">
            <div class="result-primary">${x} GiB = <strong>${mib.toLocaleString()} MiB</strong> (Binary IEC)</div>
            <div class="result-details">
              <span>Decimal SI: ${gb.toFixed(3)} GB (${mb.toLocaleString(undefined, { maximumFractionDigits: 1 })} MB)</span>
            </div>
          </div>
        `;
      } else {
        const bytes = x * 1048576;
        const gib = x / 1024;
        const mb = bytes / 1e6;
        const gb = bytes / 1e9;
        out.innerHTML = `
          <div class="result-box">
            <div class="result-primary">${x} MiB = <strong>${gib.toFixed(4)} GiB</strong> (Binary IEC)</div>
            <div class="result-details">
              <span>Decimal SI: ${mb.toFixed(3)} MB (${gb.toFixed(4)} GB)</span>
            </div>
          </div>
        `;
      }
    };

    window.solar = function () {
      const spw = getVal('spw');
      const sph = getVal('sph');
      const speIn = readInput('spe');
      const spe = speIn.empty ? 80 : speIn.num;
      const out = document.getElementById('sout');
      if (!out) return;

      if (spw <= 0 || sph <= 0) {
        out.innerHTML = '<span class="calc-err">Enter positive panel wattage (W) and peak-sun hours.</span>';
        return;
      }
      if (sph > 24) {
        out.innerHTML = '<span class="calc-err">Peak-sun hours per day cannot exceed 24 hours.</span>';
        return;
      }
      if (!Number.isFinite(spe) || spe <= 0 || spe > 100) {
        out.innerHTML = '<span class="calc-err">System derating efficiency must be between 1% and 100%.</span>';
        return;
      }

      const dailyWh = spw * sph * (spe / 100);
      const dailyKwh = dailyWh / 1000;
      const monthlyKwh = dailyKwh * 30;

      out.innerHTML = `
        <div class="result-box">
          <div class="result-primary">Estimated Daily Generation: <strong>${dailyKwh.toFixed(2)} kWh/day</strong> (${dailyWh.toFixed(0)} Wh/day)</div>
          <div class="result-details">
            <span>~${monthlyKwh.toFixed(1)} kWh/month (30d)</span> · 
            <span>System Derating Factor: ${spe}%</span>
          </div>
        </div>
      `;
    };

    window.inv = function () {
      const l1 = getVal('l1');
      const l2 = getVal('l2');
      const l3 = getVal('l3');
      const lmIn = readInput('lm');
      const margin = lmIn.empty ? 25 : lmIn.num;
      const out = document.getElementById('iout');
      if (!out) return;

      if (l1 < 0 || l2 < 0 || l3 < 0) {
        out.innerHTML = '<span class="calc-err">Appliance load values cannot be negative.</span>';
        return;
      }

      const totalLoad = l1 + l2 + l3;
      if (totalLoad <= 0) {
        out.innerHTML = '<span class="calc-err">Enter at least one simultaneous load above 0 W.</span>';
        return;
      }
      if (!Number.isFinite(margin) || margin < 0 || margin > 200) {
        out.innerHTML = '<span class="calc-err">Enter a safety margin between 0% and 200%.</span>';
        return;
      }

      const exactRecommended = Number(((totalLoad * (100 + margin)) / 100).toFixed(6));
      const recommended = Math.ceil(exactRecommended);
      const totalLoadClean = Number(totalLoad.toFixed(2));
      const headroom = Number((recommended - totalLoad).toFixed(2));

      out.innerHTML = `
        <div class="result-box">
          <div class="result-primary">Suggested Continuous Rating: <strong>${recommended} W</strong></div>
          <div class="result-details">
            <span>Total Running Load: ${totalLoadClean} W</span> · 
            <span>Safety Margin: +${margin}% (${headroom} W headroom; check motor surge separately)</span>
          </div>
        </div>
      `;
    };
  }

  // Initialize all scripts on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initNavigation();
      initHeroSearch();
      initGuidesFilter();
      initTools();
    });
  } else {
    initNavigation();
    initHeroSearch();
    initGuidesFilter();
    initTools();
  }
})();
