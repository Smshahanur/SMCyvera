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
      // 6 Verified Interactive Tools (5 Dedicated Calculators + Android Troubleshooting Center)
      { title: 'Battery Runtime Calculator', cat: 'Solar & Power', type: 'Tool', url: '/battery-runtime.html', keywords: 'battery runtime calculator inverter hours backup estimator ah volts watts' },
      { title: 'Power to Energy Calculator', cat: 'Electronics', type: 'Tool', url: '/power-to-energy.html', keywords: 'power energy electricity kwh daily monthly yearly consumption calculator' },
      { title: 'Data Unit Converter (MB / GB)', cat: 'Internet', type: 'Tool', url: '/data-unit-converter.html', keywords: 'data unit converter mb gb mib gib tb decimal binary storage' },
      { title: 'Solar Panel Energy Estimator', cat: 'Solar & Power', type: 'Tool', url: '/solar-generation.html', keywords: 'solar energy daily output calculator watt hours peak sun hours generation' },
      { title: 'Inverter Load Calculator', cat: 'Solar & Power', type: 'Tool', url: '/inverter-sizing.html', keywords: 'inverter load sizing calculator wattage safety margin rating appliance' },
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

    function showCalcError(outEl, stepsId, msg) {
      outEl.innerHTML = `<span class="calc-err">${msg}</span>`;
      const stepsEl = document.getElementById(stepsId);
      if (stepsEl) {
        stepsEl.innerHTML = `<p><em>Calculation breakdown paused: ${msg}</em></p>`;
      }
    }

    // Dynamic "Add appliance" support for Inverter Load Calculator
    const addInvLoadBtn = document.getElementById('addInvLoadBtn');
    const invLoadsGrid = document.getElementById('invLoadsGrid');
    if (addInvLoadBtn && invLoadsGrid) {
      addInvLoadBtn.addEventListener('click', function () {
        const count = invLoadsGrid.querySelectorAll('.inv-load-input').length;
        if (count >= 12) {
          addInvLoadBtn.disabled = true;
          addInvLoadBtn.textContent = 'Max 12 loads';
          return;
        }
        const nextNum = count + 1;
        const label = document.createElement('label');
        label.textContent = `Load ${nextNum} (W)`;
        const input = document.createElement('input');
        input.id = `l${nextNum}`;
        input.className = 'inv-load-input';
        input.type = 'number';
        input.inputMode = 'decimal';
        input.value = '0';
        input.min = '0';
        input.step = 'any';
        label.appendChild(input);
        invLoadsGrid.appendChild(label);
        input.focus();
      });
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
      const idleIn = readInput('idle');
      const idle = idleIn.empty ? 0 : idleIn.num;
      const out = document.getElementById('out');
      if (!out) return;

      if (v <= 0 || ah <= 0) {
        showCalcError(out, 'batteryFormulaSteps', 'Please enter valid positive battery voltage (V) and capacity (Ah).');
        return;
      }
      if (w <= 0) {
        showCalcError(out, 'batteryFormulaSteps', 'Please enter an appliance load greater than 0 W.');
        return;
      }
      if (!Number.isFinite(dod) || dod <= 0 || dod > 100) {
        showCalcError(out, 'batteryFormulaSteps', 'Enter a Depth of Discharge (DoD) between 1% and 100%.');
        return;
      }
      if (!Number.isFinite(eff) || eff <= 0 || eff > 100) {
        showCalcError(out, 'batteryFormulaSteps', 'Enter an inverter / system efficiency between 1% and 100%.');
        return;
      }
      if (!Number.isFinite(idle) || idle < 0) {
        showCalcError(out, 'batteryFormulaSteps', 'Inverter idle draw cannot be negative.');
        return;
      }

      const totalWh = v * ah;
      const batteryUsableWh = totalWh * (dod / 100);
      const loadDcDrawW = w / (eff / 100);
      const totalDcDrawW = loadDcDrawW + idle;
      const rawHours = batteryUsableWh / totalDcDrawW;
      const roundedHours = Math.round(rawHours * 100) / 100;
      const totalMinutes = Math.round(roundedHours * 60);
      const wholeHours = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;
      const deliveredWh = w * rawHours;
      const estBatteryCurrent = totalDcDrawW / v;
      if (![totalWh, batteryUsableWh, loadDcDrawW, totalDcDrawW, rawHours, roundedHours, totalMinutes, deliveredWh, estBatteryCurrent].every(Number.isFinite)) {
        showCalcError(out, 'batteryFormulaSteps', 'Entered values exceed supported calculation range. Please enter smaller realistic values.');
        return;
      }
      const idleNote = idle > 0 ? `incl. ${idle} W inverter idle` : '0 W idle assumed; excludes cold &amp; Peukert sag';

      out.innerHTML = `
        <div class="result-box">
          <div class="result-primary">Estimated Runtime: <strong>${roundedHours.toFixed(2)} hours</strong> (~${wholeHours}h ${mins}m)</div>
          <div class="result-details">
            <span>Nominal Pack: ${totalWh.toFixed(0)} Wh</span> · 
            <span>Usable (${dod}% DoD): ${batteryUsableWh.toFixed(0)} Wh</span> · 
            <span>Delivered to Load (${eff}% eff.): ${deliveredWh.toFixed(0)} Wh</span> · 
            <span>Est. DC Draw: ~${estBatteryCurrent.toFixed(1)} A @ ${v} V (${idleNote})</span>
          </div>
          <div class="calc-formula-steps" style="margin-top:0.5rem; font-size:0.82rem; opacity:0.9; border-top:1px dashed rgba(5,104,71,0.22); padding-top:0.4rem;">
            <strong>Live Calculation Steps:</strong> Runtime = Usable Energy / Total DC Draw = (${v} V × ${ah} Ah × ${dod}%) / [(${w} W Delivered Load / ${eff}% Efficiency) + ${idle} W Inverter Idle] = ${batteryUsableWh.toFixed(0)} Wh / ${totalDcDrawW.toFixed(2)} W = ${roundedHours.toFixed(2)} hours.
          </div>
        </div>
      `;

      const formulaStepsEl = document.getElementById("batteryFormulaSteps");
      if (formulaStepsEl) {
        formulaStepsEl.innerHTML = `
          <p><strong>Current Active Input Calculation Breakdown:</strong></p>
          <ol>
            <li><strong>Nominal Battery Energy:</strong> Voltage (${v} V) × Capacity (${ah} Ah) = <strong>${totalWh.toFixed(0)} Wh</strong></li>
            <li><strong>Usable Energy Store:</strong> Nominal Energy (${totalWh.toFixed(0)} Wh) × Usable DoD (${dod}%) = <strong>${batteryUsableWh.toFixed(0)} Wh</strong></li>
            <li><strong>Battery-Side Power Draw (Adjusted for Efficiency):</strong> Delivered Appliance Load (${w} W) ÷ System Efficiency (${eff}%) = <strong>${loadDcDrawW.toFixed(2)} W</strong> (distinct from the <strong>${w} W</strong> delivered appliance power due to ${(100 - eff).toFixed(0)}% conversion losses).</li>
            <li><strong>Total DC Draw (Including Standby):</strong> Battery-Side Power Draw (${loadDcDrawW.toFixed(2)} W) + Inverter Idle Draw (${idle} W) = <strong>${totalDcDrawW.toFixed(2)} W</strong> (${estBatteryCurrent.toFixed(1)} A @ ${v} V).</li>
            <li><strong>Estimated Backup Runtime:</strong> Usable Energy (${batteryUsableWh.toFixed(0)} Wh) ÷ Total DC Draw (${totalDcDrawW.toFixed(2)} W) = <strong>${roundedHours.toFixed(2)} hours (~${wholeHours}h ${mins}m)</strong>.</li>
          </ol>
        `;
      }
    };

    window.energy = function () {
      const pw = getVal('pw');
      const ph = getVal('ph');
      const pdcIn = readInput('pdc');
      const pdc = document.getElementById('pdc') ? (pdcIn.empty ? 100 : pdcIn.num) : 100;
      const prateIn = readInput('prate');
      const prate = prateIn.empty ? 0 : prateIn.num;
      const currEl = document.getElementById('pcurr');
      const curr = currEl ? currEl.value : '$';
      const out = document.getElementById('eout');
      if (!out) return;

      if (currEl && !['₹', '$'].includes(curr)) {
        showCalcError(out, 'energyFormulaSteps', 'Please select a valid currency option (INR ₹ or USD $).');
        return;
      }
      if (pw <= 0 || ph <= 0) {
        showCalcError(out, 'energyFormulaSteps', 'Enter positive power (W) and daily operating hours.');
        return;
      }
      if (ph > 24) {
        showCalcError(out, 'energyFormulaSteps', 'Operating hours per day cannot exceed 24 hours.');
        return;
      }
      if (!Number.isFinite(pdc) || pdc <= 0 || pdc > 100) {
        showCalcError(out, 'energyFormulaSteps', 'Duty cycle must be between 1% and 100%.');
        return;
      }
      if (!Number.isFinite(prate) || prate < 0) {
        showCalcError(out, 'energyFormulaSteps', 'Electricity rate cannot be negative.');
        return;
      }

      const dailyWh = pw * ph * (pdc / 100);
      const dailyKwh = dailyWh / 1000;
      const monthlyKwh = dailyKwh * 30;
      const yearlyKwh = dailyKwh * 365;
      const dutyText = pdc < 100 ? ` · <span>${pdc}% duty cycle</span>` : '';
      const dailyCost = dailyKwh * prate;
      const monthlyCost = monthlyKwh * prate;
      const yearlyCost = yearlyKwh * prate;
      if (![dailyWh, dailyKwh, monthlyKwh, yearlyKwh, dailyCost, monthlyCost, yearlyCost].every(Number.isFinite)) {
        showCalcError(out, 'energyFormulaSteps', 'Entered values exceed supported calculation range. Please enter smaller realistic values.');
        return;
      }
      const costText = prate > 0
        ? ` · <span>Est. Cost (${curr}${prate.toFixed(2)}/kWh): ~${curr}${dailyCost.toFixed(2)}/day · ~${curr}${monthlyCost.toFixed(2)}/mo · ~${curr}${yearlyCost.toFixed(2)}/yr</span>`
        : ' · <span>Tariff not entered (energy only)</span>';

      out.innerHTML = `
        <div class="result-box">
          <div class="result-primary">Estimated Daily Energy: <strong>${dailyKwh.toFixed(2)} kWh/day</strong> (${dailyWh.toFixed(0)} Wh/day)</div>
          <div class="result-details">
            <span>~${monthlyKwh.toFixed(1)} kWh/month (30d)</span> · 
            <span>~${yearlyKwh.toFixed(1)} kWh/year (365d)</span>${dutyText}${costText}
          </div>
          <div class="calc-formula-steps" style="margin-top:0.5rem; font-size:0.82rem; opacity:0.9; border-top:1px dashed rgba(5,104,71,0.22); padding-top:0.4rem;">
            <strong>Live Calculation Steps:</strong> (${pw} W × ${ph} h × ${pdc}% duty) ÷ 1,000 = ${dailyKwh.toFixed(2)} kWh/day → ×30 = ${monthlyKwh.toFixed(1)} kWh/mo → ×365 = ${yearlyKwh.toFixed(1)} kWh/yr${prate > 0 ? ` @ ${curr}${prate.toFixed(2)}/kWh = ${curr}${monthlyCost.toFixed(2)}/mo` : ''}.
          </div>
        </div>
      `;

      const energyStepsEl = document.getElementById('energyFormulaSteps');
      if (energyStepsEl) {
        energyStepsEl.innerHTML = `
          <p><strong>Current Active Input Calculation Breakdown:</strong></p>
          <ol>
            <li><strong>Daily Energy (Wh):</strong> ${pw} W × ${ph} h/day × (${pdc}% ÷ 100) = <strong>${dailyWh.toFixed(1)} Wh/day</strong></li>
            <li><strong>Daily Energy (kWh):</strong> ${dailyWh.toFixed(1)} Wh ÷ 1,000 = <strong>${dailyKwh.toFixed(2)} kWh/day</strong></li>
            <li><strong>Monthly Energy (30 days):</strong> ${dailyKwh.toFixed(4).replace(/\.?0+$/, '')} kWh/day × 30 = <strong>${monthlyKwh.toFixed(1)} kWh/month</strong></li>
            <li><strong>Annual Energy (365 days):</strong> ${dailyKwh.toFixed(4).replace(/\.?0+$/, '')} kWh/day × 365 = <strong>${yearlyKwh.toFixed(1)} kWh/year</strong></li>
            <li><strong>Estimated Electricity Cost:</strong> ${prate > 0 ? `${curr}${prate.toFixed(2)}/kWh → <strong>${curr}${dailyCost.toFixed(2)}/day</strong> · <strong>${curr}${monthlyCost.toFixed(2)}/month</strong> · <strong>${curr}${yearlyCost.toFixed(2)}/year</strong>` : 'No tariff entered — enter a rate in ₹/kWh or $/kWh above to calculate cost.'}</li>
          </ol>
        `;
      }
    };

    window.dataConvert = function () {
      const dvIn = readInput('dv');
      const x = dvIn.num;
      const unitEl = document.getElementById('du');
      const u = unitEl ? unitEl.value : 'gb';
      const out = document.getElementById('dout');
      if (!out) return;

      if (dvIn.empty || !Number.isFinite(x) || x < 0) {
        showCalcError(out, 'dataFormulaSteps', 'Please enter a valid non-negative number.');
        return;
      }

      const factorMap = {
        b: 1,
        kb: 1e3,
        mb: 1e6,
        gb: 1e9,
        tb: 1e12,
        pb: 1e15,
        kib: 1024,
        mib: 1048576,
        gib: 1073741824,
        tib: 1099511627776,
        pib: 1125899906842624
      };
      const labelMap = {
        b: 'Bytes',
        kb: 'KB (10³)',
        mb: 'MB (10⁶)',
        gb: 'GB (10⁹)',
        tb: 'TB (10¹²)',
        pb: 'PB (10¹⁵)',
        kib: 'KiB (2¹⁰)',
        mib: 'MiB (2²⁰)',
        gib: 'GiB (2³⁰)',
        tib: 'TiB (2⁴⁰)',
        pib: 'PiB (2⁵⁰)'
      };
      if (!u || !Object.prototype.hasOwnProperty.call(factorMap, u)) {
        showCalcError(out, 'dataFormulaSteps', 'Please select a valid data storage unit.');
        return;
      }
      const factor = factorMap[u];
      const bytes = x * factor;
      const pb = bytes / 1e15;
      const tb = bytes / 1e12;
      const gb = bytes / 1e9;
      const mb = bytes / 1e6;
      const kb = bytes / 1e3;
      const pib = bytes / 1125899906842624;
      const tib = bytes / 1099511627776;
      const gib = bytes / 1073741824;
      const mib = bytes / 1048576;
      const kib = bytes / 1024;
      if (![bytes, pb, tb, gb, mb, kb, pib, tib, gib, mib, kib].every(Number.isFinite)) {
        showCalcError(out, 'dataFormulaSteps', 'Entered value exceeds supported calculation range. Please enter a smaller storage value.');
        return;
      }

      const fmt = (n, d = 4) => Number(n.toFixed(d)).toLocaleString(undefined, { maximumFractionDigits: d });

      let primaryHtml = '';
      let detailsHtml = '';
      if (u === 'b') {
        primaryHtml = `${x.toLocaleString()} Bytes`;
        detailsHtml = `<span>Decimal SI: ${fmt(kb, 3)} KB · ${fmt(mb, 6)} MB</span> · <span>Binary IEC: ${fmt(kib, 3)} KiB · ${fmt(mib, 6)} MiB</span>`;
      } else if (u === 'kb') {
        primaryHtml = `${x} KB = <strong>${fmt(kib, 3)} KiB</strong> (Binary IEC)`;
        detailsHtml = `<span>Decimal SI: ${bytes.toLocaleString()} B · ${fmt(mb, 4)} MB</span> · <span>Binary IEC: ${fmt(mib, 5)} MiB</span>`;
      } else if (u === 'pb') {
        primaryHtml = `${x} PB = <strong>${fmt(tb, 2)} TB</strong> (Decimal SI)`;
        detailsHtml = `<span>Binary IEC (OS view): ${fmt(pib, 4)} PiB (${fmt(tib, 2)} TiB)</span> · <span>${fmt(gb, 0)} GB</span>`;
      } else if (u === 'kib') {
        primaryHtml = `${x} KiB = <strong>${fmt(kb, 3)} KB</strong> (Decimal SI)`;
        detailsHtml = `<span>Binary IEC: ${bytes.toLocaleString()} B · ${fmt(mib, 5)} MiB</span> · <span>Decimal SI: ${fmt(mb, 5)} MB</span>`;
      } else if (u === 'pib') {
        primaryHtml = `${x} PiB = <strong>${fmt(tib, 2)} TiB</strong> (Binary IEC)`;
        detailsHtml = `<span>Decimal SI (drive label): ${fmt(pb, 4)} PB (${fmt(tb, 2)} TB)</span>`;
      } else if (u === 'tb') {
        primaryHtml = `${x} TB = <strong>${gb.toLocaleString()} GB</strong> (Decimal SI)`;
        detailsHtml = `<span>Binary IEC (OS view): ${tib.toFixed(3)} TiB (${gib.toLocaleString(undefined, { maximumFractionDigits: 1 })} GiB)</span> · <span>${mb.toLocaleString()} MB</span>`;
      } else if (u === 'tib') {
        primaryHtml = `${x} TiB = <strong>${gib.toLocaleString()} GiB</strong> (Binary IEC)`;
        detailsHtml = `<span>Decimal SI (drive label): ${tb.toFixed(4)} TB (${gb.toLocaleString(undefined, { maximumFractionDigits: 1 })} GB)</span>`;
      } else if (u === 'gb') {
        primaryHtml = `${x} GB = <strong>${mb.toLocaleString()} MB</strong> (Decimal SI)`;
        detailsHtml = `<span>Binary IEC: ${gib.toFixed(3)} GiB (${mib.toLocaleString(undefined, { maximumFractionDigits: 2 })} MiB)</span> · <span>${tb.toFixed(3)} TB</span>`;
      } else if (u === 'mb') {
        primaryHtml = `${x} MB = <strong>${gb.toFixed(3)} GB</strong> (Decimal SI)`;
        detailsHtml = `<span>Binary IEC: ${mib.toFixed(2)} MiB (${gib.toFixed(4)} GiB)</span> · <span>${kb.toLocaleString()} KB</span>`;
      } else if (u === 'gib') {
        primaryHtml = `${x} GiB = <strong>${mib.toLocaleString()} MiB</strong> (Binary IEC)`;
        detailsHtml = `<span>Decimal SI: ${gb.toFixed(3)} GB (${mb.toLocaleString(undefined, { maximumFractionDigits: 1 })} MB)</span> · <span>${tib.toFixed(4)} TiB</span>`;
      } else {
        primaryHtml = `${x} MiB = <strong>${gib.toFixed(4)} GiB</strong> (Binary IEC)`;
        detailsHtml = `<span>Decimal SI: ${mb.toFixed(3)} MB (${gb.toFixed(4)} GB)</span>`;
      }

      out.innerHTML = `
        <div class="result-box">
          <div class="result-primary">${primaryHtml}</div>
          <div class="result-details">${detailsHtml}</div>
          <div class="calc-formula-steps" style="margin-top:0.5rem; font-size:0.82rem; opacity:0.9; border-top:1px dashed rgba(5,104,71,0.22); padding-top:0.4rem;">
            <strong>Exact Bytes:</strong> ${x} × ${factor.toLocaleString()} = ${bytes.toLocaleString()} bytes
          </div>
        </div>
      `;

      const dataStepsEl = document.getElementById('dataFormulaSteps');
      if (dataStepsEl) {
        dataStepsEl.innerHTML = `
          <p><strong>Current Conversion Breakdown (${x} ${labelMap[u] || u.toUpperCase()}):</strong></p>
          <p><strong>Base Bytes:</strong> ${x} × ${factor.toLocaleString()} = <strong>${bytes.toLocaleString()} bytes</strong></p>
          <div class="table-container" style="margin-top:0.6rem;">
            <table>
              <thead><tr><th>Decimal SI (Base 1,000)</th><th>Binary IEC (Base 1,024)</th></tr></thead>
              <tbody>
                <tr><td>KB (10³): <strong>${fmt(kb, 4)} KB</strong></td><td>KiB (2¹⁰): <strong>${fmt(kib, 4)} KiB</strong></td></tr>
                <tr><td>MB (10⁶): <strong>${fmt(mb, 4)} MB</strong></td><td>MiB (2²⁰): <strong>${fmt(mib, 4)} MiB</strong></td></tr>
                <tr><td>GB (10⁹): <strong>${fmt(gb, 4)} GB</strong></td><td>GiB (2³⁰): <strong>${fmt(gib, 4)} GiB</strong></td></tr>
                <tr><td>TB (10¹²): <strong>${fmt(tb, 4)} TB</strong></td><td>TiB (2⁴⁰): <strong>${fmt(tib, 4)} TiB</strong></td></tr>
                <tr><td>PB (10¹⁵): <strong>${fmt(pb, 6)} PB</strong></td><td>PiB (2⁵⁰): <strong>${fmt(pib, 6)} PiB</strong></td></tr>
              </tbody>
            </table>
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
        showCalcError(out, 'solarFormulaSteps', 'Enter positive panel wattage (W) and peak-sun hours.');
        return;
      }
      if (sph > 24) {
        showCalcError(out, 'solarFormulaSteps', 'Peak-sun hours per day cannot exceed 24 hours.');
        return;
      }
      if (!Number.isFinite(spe) || spe <= 0 || spe > 100) {
        showCalcError(out, 'solarFormulaSteps', 'System derating efficiency must be between 1% and 100%.');
        return;
      }

      const deratedPeakW = spw * (spe / 100);
      const dailyWh = deratedPeakW * sph;
      const dailyKwh = dailyWh / 1000;
      const monthlyKwh = dailyKwh * 30;
      if (![deratedPeakW, dailyWh, dailyKwh, monthlyKwh].every(Number.isFinite)) {
        showCalcError(out, 'solarFormulaSteps', 'Entered values exceed supported calculation range. Please enter smaller realistic values.');
        return;
      }

      out.innerHTML = `
        <div class="result-box">
          <div class="result-primary">Estimated Daily Energy: <strong>${dailyKwh.toFixed(2)} kWh/day</strong> (${dailyWh.toFixed(0)} Wh/day)</div>
          <div class="result-details">
            <span>Est. Monthly Energy (30d): ~${monthlyKwh.toFixed(1)} kWh/month</span> · 
            <span>Est. Real-World Peak Power: ~${deratedPeakW.toFixed(0)} W (${(deratedPeakW / 1000).toFixed(2)} kW, ${spe}% of ${spw} W STC)</span>
          </div>
          <div class="calc-formula-steps" style="margin-top:0.5rem; font-size:0.82rem; opacity:0.9; border-top:1px dashed rgba(5,104,71,0.22); padding-top:0.4rem;">
            <strong>Live Calculation Steps:</strong> Peak Power = ${spw} W × ${spe}% = ${deratedPeakW.toFixed(1)} W · Daily Energy = (${deratedPeakW.toFixed(1)} W × ${sph} h) ÷ 1,000 = ${dailyKwh.toFixed(2)} kWh/day · Monthly Energy = ${dailyKwh.toFixed(3)} × 30 = ${monthlyKwh.toFixed(1)} kWh/mo.
          </div>
        </div>
      `;

      const solarStepsEl = document.getElementById('solarFormulaSteps');
      if (solarStepsEl) {
        solarStepsEl.innerHTML = `
          <p><strong>Current Active Input Calculation Breakdown:</strong></p>
          <ol>
            <li><strong>Estimated Real-World Peak Power (W / kW):</strong> STC Rated Array (${spw} W) × Derating Factor (${spe}%) = <strong>${deratedPeakW.toFixed(1)} W (${(deratedPeakW / 1000).toFixed(3)} kW)</strong>. <em>(Note: Power in W/kW is instantaneous output, distinct from energy in Wh/kWh.)</em></li>
            <li><strong>Estimated Daily Energy Generation (Wh/day):</strong> Derated Peak Power (${deratedPeakW.toFixed(1)} W) × Peak Sun Hours (${sph} h/day) = <strong>${dailyWh.toFixed(0)} Wh/day</strong>.</li>
            <li><strong>Estimated Daily Energy Generation (kWh/day):</strong> ${dailyWh.toFixed(0)} Wh ÷ 1,000 = <strong>${dailyKwh.toFixed(2)} kWh/day</strong>.</li>
            <li><strong>Estimated Monthly Energy Generation (30 days):</strong> ${dailyKwh.toFixed(3)} kWh/day × 30 = <strong>${monthlyKwh.toFixed(1)} kWh/month</strong>. <em>(Planning estimate; not guaranteed production.)</em></li>
          </ol>
        `;
      }
    };

    window.inv = function () {
      const dynamicInputs = Array.from(document.querySelectorAll('#invLoadsGrid .inv-load-input'));
      const fallbackIds = ['l1', 'l2', 'l3', 'l4'];
      const loadEntries = dynamicInputs.length
        ? dynamicInputs.map((el, idx) => {
            const raw = String(el.value).trim();
            return { label: `Load ${idx + 1}`, val: raw === '' ? 0 : Number(raw) };
          })
        : fallbackIds.filter(id => document.getElementById(id)).map((id, idx) => {
            const res = readInput(id);
            return {
              label: `Load ${idx + 1}`,
              val: res.empty ? 0 : res.num
            };
          });
      const loadValues = loadEntries.map(e => e.val);

      const lmIn = readInput('lm');
      const margin = lmIn.empty ? 25 : lmIn.num;
      const surgeIn = readInput('lsurge');
      const surgeLoad = document.getElementById('lsurge') ? (surgeIn.empty ? 0 : surgeIn.num) : 0;
      const multIn = readInput('lmult');
      const surgeMult = document.getElementById('lmult') ? (multIn.empty ? 4 : multIn.num) : 4;
      const out = document.getElementById('iout');
      if (!out) return;

      if (loadValues.some(val => !Number.isFinite(val) || val < 0)) {
        showCalcError(out, 'invFormulaSteps', 'Enter valid non-negative numbers (0 or greater) for all appliance loads.');
        return;
      }

      const totalLoad = loadValues.reduce((sum, val) => sum + val, 0);
      if (!Number.isFinite(totalLoad)) {
        showCalcError(out, 'invFormulaSteps', 'Entered loads exceed supported calculation range. Please enter smaller realistic values.');
        return;
      }
      if (totalLoad <= 0) {
        showCalcError(out, 'invFormulaSteps', 'Enter at least one simultaneous load above 0 W.');
        return;
      }
      if (!Number.isFinite(margin) || margin < 0 || margin > 200) {
        showCalcError(out, 'invFormulaSteps', 'Enter a safety margin between 0% and 200%.');
        return;
      }
      if (!Number.isFinite(surgeLoad) || surgeLoad < 0) {
        showCalcError(out, 'invFormulaSteps', 'Motor surge load cannot be negative.');
        return;
      }
      if (!Number.isFinite(surgeMult) || surgeMult < 1 || surgeMult > 8) {
        showCalcError(out, 'invFormulaSteps', 'Motor startup multiplier must be between 1× and 8×.');
        return;
      }

      const totalLoadClean = Number(totalLoad.toFixed(2));
      if (!Number.isFinite(totalLoadClean)) {
        showCalcError(out, 'invFormulaSteps', 'Entered loads exceed supported calculation range. Please enter smaller realistic values.');
        return;
      }
      if (surgeLoad > totalLoadClean) {
        showCalcError(out, 'invFormulaSteps', `Largest motor running load (${surgeLoad} W) cannot exceed Total Running Load (${totalLoadClean} W). Include that motor inside your appliance loads above.`);
        return;
      }

      const exactRecommended = Number(((totalLoadClean * (100 + margin)) / 100).toFixed(6));
      const recommended = Math.ceil(exactRecommended);
      const headroom = Number((recommended - totalLoadClean).toFixed(2));

      const activeLoads = loadEntries.filter(e => e.val > 0);
      const loadBreakdownText = activeLoads.map(e => `${e.label}: ${e.val} W`).join(' + ');

      let surgeHtml = '';
      let otherLoads = totalLoadClean;
      let peakSurgeW = totalLoadClean;
      let motorSurgeW = 0;
      if (surgeLoad > 0) {
        otherLoads = Math.max(0, Number((totalLoadClean - surgeLoad).toFixed(2)));
        motorSurgeW = Number((surgeLoad * surgeMult).toFixed(2));
        peakSurgeW = Math.ceil(otherLoads + motorSurgeW);
        surgeHtml = ` · <span>Est. Peak Startup Surge: <strong>${peakSurgeW} W</strong> (${surgeLoad} W × ${surgeMult}× + ${Number(otherLoads.toFixed(1))} W other non-motor loads)</span>`;
      }
      if (![exactRecommended, recommended, headroom, otherLoads, motorSurgeW, peakSurgeW].every(Number.isFinite)) {
        showCalcError(out, 'invFormulaSteps', 'Entered loads exceed supported calculation range. Please enter smaller realistic values.');
        return;
      }

      out.innerHTML = `
        <div class="result-box">
          <div class="result-primary">Suggested Continuous Rating: <strong>${recommended} W</strong></div>
          <div class="result-details">
            <span>Individual Loads: ${loadBreakdownText} = ${totalLoadClean} W</span> · 
            <span>Margin: +${margin}% (${headroom} W headroom)</span>${surgeHtml}
          </div>
          <div class="calc-formula-steps" style="margin-top:0.5rem; font-size:0.82rem; opacity:0.9; border-top:1px dashed rgba(5,104,71,0.22); padding-top:0.4rem;">
            <strong>Live Calculation Steps:</strong> Continuous = ceil(${totalLoadClean} W × (1 + ${margin}%)) = ${recommended} W${surgeLoad > 0 ? ` · Peak Startup Surge = ${Number(otherLoads.toFixed(1))} W non-motor loads + (${surgeLoad} W × ${surgeMult}×) = ${peakSurgeW} W` : ''}.
          </div>
        </div>
      `;

      const invStepsEl = document.getElementById('invFormulaSteps');
      if (invStepsEl) {
        invStepsEl.innerHTML = `
          <p><strong>Current Active Input Calculation Breakdown:</strong></p>
          <ol>
            <li><strong>Individual Simultaneous Running Loads:</strong> ${activeLoads.map(e => `${e.label} (${e.val} W)`).join(' + ')} = <strong>${totalLoadClean} W total continuous running load</strong>.</li>
            <li><strong>Design Margin &amp; Continuous Inverter Rating:</strong> ${totalLoadClean} W + ${margin}% headroom (+${headroom} W) = <strong>${recommended} W suggested continuous rating</strong>.</li>
            <li><strong>Motor Startup Surge (Applied Only to Largest Motor Load):</strong> ${surgeLoad > 0 ? `Remaining non-motor running loads (${Number(otherLoads.toFixed(1))} W) + Largest motor startup surge (${surgeLoad} W × ${surgeMult}× = ${motorSurgeW} W) = <strong>${peakSurgeW} W peak startup requirement</strong>. (Startup multiplier is NOT applied to non-motor loads; if multiple motors start at the exact same instant, combine their locked-rotor surges separately.)` : 'No inductive motor surge entered (0 W) — continuous rating governs sizing.'}</li>
          </ol>
        `;
      }
    };

    window.resetEnergy = function () {
      const defaults = { pw: '100', ph: '8', pdc: '100', prate: '' };
      Object.entries(defaults).forEach(([id, v]) => { const el = document.getElementById(id); if (el) el.value = v; });
      const curr = document.getElementById('pcurr'); if (curr) curr.value = '₹';
      const out = document.getElementById('eout'); if (out) out.textContent = 'Enter appliance wattage, operating hours, and optional tariff above, then click Calculate Energy & Cost.';
      const steps = document.getElementById('energyFormulaSteps'); if (steps) steps.innerHTML = '<p><em>Click "Calculate Energy &amp; Cost" above to view the live step-by-step breakdown for your current inputs.</em></p>';
    };

    window.resetDataConvert = function () {
      const dv = document.getElementById('dv'); if (dv) dv.value = '1';
      const du = document.getElementById('du'); if (du) du.value = 'gb';
      const out = document.getElementById('dout'); if (out) out.textContent = 'Enter a numeric value and select a unit above, then click Convert Storage Unit.';
      const steps = document.getElementById('dataFormulaSteps'); if (steps) steps.innerHTML = '<p><em>Click "Convert Storage Unit" above to view the live byte breakdown and decimal SI vs. binary IEC table.</em></p>';
    };

    window.resetSolar = function () {
      const defaults = { spw: '400', sph: '4.5', spe: '78' };
      Object.entries(defaults).forEach(([id, v]) => { const el = document.getElementById(id); if (el) el.value = v; });
      const out = document.getElementById('sout'); if (out) out.textContent = 'Enter panel wattage, peak-sun hours, and derating efficiency above, then click Calculate Solar Yield.';
      const steps = document.getElementById('solarFormulaSteps'); if (steps) steps.innerHTML = '<p><em>Click "Calculate Solar Yield" above to view the live breakdown separating peak power (W) from energy generation (kWh).</em></p>';
    };

    window.resetBattery = function () {
      const defaults = { v: '12', ah: '100', w: '200', dod: '80', eff: '90', idle: '0' };
      Object.entries(defaults).forEach(([id, v]) => { const el = document.getElementById(id); if (el) el.value = v; });
      const out = document.getElementById('out'); if (out) out.textContent = 'Enter your battery and load values above and click Calculate Runtime.';
      const steps = document.getElementById('batteryFormulaSteps'); if (steps) steps.innerHTML = '<p><em>Click "Calculate Runtime" above to load the live step-by-step calculation breakdown for your current inputs.</em></p>';
    };

    window.resetInv = function () {
      const defaults = { l1: '150', l2: '140', l3: '110', l4: '0', lm: '25', lsurge: '150', lmult: '4' };
      document.querySelectorAll('#invLoadsGrid .inv-load-input').forEach(el => {
        if (!(el.id in defaults)) el.value = '0';
      });
      Object.entries(defaults).forEach(([id, v]) => { const el = document.getElementById(id); if (el) el.value = v; });
      const out = document.getElementById('iout'); if (out) out.textContent = 'Enter your simultaneous appliance loads and click Calculate Inverter Size.';
      const steps = document.getElementById('invFormulaSteps'); if (steps) steps.innerHTML = '<p><em>Click "Calculate Inverter Size" above to view individual appliance loads, design margin, and motor surge steps.</em></p>';
    };

    // Live recalculation when inputs change on each dedicated calculator page
    function bindLive(ids, fn) {
      ids.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', fn);
        el.addEventListener('change', fn);
      });
    }
    if (document.getElementById('out')) bindLive(['v', 'ah', 'w', 'dod', 'eff', 'idle'], window.calc);
    if (document.getElementById('eout')) bindLive(['pw', 'ph', 'pdc', 'pcurr', 'prate'], window.energy);
    if (document.getElementById('dout')) bindLive(['dv', 'du'], window.dataConvert);
    if (document.getElementById('sout')) bindLive(['spw', 'sph', 'spe'], window.solar);
    if (document.getElementById('iout')) {
      bindLive(['lm', 'lsurge', 'lmult'], window.inv);
      if (invLoadsGrid) {
        invLoadsGrid.addEventListener('input', window.inv);
        invLoadsGrid.addEventListener('change', window.inv);
      }
    }
  }

  // 5. Contact Page Clipboard Helpers (Static-site friendly alternative to mailto:)
  function initContactHelper() {
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const copyMessageBtn = document.getElementById('copyMessageBtn');
    const statusEl = document.getElementById('contactCopyStatus');
    if (!copyEmailBtn && !copyMessageBtn) return;

    function copyText(text, successMsg) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          if (statusEl) statusEl.textContent = successMsg;
        }).catch(function () {
          fallbackCopy(text, successMsg);
        });
      } else {
        fallbackCopy(text, successMsg);
      }
    }

    function fallbackCopy(text, successMsg) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        if (statusEl) statusEl.textContent = successMsg;
      } catch (e) {
        if (statusEl) statusEl.textContent = 'Copy unavailable in this browser — please email smcyvera@gmail.com directly.';
      }
      document.body.removeChild(ta);
    }

    if (copyEmailBtn) {
      copyEmailBtn.addEventListener('click', function () {
        copyText('smcyvera@gmail.com', 'Copied smcyvera@gmail.com to clipboard.');
      });
    }

    if (copyMessageBtn) {
      copyMessageBtn.addEventListener('click', function () {
        const name = (document.getElementById('contactName') || {}).value || '';
        const email = (document.getElementById('contactEmail') || {}).value || '';
        const message = (document.getElementById('contactMessage') || {}).value || '';
        if (!message.trim()) {
          if (statusEl) statusEl.textContent = 'Enter your message above first, then click Copy Message for Webmail.';
          return;
        }
        const formatted = `To: smcyvera@gmail.com\nSubject: SMCyvera Feedback / Correction\n\nName: ${name.trim() || '(not provided)'}\nReply Email: ${email.trim() || '(not provided)'}\n\n${message.trim()}`;
        copyText(formatted, 'Copied formatted message to clipboard — paste into Gmail/webmail addressed to smcyvera@gmail.com.');
      });
    }
  }

  // Initialize all scripts on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initNavigation();
      initHeroSearch();
      initGuidesFilter();
      initTools();
      initContactHelper();
    });
  } else {
    initNavigation();
    initHeroSearch();
    initGuidesFilter();
    initTools();
    initContactHelper();
  }


})();
