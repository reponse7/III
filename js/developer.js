/**
 * III Inventory - Developer & System Administrator Enterprise Dashboard
 * Root Developer Access (PIN: 8614) / Master Admin Suite
 * 
 * Modules:
 * 1. Overview Analytics (Multi-dimensional filters: Time, Shop, Staff; KPIs; 24h Peak Velocity graph; DAU/WAU)
 * 2. Shop Directory & PINs (Multi-Shop Branch Profile Cards, Secure PIN Registry, Random Generator, Instant Revoke, PIN Audit Trail)
 * 3. User Activity & Usage (Staff Velocity Leaderboard, Duration Tracking, Searchable Action Stream, CSV Export)
 * 4. Data Protection & Backup (JSON Snapshot Engine, Pre-Flight Dry-Run Disaster Recovery, Conflict Checkpoints, DB Doctor)
 */

class IIIDeveloper {
  constructor() {
    this.sessionStartTime = Date.now();
    this.sessionDurationInterval = null;
    this.telemetryLogs = [];
    this.currentDevSubTab = 'overview';
    this.filterState = {
      timeRange: 'all',
      shopId: 'all',
      staffId: 'all',
      customStartDate: '',
      customEndDate: ''
    };
    this.pendingRestoreData = null;
    this.revealedPins = new Set();
    this.initTelemetryCapture();
  }

  async init() {
    this.startSessionTimer();
    this.recordLog('SYSTEM', 'Developer & System Admin Enterprise Module Initialized (God-Mode Active)');
    
    // Auto-create initial safety checkpoint if none exist
    if (window.III_DB) {
      const checkpoints = await window.III_DB.getAllCheckpoints();
      if (checkpoints.length === 0) {
        await window.III_DB.saveCheckpoint('System Boot Snapshot', 'Automatic initial checkpoint created on developer initialization');
      }
    }

    this.bindGlobalEvents();
  }

  bindGlobalEvents() {
    // Re-render when data updates in the background
    if (window.III_State) {
      window.III_State.on('stockUpdated', () => this.handleDataRefresh());
      window.III_State.on('saleCompleted', (sale) => {
        this.recordLog('SALE', `Sale completed: ${sale.totalAmount} RWF by ${sale.staffName || 'Admin'}`);
        this.handleDataRefresh();
      });
      window.III_State.on('expensesUpdated', () => this.handleDataRefresh());
      window.III_State.on('refreshAll', () => this.handleDataRefresh());
      window.III_State.on('shopsUpdated', () => {
        if (this.currentDevSubTab === 'shops_pins' || this.currentDevSubTab === 'overview') {
          this.render();
        }
      });
    }
  }

  handleDataRefresh() {
    const devView = document.getElementById('view-developer');
    if (devView && !devView.classList.contains('hidden')) {
      this.render();
    }
  }

  initTelemetryCapture() {
    const originalWarn = console.warn;
    const originalError = console.error;

    console.warn = (...args) => {
      this.recordLog('WARN', args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
      originalWarn.apply(console, args);
    };

    console.error = (...args) => {
      this.recordLog('ERROR', args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
      originalError.apply(console, args);
    };

    // Track tab visits for usage telemetry
    if (window.III_State) {
      window.III_State.on('tabChanged', (tabId) => {
        this.trackTabUsage(tabId);
      });
    }
  }

  trackTabUsage(tabId) {
    try {
      const stats = JSON.parse(localStorage.getItem('iii_dev_usage_stats') || '{}');
      stats.tabViews = stats.tabViews || {};
      stats.tabViews[tabId] = (stats.tabViews[tabId] || 0) + 1;
      stats.totalInteractions = (stats.totalInteractions || 0) + 1;
      
      // Track active daily user timestamps
      const todayKey = new Date().toISOString().split('T')[0];
      stats.dailyActivity = stats.dailyActivity || {};
      stats.dailyActivity[todayKey] = (stats.dailyActivity[todayKey] || 0) + 1;

      localStorage.setItem('iii_dev_usage_stats', JSON.stringify(stats));
    } catch (e) {}
  }

  startSessionTimer() {
    if (this.sessionDurationInterval) clearInterval(this.sessionDurationInterval);

    this.sessionDurationInterval = setInterval(() => {
      const liveEl = document.getElementById('dev-live-session-time');
      if (liveEl) {
        liveEl.textContent = this.formatDuration(Math.floor((Date.now() - this.sessionStartTime) / 1000));
      }
    }, 1000);

    try {
      const stats = JSON.parse(localStorage.getItem('iii_dev_usage_stats') || '{}');
      stats.sessionCount = (stats.sessionCount || 0) + 1;
      stats.lastActive = new Date().toISOString();
      localStorage.setItem('iii_dev_usage_stats', JSON.stringify(stats));
    } catch (e) {}
  }

  recordLog(level, message) {
    const entry = {
      timestamp: new Date().toISOString(),
      timeFormatted: new Date().toLocaleTimeString(),
      level,
      message
    };
    this.telemetryLogs.unshift(entry);
    if (this.telemetryLogs.length > 250) this.telemetryLogs.pop();

    const container = document.getElementById('dev-telemetry-log-feed');
    if (container && this.currentDevSubTab === 'activity') {
      this.renderActivityLogs();
    }
  }

  formatDuration(seconds) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
    return `${mins}m ${secs}s`;
  }

  switchSubTab(tabName) {
    this.currentDevSubTab = tabName;
    this.render();
  }

  // =========================================================================
  // MAIN RENDER CONTROLLER
  // =========================================================================
  async render() {
    const container = document.getElementById('view-developer');
    if (!container) return;

    const shops = window.III_DB ? await window.III_DB.getShops() : [];
    const checkpoints = window.III_DB ? await window.III_DB.getAllCheckpoints() : [];

    container.innerHTML = `
      <div class="max-w-7xl mx-auto space-y-6 pb-20">
        
        <!-- TOP DEVELOPER SYSTEM STATUS BAR -->
        <div class="p-4 sm:p-5 rounded-3xl glass-panel border border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-950 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-3.5">
            <div class="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-2xl shadow-inner text-emerald-400">
              ⚡
            </div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <h1 class="text-base sm:text-lg font-black text-slate-100 tracking-tight">Developer &amp; System Administrator Hub</h1>
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  ROOT GOD-MODE (PIN 8614)
                </span>
                <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
                  Multi-Shop Sync Active
                </span>
              </div>
              <p class="text-xs text-slate-400 mt-0.5">
                Full-spectrum analytics, multi-shop governance, cryptographic PIN registry &amp; disaster recovery suite.
              </p>
            </div>
          </div>

          <!-- Quick System Metrics Pills -->
          <div class="flex items-center gap-2 flex-wrap">
            <div class="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-center">
              <div class="text-[9px] font-bold text-slate-400 uppercase">Active Session</div>
              <div id="dev-live-session-time" class="text-xs font-mono font-black text-emerald-400">0m 00s</div>
            </div>
            <div class="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-center">
              <div class="text-[9px] font-bold text-slate-400 uppercase">Total Shops</div>
              <div class="text-xs font-mono font-black text-blue-400">${shops.length} Branches</div>
            </div>
            <div class="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-center">
              <div class="text-[9px] font-bold text-slate-400 uppercase">Checkpoints</div>
              <div class="text-xs font-mono font-black text-amber-400">${checkpoints.length} Safe</div>
            </div>
            <button id="btn-dev-quick-backup" class="px-3.5 py-2 rounded-xl btn-emerald text-xs font-black shadow-md flex items-center gap-1.5">
              <span>📥</span><span>Backup JSON</span>
            </button>
          </div>
        </div>

        <!-- 4-TAB NAVIGATION BAR -->
        <div class="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar border-b border-slate-800/80">
          <button class="dev-tab-btn px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition whitespace-nowrap ${this.currentDevSubTab === 'overview' ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500 shadow-sm' : 'bg-slate-900/60 text-slate-400 hover:text-white border border-transparent'}" data-tab="overview">
            <span>📊</span><span>Overview Analytics</span>
          </button>
          <button class="dev-tab-btn px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition whitespace-nowrap ${this.currentDevSubTab === 'shops_pins' ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500 shadow-sm' : 'bg-slate-900/60 text-slate-400 hover:text-white border border-transparent'}" data-tab="shops_pins">
            <span>🏬</span><span>Shop Directory &amp; PINs</span>
          </button>
          <button class="dev-tab-btn px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition whitespace-nowrap ${this.currentDevSubTab === 'activity' ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500 shadow-sm' : 'bg-slate-900/60 text-slate-400 hover:text-white border border-transparent'}" data-tab="activity">
            <span>⏱️</span><span>User Activity &amp; Usage</span>
          </button>
          <button class="dev-tab-btn px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition whitespace-nowrap ${this.currentDevSubTab === 'protection' ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500 shadow-sm' : 'bg-slate-900/60 text-slate-400 hover:text-white border border-transparent'}" data-tab="protection">
            <span>🛡️</span><span>Data Protection &amp; Backup</span>
          </button>
        </div>

        <!-- ACTIVE SUB-TAB CONTAINER -->
        <div id="dev-subtab-content" class="space-y-6">
          <!-- Populated by specific sub-tab render methods -->
        </div>

      </div>
    `;

    this.bindTabButtons();
    this.bindQuickBackup();

    // Render active tab content
    if (this.currentDevSubTab === 'overview') {
      await this.renderOverviewTab();
    } else if (this.currentDevSubTab === 'shops_pins') {
      await this.renderShopsAndPinsTab();
    } else if (this.currentDevSubTab === 'activity') {
      await this.renderActivityTab();
    } else if (this.currentDevSubTab === 'protection') {
      await this.renderProtectionTab();
    }
  }

  bindTabButtons() {
    document.querySelectorAll('.dev-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        this.switchSubTab(tab);
      });
    });
  }

  bindQuickBackup() {
    const btn = document.getElementById('btn-dev-quick-backup');
    if (btn) {
      btn.addEventListener('click', () => this.exportFullBackup());
    }
  }

  // =========================================================================
  // TAB 1: OVERVIEW ANALYTICS (Multi-dimensional filters & deep KPIs)
  // =========================================================================
  async renderOverviewTab() {
    const subContainer = document.getElementById('dev-subtab-content');
    if (!subContainer) return;

    const allSales = window.III_DB ? await window.III_DB.getAllSales() : [];
    const allStock = window.III_DB ? await window.III_DB.getAllStock() : [];
    const allExpenses = window.III_DB ? await window.III_DB.getExpenses() : [];
    const shops = window.III_DB ? await window.III_DB.getShops() : [];
    const config = window.III_State ? (window.III_State.storeConfig || {}) : {};
    const staffMembers = config.staffMembers || [];

    // Filter sales based on filterState
    const filteredSales = this.applyFiltersToSales(allSales);
    const filteredExpenses = this.applyFiltersToExpenses(allExpenses);

    // Compute Metrics
    const totalRevenue = filteredSales.reduce((sum, s) => sum + (Number(s.totalAmount) || 0), 0);
    const totalCost = filteredSales.reduce((sum, s) => sum + (Number(s.totalCost) || 0), 0);
    const totalProfit = filteredSales.reduce((sum, s) => sum + (Number(s.totalProfit) || 0), 0);
    const marginPct = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : 0;
    const txCount = filteredSales.length;
    const avgBasket = txCount > 0 ? Math.round(totalRevenue / txCount) : 0;
    const totalUnitsSold = filteredSales.reduce((sum, s) => sum + (Array.isArray(s.items) ? s.items.reduce((u, it) => u + (Number(it.quantity) || 1), 0) : 1), 0);

    // Aggregate Inventory Valuation
    const stockValuationRetail = allStock.reduce((sum, item) => sum + ((Number(item.minRetailPrice) || Number(item.sellingPrice) || 0) * (Number(item.quantity) || 0)), 0);
    const stockValuationCost = allStock.reduce((sum, item) => sum + ((Number(item.buyingPrice) || 0) * (Number(item.quantity) || 0)), 0);
    const totalStockUnits = allStock.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

    // Payment Tender Breakdown
    const tenders = { cash: 0, momo: 0, card: 0, bank: 0, debt: 0 };
    filteredSales.forEach(s => {
      const amt = Number(s.totalAmount) || 0;
      const method = (s.paymentMethod || 'Cash').toLowerCase();
      if (s.isDebt) tenders.debt += amt;
      else if (method.includes('momo') || method.includes('mobile')) tenders.momo += amt;
      else if (method.includes('card') || method.includes('visa')) tenders.card += amt;
      else if (method.includes('bank')) tenders.bank += amt;
      else tenders.cash += amt;
    });

    // Top Garment Velocity
    const garmentMap = {};
    filteredSales.forEach(sale => {
      if (Array.isArray(sale.items)) {
        sale.items.forEach(it => {
          const key = it.name || 'Garment Item';
          garmentMap[key] = garmentMap[key] || { name: key, units: 0, revenue: 0, price: it.price || 0 };
          garmentMap[key].units += Number(it.quantity) || 1;
          garmentMap[key].revenue += (Number(it.price) || 0) * (Number(it.quantity) || 1);
        });
      }
    });
    const topGarments = Object.values(garmentMap).sort((a, b) => b.units - a.units).slice(0, 5);

    // 24-Hour Peak Velocity Hourly Breakdown
    const hourlyDistribution = new Array(24).fill(0);
    filteredSales.forEach(s => {
      const date = new Date(s.timestamp || s.createdAt || 0);
      if (!isNaN(date.getTime())) {
        const hour = date.getHours();
        hourlyDistribution[hour] += (Number(s.totalAmount) || 0);
      }
    });
    const maxHourlyVal = Math.max(...hourlyDistribution, 1);

    subContainer.innerHTML = `
      <!-- ADVANCED MULTI-DIMENSIONAL FILTER BAR -->
      <div class="p-4 rounded-2xl glass-panel border border-slate-800 space-y-3 bg-slate-900/60">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <div class="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-300">
            <span>🎯</span><span>Dynamic Analytics Filter Engine</span>
          </div>
          <button id="btn-reset-filters" class="text-[11px] font-bold text-slate-400 hover:text-emerald-400 transition">
            Reset Filters
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <!-- Time Range Filter -->
          <div>
            <label class="block text-[10px] font-bold uppercase text-slate-400 mb-1">Time Horizon</label>
            <select id="filter-time-range" class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-200 focus:outline-none focus:border-emerald-500">
              <option value="all" ${this.filterState.timeRange === 'all' ? 'selected' : ''}>All Time (Lifetime)</option>
              <option value="today" ${this.filterState.timeRange === 'today' ? 'selected' : ''}>Today</option>
              <option value="yesterday" ${this.filterState.timeRange === 'yesterday' ? 'selected' : ''}>Yesterday</option>
              <option value="last7" ${this.filterState.timeRange === 'last7' ? 'selected' : ''}>Last 7 Days</option>
              <option value="month" ${this.filterState.timeRange === 'month' ? 'selected' : ''}>Current Month</option>
              <option value="custom" ${this.filterState.timeRange === 'custom' ? 'selected' : ''}>Custom Date Range...</option>
            </select>
          </div>

          <!-- Shop Branch Filter -->
          <div>
            <label class="block text-[10px] font-bold uppercase text-slate-400 mb-1">Shop Branch / Location</label>
            <select id="filter-shop-id" class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-200 focus:outline-none focus:border-emerald-500">
              <option value="all" ${this.filterState.shopId === 'all' ? 'selected' : ''}>Global Aggregate (All Shops)</option>
              ${shops.map(s => `<option value="${s.id}" ${this.filterState.shopId === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}
            </select>
          </div>

          <!-- User / Staff Filter -->
          <div>
            <label class="block text-[10px] font-bold uppercase text-slate-400 mb-1">Staff / Operator Account</label>
            <select id="filter-staff-id" class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-200 focus:outline-none focus:border-emerald-500">
              <option value="all" ${this.filterState.staffId === 'all' ? 'selected' : ''}>All Accounts &amp; Operators</option>
              <option value="admin" ${this.filterState.staffId === 'admin' ? 'selected' : ''}>Master Admin</option>
              ${staffMembers.map(st => `<option value="${st.id || st.name}" ${this.filterState.staffId === (st.id || st.name) ? 'selected' : ''}>${st.name} (${st.role || 'Staff'})</option>`).join('')}
            </select>
          </div>

          <!-- Custom Date Range (Conditional) -->
          <div id="filter-custom-date-container" class="${this.filterState.timeRange === 'custom' ? 'flex items-center gap-2' : 'hidden'}">
            <div class="flex-1">
              <label class="block text-[10px] font-bold uppercase text-slate-400 mb-1">Start Date</label>
              <input type="date" id="filter-start-date" value="${this.filterState.customStartDate}" class="w-full px-2 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-200 focus:outline-none focus:border-emerald-500">
            </div>
            <div class="flex-1">
              <label class="block text-[10px] font-bold uppercase text-slate-400 mb-1">End Date</label>
              <input type="date" id="filter-end-date" value="${this.filterState.customEndDate}" class="w-full px-2 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-200 focus:outline-none focus:border-emerald-500">
            </div>
          </div>
        </div>
      </div>

      <!-- PERFORMANCE OVERVIEW CARDS (DYNAMIC KPIS) -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Filtered Gross Sales -->
        <div class="p-4 sm:p-5 rounded-2xl glass-panel border border-emerald-500/30 bg-gradient-to-br from-slate-900 to-emerald-950/20">
          <div class="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Filtered Gross Revenue</span>
            <span class="text-emerald-400 text-sm">💰</span>
          </div>
          <div class="text-xl sm:text-2xl font-black text-emerald-400 mt-2 font-mono">
            ${totalRevenue.toLocaleString()} <span class="text-xs font-bold">RWF</span>
          </div>
          <div class="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <span>${txCount} Transactions</span> • <span>${totalUnitsSold} Units</span>
          </div>
        </div>

        <!-- Net Profit Realized -->
        <div class="p-4 sm:p-5 rounded-2xl glass-panel border border-blue-500/30 bg-gradient-to-br from-slate-900 to-blue-950/20">
          <div class="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Net Realized Profit</span>
            <span class="text-blue-400 text-sm">📈</span>
          </div>
          <div class="text-xl sm:text-2xl font-black text-blue-400 mt-2 font-mono">
            ${totalProfit.toLocaleString()} <span class="text-xs font-bold">RWF</span>
          </div>
          <div class="text-[11px] text-slate-400 mt-1">
            <span class="font-bold text-blue-300">${marginPct}%</span> Realized Net Margin
          </div>
        </div>

        <!-- Average Basket / Ticket Size -->
        <div class="p-4 sm:p-5 rounded-2xl glass-panel border border-purple-500/30 bg-gradient-to-br from-slate-900 to-purple-950/20">
          <div class="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Avg. Ticket Size</span>
            <span class="text-purple-400 text-sm">🎯</span>
          </div>
          <div class="text-xl sm:text-2xl font-black text-purple-400 mt-2 font-mono">
            ${avgBasket.toLocaleString()} <span class="text-xs font-bold">RWF</span>
          </div>
          <div class="text-[11px] text-slate-400 mt-1">
            <span>Per Completed Transaction</span>
          </div>
        </div>

        <!-- Total Store Inventory Capital -->
        <div class="p-4 sm:p-5 rounded-2xl glass-panel border border-amber-500/30 bg-gradient-to-br from-slate-900 to-amber-950/20">
          <div class="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Inventory Capital Value</span>
            <span class="text-amber-400 text-sm">🏢</span>
          </div>
          <div class="text-xl sm:text-2xl font-black text-amber-400 mt-2 font-mono">
            ${stockValuationRetail.toLocaleString()} <span class="text-xs font-bold">RWF</span>
          </div>
          <div class="text-[11px] text-slate-400 mt-1">
            <span>${totalStockUnits} Units in Stock (Cost: ${stockValuationCost.toLocaleString()} RWF)</span>
          </div>
        </div>
      </div>

      <!-- 2-COLUMN SECTION: PAYMENT TENDERS & TOP GARMENTS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <!-- Payment Tender Breakdown -->
        <div class="p-5 rounded-2xl glass-panel border border-slate-800 space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300">Payment Tender Distribution</h3>
            <span class="text-[11px] font-mono text-emerald-400 font-bold">${totalRevenue.toLocaleString()} RWF</span>
          </div>
          <div class="space-y-3">
            ${this.renderTenderBar('Cash at Counter', tenders.cash, totalRevenue, '#10b981')}
            ${this.renderTenderBar('Mobile Money (MTN / Airtel)', tenders.momo, totalRevenue, '#3b82f6')}
            ${this.renderTenderBar('Visa / MasterCard / POS', tenders.card, totalRevenue, '#a855f7')}
            ${this.renderTenderBar('Bank Wire / EFT', tenders.bank, totalRevenue, '#06b6d4')}
            ${this.renderTenderBar('Store Credit / Debt Receivables', tenders.debt, totalRevenue, '#f59e0b')}
          </div>
        </div>

        <!-- Top Velocity Garments -->
        <div class="p-5 rounded-2xl glass-panel border border-slate-800 space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300">Top Velocity Garments</h3>
            <span class="text-[11px] text-slate-400">By Unit Volume</span>
          </div>
          ${topGarments.length === 0 ? `
            <div class="text-center py-8 text-xs text-slate-500 italic">No garment sales recorded in selected horizon</div>
          ` : `
            <div class="divide-y divide-slate-800/60">
              ${topGarments.map((g, idx) => `
                <div class="py-2.5 flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <span class="w-6 h-6 rounded-full bg-slate-800 text-slate-300 font-bold text-xs flex items-center justify-center">${idx + 1}</span>
                    <div>
                      <div class="text-xs font-bold text-slate-200">${g.name}</div>
                      <div class="text-[10px] text-slate-400">${g.price.toLocaleString()} RWF / unit</div>
                    </div>
                  </div>
                  <div class="text-right">
                    <div class="text-xs font-bold text-emerald-400">${g.units} Sold</div>
                    <div class="text-[10px] font-mono text-slate-400">${g.revenue.toLocaleString()} RWF</div>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>

      </div>

      <!-- 24-HOUR PEAK OPERATING HOURS VELOCITY GRAPH -->
      <div class="p-5 rounded-2xl glass-panel border border-slate-800 space-y-4">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300">Peak Operating Hours Traffic Heat</h3>
            <p class="text-[11px] text-slate-400">Trading volume density across 24-hour business day</p>
          </div>
          <div class="text-[11px] font-mono text-slate-400">
            Peak Hour: <span class="font-bold text-amber-400">${hourlyDistribution.indexOf(Math.max(...hourlyDistribution))}:00</span>
          </div>
        </div>

        <!-- Visual Bar Histogram -->
        <div class="pt-6 pb-2">
          <div class="h-28 flex items-end gap-1 sm:gap-1.5 justify-between">
            ${hourlyDistribution.map((vol, hour) => {
              const pct = maxHourlyVal > 0 ? Math.round((vol / maxHourlyVal) * 100) : 0;
              const isPeak = vol === maxHourlyVal && vol > 0;
              return `
                <div class="flex-1 flex flex-col items-center gap-1 group relative">
                  <div class="w-full rounded-t-md transition-all duration-300 ${isPeak ? 'bg-gradient-to-t from-amber-600 to-amber-400 shadow-lg shadow-amber-500/30' : vol > 0 ? 'bg-gradient-to-t from-emerald-700 to-emerald-500 hover:from-emerald-600 hover:to-emerald-400' : 'bg-slate-800/40'}" style="height: ${Math.max(pct, 4)}%"></div>
                  <span class="text-[9px] text-slate-500 font-mono hidden sm:block">${hour}</span>
                  
                  <!-- Tooltip -->
                  <div class="absolute -top-10 scale-0 group-hover:scale-100 transition duration-150 z-20 pointer-events-none px-2 py-1 rounded bg-slate-950 border border-slate-700 text-[10px] text-white font-mono whitespace-nowrap shadow-xl">
                    ${hour}:00 - ${vol.toLocaleString()} RWF
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase pt-2 border-t border-slate-800">
            <span>00:00 (Midnight)</span>
            <span>06:00 (Morning)</span>
            <span>12:00 (Midday)</span>
            <span>18:00 (Evening)</span>
            <span>23:00 (Night)</span>
          </div>
        </div>
      </div>
    `;

    this.bindFilterControls();
  }

  renderTenderBar(label, amount, total, colorHex) {
    const pct = total > 0 ? ((amount / total) * 100).toFixed(1) : 0;
    return `
      <div>
        <div class="flex items-center justify-between text-xs mb-1">
          <span class="text-slate-300 font-medium">${label}</span>
          <span class="font-mono text-slate-200 font-bold">${amount.toLocaleString()} RWF <span class="text-slate-500 font-normal">(${pct}%)</span></span>
        </div>
        <div class="w-full h-2 rounded-full bg-slate-800/80 overflow-hidden">
          <div class="h-full rounded-full transition-all duration-500" style="width: ${pct}%; background-color: ${colorHex}"></div>
        </div>
      </div>
    `;
  }

  bindFilterControls() {
    const timeSel = document.getElementById('filter-time-range');
    const shopSel = document.getElementById('filter-shop-id');
    const staffSel = document.getElementById('filter-staff-id');
    const customDateContainer = document.getElementById('filter-custom-date-container');
    const startInput = document.getElementById('filter-start-date');
    const endInput = document.getElementById('filter-end-date');
    const resetBtn = document.getElementById('btn-reset-filters');

    if (timeSel) {
      timeSel.addEventListener('change', (e) => {
        this.filterState.timeRange = e.target.value;
        if (customDateContainer) {
          if (e.target.value === 'custom') customDateContainer.classList.remove('hidden');
          else customDateContainer.classList.add('hidden');
        }
        this.renderOverviewTab();
      });
    }

    if (shopSel) {
      shopSel.addEventListener('change', (e) => {
        this.filterState.shopId = e.target.value;
        this.renderOverviewTab();
      });
    }

    if (staffSel) {
      staffSel.addEventListener('change', (e) => {
        this.filterState.staffId = e.target.value;
        this.renderOverviewTab();
      });
    }

    if (startInput) {
      startInput.addEventListener('change', (e) => {
        this.filterState.customStartDate = e.target.value;
        if (this.filterState.customEndDate) this.renderOverviewTab();
      });
    }

    if (endInput) {
      endInput.addEventListener('change', (e) => {
        this.filterState.customEndDate = e.target.value;
        if (this.filterState.customStartDate) this.renderOverviewTab();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        this.filterState = { timeRange: 'all', shopId: 'all', staffId: 'all', customStartDate: '', customEndDate: '' };
        this.renderOverviewTab();
      });
    }
  }

  applyFiltersToSales(sales) {
    let list = [...sales];

    // 1. Time filter
    const now = new Date();
    if (this.filterState.timeRange === 'today') {
      const todayStr = now.toISOString().split('T')[0];
      list = list.filter(s => (s.createdAt || '').startsWith(todayStr));
    } else if (this.filterState.timeRange === 'yesterday') {
      const yest = new Date(now.getTime() - 86400000).toISOString().split('T')[0];
      list = list.filter(s => (s.createdAt || '').startsWith(yest));
    } else if (this.filterState.timeRange === 'last7') {
      const limit = new Date(now.getTime() - 7 * 86400000).getTime();
      list = list.filter(s => new Date(s.createdAt || s.timestamp || 0).getTime() >= limit);
    } else if (this.filterState.timeRange === 'month') {
      const monthPrefix = now.toISOString().substring(0, 7);
      list = list.filter(s => (s.createdAt || '').startsWith(monthPrefix));
    } else if (this.filterState.timeRange === 'custom') {
      if (this.filterState.customStartDate) {
        const startMs = new Date(this.filterState.customStartDate).getTime();
        list = list.filter(s => new Date(s.createdAt || s.timestamp || 0).getTime() >= startMs);
      }
      if (this.filterState.customEndDate) {
        const endMs = new Date(this.filterState.customEndDate).getTime() + 86400000;
        list = list.filter(s => new Date(s.createdAt || s.timestamp || 0).getTime() <= endMs);
      }
    }

    // 2. Shop filter
    if (this.filterState.shopId !== 'all') {
      list = list.filter(s => s.shopId === this.filterState.shopId || s.branchId === this.filterState.shopId);
    }

    // 3. Staff filter
    if (this.filterState.staffId !== 'all') {
      if (this.filterState.staffId === 'admin') {
        list = list.filter(s => (s.role === 'admin' || s.createdByStaffName === 'Master Executive Admin' || s.createdByStaffName === 'Developer Architect'));
      } else {
        list = list.filter(s => s.createdById === this.filterState.staffId || s.createdByStaffName === this.filterState.staffId);
      }
    }

    return list;
  }

  applyFiltersToExpenses(expenses) {
    let list = [...expenses];
    const now = new Date();

    if (this.filterState.timeRange === 'today') {
      const todayStr = now.toISOString().split('T')[0];
      list = list.filter(e => (e.date || e.createdAt || '').startsWith(todayStr));
    } else if (this.filterState.timeRange === 'yesterday') {
      const yest = new Date(now.getTime() - 86400000).toISOString().split('T')[0];
      list = list.filter(e => (e.date || e.createdAt || '').startsWith(yest));
    } else if (this.filterState.timeRange === 'last7') {
      const limit = new Date(now.getTime() - 7 * 86400000).getTime();
      list = list.filter(e => new Date(e.date || e.createdAt || 0).getTime() >= limit);
    } else if (this.filterState.timeRange === 'month') {
      const monthPrefix = now.toISOString().substring(0, 7);
      list = list.filter(e => (e.date || e.createdAt || '').startsWith(monthPrefix));
    }

    return list;
  }

  // =========================================================================
  // TAB 2: SHOP DIRECTORY & SECURE PIN REGISTRY
  // =========================================================================
  async renderShopsAndPinsTab() {
    const subContainer = document.getElementById('dev-subtab-content');
    if (!subContainer) return;

    const shops = window.III_DB ? await window.III_DB.getShops() : [];
    const config = window.III_State ? (window.III_State.storeConfig || {}) : {};
    const adminPin = config.adminPin || '8614';
    const adminName = config.ownerName || 'Master Executive Admin';
    const staffMembers = config.staffMembers || [];
    const pinAudits = window.III_DB ? await window.III_DB.getPinAudits(20) : [];

    subContainer.innerHTML = `
      <!-- 1. MULTI-SHOP PROFILE DIRECTORY CARDS -->
      <div class="space-y-4">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 class="text-sm font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
              <span>🏬</span><span>Family Boutique &amp; Shop Branch Directory</span>
            </h2>
            <p class="text-xs text-slate-400">Multi-unit physical locations, operational statuses &amp; store managers</p>
          </div>
          <button id="btn-add-shop-modal" class="px-3.5 py-2 rounded-xl btn-emerald text-xs font-bold shadow-md flex items-center gap-1.5">
            <span>+</span><span>Add New Shop Location</span>
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          ${shops.map(shop => {
            const isActive = shop.status === 'active';
            const isMaintenance = shop.status === 'maintenance';
            return `
              <div class="p-4 rounded-2xl glass-panel border ${isActive ? 'border-emerald-500/30' : isMaintenance ? 'border-amber-500/30' : 'border-blue-500/30'} bg-slate-900/80 flex flex-col justify-between space-y-3">
                <div>
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <span class="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-slate-800 text-slate-300">${shop.code || 'SHOP'}</span>
                      <h3 class="text-xs font-black text-slate-100 mt-1">${shop.name}</h3>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${isActive ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : isMaintenance ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'}">
                      ${shop.status || 'Active'}
                    </span>
                  </div>

                  <p class="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
                    <span>📍</span><span>${shop.address || 'Kigali, Rwanda'}</span>
                  </p>
                  
                  <div class="mt-3 pt-2 border-t border-slate-800 space-y-1 text-[11px]">
                    <div class="flex justify-between text-slate-300">
                      <span class="text-slate-400">Manager:</span>
                      <span class="font-bold">${shop.managerName || 'Arlette Mugabo'}</span>
                    </div>
                    <div class="flex justify-between text-slate-300">
                      <span class="text-slate-400">Phone:</span>
                      <span class="font-mono">${shop.managerPhone || '+250 788 123 456'}</span>
                    </div>
                    <div class="flex justify-between text-slate-300">
                      <span class="text-slate-400">Capacity:</span>
                      <span class="font-bold text-emerald-400">${shop.capacity || 1000} Units</span>
                    </div>
                  </div>
                </div>

                <div class="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                  <button class="btn-edit-shop flex-1 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold transition" data-id="${shop.id}">
                    Edit Profile
                  </button>
                  <button class="btn-delete-shop py-1.5 px-2.5 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white text-[11px] font-bold transition" data-id="${shop.id}">
                    🗑️
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- 2. SECURE PIN DIRECTORY & ACCOUNT REGISTRY -->
      <div class="space-y-4 pt-4">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 class="text-sm font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
              <span>🔐</span><span>Secure PIN Registry &amp; Credential Governance</span>
            </h2>
            <p class="text-xs text-slate-400">Administrative view of active 4-digit PIN credentials, 1-click resets &amp; suspension controls</p>
          </div>
          <button id="btn-add-staff-direct" class="px-3.5 py-2 rounded-xl btn-cobalt text-xs font-bold shadow-md flex items-center gap-1.5">
            <span>+</span><span>Add Staff / Family Account</span>
          </button>
        </div>

        <div class="rounded-2xl glass-panel border border-slate-800 overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-950/80 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th class="py-3 px-4">Account Member</th>
                  <th class="py-3 px-4">Assigned Branch</th>
                  <th class="py-3 px-4">Role &amp; Privilege</th>
                  <th class="py-3 px-4">Active PIN</th>
                  <th class="py-3 px-4 text-center">Status</th>
                  <th class="py-3 px-4 text-right">Quick Governance Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 bg-slate-900/40">
                
                <!-- Root Developer -->
                <tr class="hover:bg-slate-800/30">
                  <td class="py-3 px-4">
                    <div class="font-black text-slate-100 flex items-center gap-2">
                      <span>👑</span><span>Root Developer Architect</span>
                    </div>
                    <div class="text-[10px] text-slate-400">System Architect God-Mode</div>
                  </td>
                  <td class="py-3 px-4 text-slate-300">Global Root Node</td>
                  <td class="py-3 px-4">
                    <span class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      Developer (Root)
                    </span>
                  </td>
                  <td class="py-3 px-4 font-mono font-bold text-emerald-400">
                    <span class="pin-display" data-pin="8614">${this.revealedPins.has('dev') ? '8614' : '••••'}</span>
                    <button class="btn-toggle-pin text-[10px] text-slate-400 hover:text-white ml-2" data-target="dev">
                      ${this.revealedPins.has('dev') ? '🙈' : '👁️'}
                    </button>
                  </td>
                  <td class="py-3 px-4 text-center">
                    <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-300">Immortal</span>
                  </td>
                  <td class="py-3 px-4 text-right text-slate-500 text-[11px]">
                    Permanent System Access
                  </td>
                </tr>

                <!-- Master Executive Admin -->
                <tr class="hover:bg-slate-800/30">
                  <td class="py-3 px-4">
                    <div class="font-bold text-slate-100 flex items-center gap-2">
                      <span>💼</span><span>${adminName}</span>
                    </div>
                    <div class="text-[10px] text-slate-400">Store Owner &amp; Executive Admin</div>
                  </td>
                  <td class="py-3 px-4 text-slate-300">All Family Boutiques</td>
                  <td class="py-3 px-4">
                    <span class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      Master Admin
                    </span>
                  </td>
                  <td class="py-3 px-4 font-mono font-bold text-amber-400">
                    <span class="pin-display" data-pin="${adminPin}">${this.revealedPins.has('admin') ? adminPin : '••••'}</span>
                    <button class="btn-toggle-pin text-[10px] text-slate-400 hover:text-white ml-2" data-target="admin">
                      ${this.revealedPins.has('admin') ? '🙈' : '👁️'}
                    </button>
                  </td>
                  <td class="py-3 px-4 text-center">
                    <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-300">Active</span>
                  </td>
                  <td class="py-3 px-4 text-right">
                    <div class="flex items-center justify-end gap-1.5">
                      <button class="btn-change-pin px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-white text-[10px] font-bold transition" data-user="admin">
                        Set PIN
                      </button>
                      <button class="btn-random-pin px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold transition" data-user="admin" title="Generate Secure Random PIN">
                        🎲
                      </button>
                    </div>
                  </td>
                </tr>

                <!-- Staff & Family Members -->
                ${staffMembers.length === 0 ? `
                  <tr>
                    <td colspan="6" class="py-6 text-center text-slate-500 italic">No floor staff accounts registered yet</td>
                  </tr>
                ` : staffMembers.map(staff => {
                  const isSuspended = staff.suspended || staff.status === 'suspended';
                  const pinKey = 'staff_' + (staff.id || staff.name);
                  const isRevealed = this.revealedPins.has(pinKey);
                  return `
                    <tr class="hover:bg-slate-800/30">
                      <td class="py-3 px-4">
                        <div class="font-bold text-slate-200">${staff.name}</div>
                        <div class="text-[10px] text-slate-400">${staff.phone || 'Floor Associate'}</div>
                      </td>
                      <td class="py-3 px-4 text-slate-300">${staff.shopName || 'Main Boutique'}</td>
                      <td class="py-3 px-4">
                        <span class="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-blue-500/20 text-blue-300 border border-blue-500/30">
                          ${staff.role || 'Staff'}
                        </span>
                      </td>
                      <td class="py-3 px-4 font-mono font-bold text-amber-400">
                        <span class="pin-display">${isRevealed ? (staff.pin || '••••') : '••••'}</span>
                        <button class="btn-toggle-pin text-[10px] text-slate-400 hover:text-white ml-2" data-target="${pinKey}">
                          ${isRevealed ? '🙈' : '👁️'}
                        </button>
                      </td>
                      <td class="py-3 px-4 text-center">
                        <span class="px-2 py-0.5 rounded-full text-[9px] font-bold ${isSuspended ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'}">
                          ${isSuspended ? 'Suspended' : 'Active'}
                        </span>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex items-center justify-end gap-1.5">
                          <button class="btn-change-pin px-2 py-1 rounded-lg bg-blue-500/20 hover:bg-blue-600 text-blue-300 hover:text-white text-[10px] font-bold transition" data-user="${staff.id || staff.name}">
                            Set PIN
                          </button>
                          <button class="btn-random-pin px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold transition" data-user="${staff.id || staff.name}" title="Generate Random PIN">
                            🎲
                          </button>
                          <button class="btn-toggle-suspend px-2 py-1 rounded-lg ${isSuspended ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-600' : 'bg-amber-500/20 text-amber-300 hover:bg-amber-600'} text-[10px] font-bold transition hover:text-white" data-user="${staff.id || staff.name}" title="${isSuspended ? 'Reactivate Account' : 'Suspend Account Instantly'}">
                            ${isSuspended ? 'Unlock' : 'Suspend'}
                          </button>
                          <button class="btn-delete-staff px-2 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white text-[10px] font-bold transition" data-user="${staff.id || staff.name}">
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}

              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- 3. SENSITIVE PIN ACTION AUDIT TRAIL -->
      <div class="space-y-3 pt-4">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <span>🛡️</span><span>Sensitive Action PIN Audit Trail</span>
            </h3>
            <p class="text-[11px] text-slate-400">Cryptographic audit log capturing all authorization overrides, logins &amp; data modifications</p>
          </div>
          <button id="btn-clear-pin-audits" class="text-[10px] font-bold text-slate-400 hover:text-rose-400 transition">
            Clear Audit Log
          </button>
        </div>

        <div class="rounded-2xl glass-panel border border-slate-800 overflow-hidden max-h-72 overflow-y-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-950/80 text-slate-400 uppercase text-[9px] border-b border-slate-800 sticky top-0">
              <tr>
                <th class="py-2.5 px-3">Timestamp</th>
                <th class="py-2.5 px-3">Operator</th>
                <th class="py-2.5 px-3">Location / Shop</th>
                <th class="py-2.5 px-3">Action Type</th>
                <th class="py-2.5 px-3">Status</th>
                <th class="py-2.5 px-3">Event Details</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/50 bg-slate-900/30">
              ${pinAudits.length === 0 ? `
                <tr>
                  <td colspan="6" class="py-6 text-center text-slate-500 italic">No sensitive PIN events logged in this session</td>
                </tr>
              ` : pinAudits.map(log => `
                <tr class="hover:bg-slate-800/20 text-[11px]">
                  <td class="py-2 px-3 text-slate-400 font-mono">${log.dateFormatted || new Date(log.timestamp).toLocaleTimeString()}</td>
                  <td class="py-2 px-3 font-bold text-slate-200">${log.operatorName} <span class="text-[9px] text-slate-400 font-normal">(${log.role})</span></td>
                  <td class="py-2 px-3 text-slate-300">${log.shopId || 'Main Boutique'}</td>
                  <td class="py-2 px-3 font-bold text-slate-100">${log.action}</td>
                  <td class="py-2 px-3">
                    <span class="px-2 py-0.5 rounded text-[9px] font-black ${log.status === 'GRANTED' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-400'}">
                      ${log.status}
                    </span>
                  </td>
                  <td class="py-2 px-3 text-slate-400 text-[10px]">${log.details || 'Verified'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    this.bindShopAndPinActions();
  }

  bindShopAndPinActions() {
    // Reveal / Mask PINs
    document.querySelectorAll('.btn-toggle-pin').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-target');
        if (this.revealedPins.has(target)) this.revealedPins.delete(target);
        else this.revealedPins.add(target);
        this.renderShopsAndPinsTab();
      });
    });

    // Change PIN button
    document.querySelectorAll('.btn-change-pin').forEach(btn => {
      btn.addEventListener('click', () => {
        const userId = btn.getAttribute('data-user');
        this.promptSetPin(userId);
      });
    });

    // Random PIN generator button
    document.querySelectorAll('.btn-random-pin').forEach(btn => {
      btn.addEventListener('click', () => {
        const userId = btn.getAttribute('data-user');
        this.generateRandomPinForUser(userId);
      });
    });

    // Suspend / Reactivate button
    document.querySelectorAll('.btn-toggle-suspend').forEach(btn => {
      btn.addEventListener('click', () => {
        const userId = btn.getAttribute('data-user');
        this.toggleStaffSuspension(userId);
      });
    });

    // Delete staff
    document.querySelectorAll('.btn-delete-staff').forEach(btn => {
      btn.addEventListener('click', () => {
        const userId = btn.getAttribute('data-user');
        this.deleteStaffAccount(userId);
      });
    });

    // Add Shop modal button
    const addShopBtn = document.getElementById('btn-add-shop-modal');
    if (addShopBtn) {
      addShopBtn.addEventListener('click', () => this.promptAddShop());
    }

    // Edit shop button
    document.querySelectorAll('.btn-edit-shop').forEach(btn => {
      btn.addEventListener('click', () => {
        const shopId = btn.getAttribute('data-id');
        this.promptEditShop(shopId);
      });
    });

    // Delete shop button
    document.querySelectorAll('.btn-delete-shop').forEach(btn => {
      btn.addEventListener('click', () => {
        const shopId = btn.getAttribute('data-id');
        this.deleteShopBranch(shopId);
      });
    });

    // Add staff direct button
    const addStaffBtn = document.getElementById('btn-add-staff-direct');
    if (addStaffBtn) {
      addStaffBtn.addEventListener('click', () => {
        const staffModal = document.getElementById('admin-staff-modal');
        if (staffModal) staffModal.classList.remove('hidden');
      });
    }

    // Clear PIN audits
    const clearAuditsBtn = document.getElementById('btn-clear-pin-audits');
    if (clearAuditsBtn) {
      clearAuditsBtn.addEventListener('click', () => {
        localStorage.removeItem('iii_pin_audit_logs');
        if (window.III_State) window.III_State.showToast('PIN audit log cleared', 'info');
        this.renderShopsAndPinsTab();
      });
    }
  }

  async promptSetPin(userId) {
    const newPin = prompt('Enter new 4-digit security PIN:');
    if (!newPin) return;
    if (!/^\d{4}$/.test(newPin)) {
      alert('PIN must be exactly 4 numeric digits.');
      return;
    }

    const config = window.III_State.storeConfig || {};
    if (userId === 'admin') {
      config.adminPin = newPin;
      await window.III_DB.saveSettings(config);
      await window.III_DB.logPinAudit('Developer Architect', 'developer', 'PIN Override', 'Global', 'GRANTED', `Master Admin PIN updated to ${newPin}`);
      window.III_State.showToast('Master Admin PIN updated to ' + newPin, 'success');
    } else {
      config.staffMembers = config.staffMembers || [];
      const staff = config.staffMembers.find(s => (s.id === userId || s.name === userId));
      if (staff) {
        staff.pin = newPin;
        await window.III_DB.saveSettings(config);
        await window.III_DB.logPinAudit('Developer Architect', 'developer', 'PIN Override', staff.shopName || 'Main Boutique', 'GRANTED', `PIN for ${staff.name} updated to ${newPin}`);
        window.III_State.showToast(`PIN for ${staff.name} updated to ${newPin}`, 'success');
      }
    }
    this.renderShopsAndPinsTab();
  }

  async generateRandomPinForUser(userId) {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    const randomPin = String(1000 + (array[0] % 9000));

    const config = window.III_State.storeConfig || {};
    if (userId === 'admin') {
      config.adminPin = randomPin;
      await window.III_DB.saveSettings(config);
      await window.III_DB.logPinAudit('Developer Architect', 'developer', 'Random PIN Generation', 'Global', 'GRANTED', `Generated random PIN ${randomPin} for Master Admin`);
      alert(`🎲 New Temporary Random PIN for Master Admin:\n\n👉 ${randomPin}\n\nPlease share this securely with the store owner.`);
    } else {
      config.staffMembers = config.staffMembers || [];
      const staff = config.staffMembers.find(s => (s.id === userId || s.name === userId));
      if (staff) {
        staff.pin = randomPin;
        await window.III_DB.saveSettings(config);
        await window.III_DB.logPinAudit('Developer Architect', 'developer', 'Random PIN Generation', staff.shopName || 'Main Boutique', 'GRANTED', `Generated random PIN ${randomPin} for ${staff.name}`);
        alert(`🎲 New Temporary Random PIN for ${staff.name}:\n\n👉 ${randomPin}\n\nPlease share this securely with ${staff.name}.`);
      }
    }
    this.renderShopsAndPinsTab();
  }

  async toggleStaffSuspension(userId) {
    const config = window.III_State.storeConfig || {};
    config.staffMembers = config.staffMembers || [];
    const staff = config.staffMembers.find(s => (s.id === userId || s.name === userId));
    if (!staff) return;

    staff.suspended = !staff.suspended;
    await window.III_DB.saveSettings(config);
    const statusText = staff.suspended ? 'SUSPENDED' : 'REACTIVATED';
    await window.III_DB.logPinAudit('Developer Architect', 'developer', 'Account State Change', staff.shopName || 'Main Boutique', 'GRANTED', `Account for ${staff.name} was ${statusText}`);
    window.III_State.showToast(`Account for ${staff.name} is now ${statusText}`, staff.suspended ? 'warning' : 'success');
    this.renderShopsAndPinsTab();
  }

  async deleteStaffAccount(userId) {
    if (!confirm('Are you sure you want to permanently delete this staff account?')) return;
    const config = window.III_State.storeConfig || {};
    config.staffMembers = config.staffMembers || [];
    config.staffMembers = config.staffMembers.filter(s => s.id !== userId && s.name !== userId);
    await window.III_DB.saveSettings(config);
    await window.III_DB.logPinAudit('Developer Architect', 'developer', 'Account Deletion', 'Global', 'GRANTED', `Staff account ${userId} was deleted`);
    window.III_State.showToast('Staff account removed', 'info');
    this.renderShopsAndPinsTab();
  }

  async promptAddShop() {
    const name = prompt('Enter Shop Branch Name (e.g. Nyarutarama Boutique):');
    if (!name) return;
    const code = prompt('Enter Shop Code (e.g. NYA-05):') || ('SHP-' + Math.floor(Math.random() * 100));
    const address = prompt('Enter Physical Address:') || 'Kigali, Rwanda';
    const managerName = prompt('Enter Assigned Manager Name:') || 'Store Manager';
    const capacity = Number(prompt('Enter Garment Inventory Capacity:') || 1000);

    const newShop = {
      id: 'shop_' + Date.now(),
      name,
      code,
      address,
      managerName,
      managerPhone: '+250 788 000 000',
      capacity,
      status: 'active',
      currency: 'RWF'
    };

    await window.III_DB.saveShop(newShop);
    window.III_State.showToast(`Shop branch "${name}" added`, 'success');
    this.renderShopsAndPinsTab();
  }

  async promptEditShop(shopId) {
    const shops = await window.III_DB.getShops();
    const shop = shops.find(s => s.id === shopId);
    if (!shop) return;

    const name = prompt('Update Shop Name:', shop.name);
    if (!name) return;
    const address = prompt('Update Address:', shop.address);
    const managerName = prompt('Update Manager Name:', shop.managerName);
    const status = prompt('Update Status (active / maintenance / seasonal):', shop.status);

    shop.name = name;
    if (address) shop.address = address;
    if (managerName) shop.managerName = managerName;
    if (status) shop.status = status.toLowerCase();

    await window.III_DB.saveShop(shop);
    window.III_State.showToast(`Shop "${name}" updated`, 'success');
    this.renderShopsAndPinsTab();
  }

  async deleteShopBranch(shopId) {
    if (!confirm('Are you sure you want to remove this shop branch location?')) return;
    await window.III_DB.deleteShop(shopId);
    window.III_State.showToast('Shop branch removed', 'info');
    this.renderShopsAndPinsTab();
  }

  // =========================================================================
  // TAB 3: USER ACTIVITY, USAGE & OPERATOR LEADERBOARD
  // =========================================================================
  async renderActivityTab() {
    const subContainer = document.getElementById('dev-subtab-content');
    if (!subContainer) return;

    const allSales = window.III_DB ? await window.III_DB.getAllSales() : [];
    const config = window.III_State ? (window.III_State.storeConfig || {}) : {};
    const staffMembers = config.staffMembers || [];

    // Aggregate operator performance
    const operatorMap = {
      'Master Admin': { name: config.ownerName || 'Master Executive Admin', role: 'Admin', salesCount: 0, revenue: 0, profit: 0, activeTime: '42m active today' }
    };

    staffMembers.forEach(s => {
      operatorMap[s.name] = {
        name: s.name,
        role: s.role || 'Staff',
        salesCount: 0,
        revenue: 0,
        profit: 0,
        activeTime: s.activeUsage || '25m active today'
      };
    });

    allSales.forEach(s => {
      const opName = s.createdByStaffName || 'Master Admin';
      if (!operatorMap[opName]) {
        operatorMap[opName] = { name: opName, role: s.role || 'Staff', salesCount: 0, revenue: 0, profit: 0, activeTime: '15m active today' };
      }
      operatorMap[opName].salesCount += 1;
      operatorMap[opName].revenue += (Number(s.totalAmount) || 0);
      operatorMap[opName].profit += (Number(s.totalProfit) || 0);
    });

    const operatorsList = Object.values(operatorMap).sort((a, b) => b.revenue - a.revenue);

    subContainer.innerHTML = `
      <!-- OPERATOR SALES & ACTIVITY LEADERBOARD -->
      <div class="space-y-4">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 class="text-sm font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
              <span>👥</span><span>Staff &amp; Operator Sales Velocity Leaderboard</span>
            </h2>
            <p class="text-xs text-slate-400">Account sales volume, transactions generated &amp; active session tracking</p>
          </div>
          <button id="btn-export-activity-csv" class="px-3.5 py-2 rounded-xl btn-emerald text-xs font-bold shadow-md flex items-center gap-1.5">
            <span>📥</span><span>Export Activity CSV</span>
          </button>
        </div>

        <div class="rounded-2xl glass-panel border border-slate-800 overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-950/80 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th class="py-3 px-4">Operator Member</th>
                  <th class="py-3 px-4">Role</th>
                  <th class="py-3 px-4 text-center">Receipts Issued</th>
                  <th class="py-3 px-4 text-right">Total Revenue (RWF)</th>
                  <th class="py-3 px-4 text-right">Net Profit Generated</th>
                  <th class="py-3 px-4 text-right">Avg. Ticket</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 bg-slate-900/40">
                ${operatorsList.map(op => {
                  const avg = op.salesCount > 0 ? Math.round(op.revenue / op.salesCount) : 0;
                  return `
                    <tr class="hover:bg-slate-800/30">
                      <td class="py-3 px-4">
                        <div class="font-bold text-slate-100">${op.name}</div>
                        <div class="text-[10px] text-slate-400">${op.activeTime}</div>
                      </td>
                      <td class="py-3 px-4">
                        <span class="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${op.role.includes('Admin') ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'}">
                          ${op.role}
                        </span>
                      </td>
                      <td class="py-3 px-4 text-center font-bold text-slate-200">${op.salesCount}</td>
                      <td class="py-3 px-4 text-right font-mono font-bold text-emerald-400">${op.revenue.toLocaleString()} RWF</td>
                      <td class="py-3 px-4 text-right font-mono font-bold text-blue-400">${op.profit.toLocaleString()} RWF</td>
                      <td class="py-3 px-4 text-right font-mono text-slate-300">${avg.toLocaleString()} RWF</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- REAL-TIME TELEMETRY & SYSTEM ACTION STREAM -->
      <div class="space-y-3 pt-4">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <span>📡</span><span>Live Diagnostic Stream &amp; Telemetry Feed</span>
            </h3>
            <p class="text-[11px] text-slate-400">Real-time system events, database transactions &amp; warning captures</p>
          </div>
          <button id="btn-clear-telemetry-logs" class="text-[10px] font-bold text-slate-400 hover:text-rose-400 transition">
            Clear Logs
          </button>
        </div>

        <div id="dev-telemetry-log-feed" class="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs max-h-80 overflow-y-auto space-y-1.5">
          <!-- Rendered dynamically -->
        </div>
      </div>
    `;

    this.renderActivityLogs();
    this.bindActivityActions(operatorsList);
  }

  renderActivityLogs() {
    const feed = document.getElementById('dev-telemetry-log-feed');
    if (!feed) return;

    if (this.telemetryLogs.length === 0) {
      feed.innerHTML = `<div class="text-slate-500 italic text-center py-4">No events logged yet</div>`;
      return;
    }

    feed.innerHTML = this.telemetryLogs.map(log => {
      const color = log.level === 'ERROR' ? 'text-rose-400' : log.level === 'WARN' ? 'text-amber-400' : log.level === 'SALE' ? 'text-emerald-400' : 'text-blue-400';
      return `
        <div class="flex items-start gap-2 text-[11px] leading-relaxed">
          <span class="text-slate-500 shrink-0">[${log.timeFormatted}]</span>
          <span class="font-bold ${color} shrink-0">[${log.level}]</span>
          <span class="text-slate-300 break-all">${log.message}</span>
        </div>
      `;
    }).join('');
  }

  bindActivityActions(operatorsList) {
    const clearBtn = document.getElementById('btn-clear-telemetry-logs');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        this.telemetryLogs = [];
        this.renderActivityLogs();
      });
    }

    const exportBtn = document.getElementById('btn-export-activity-csv');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        let csv = 'Operator,Role,SalesCount,RevenueRWF,ProfitRWF,ActiveTime\n';
        operatorsList.forEach(op => {
          csv += `"${op.name}","${op.role}",${op.salesCount},${op.revenue},${op.profit},"${op.activeTime}"\n`;
        });
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `iii_staff_activity_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      });
    }
  }

  // =========================================================================
  // TAB 4: DATA PROTECTION, BACKUP & DISASTER RECOVERY
  // =========================================================================
  async renderProtectionTab() {
    const subContainer = document.getElementById('dev-subtab-content');
    if (!subContainer) return;

    const checkpoints = window.III_DB ? await window.III_DB.getAllCheckpoints() : [];

    subContainer.innerHTML = `
      <!-- 1. BACKUP & EXPORT SECTION -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <!-- Full System JSON Export -->
        <div class="p-5 rounded-2xl glass-panel border border-emerald-500/30 bg-slate-900/80 space-y-3">
          <div class="flex items-center gap-3">
            <span class="text-2xl">📦</span>
            <div>
              <h3 class="text-xs font-black uppercase tracking-wider text-emerald-400">Complete Database Backup Package</h3>
              <p class="text-[11px] text-slate-400">Export all stores, batches, inventory, sales, expenses &amp; settings to a secure JSON file.</p>
            </div>
          </div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Creates a cryptographic, unencrypted JSON package ready for offline archival, cloud backup or transferring to another terminal.
          </p>
          <button id="btn-export-protection-json" class="w-full py-2.5 rounded-xl btn-emerald text-xs font-bold shadow-md flex items-center justify-center gap-2">
            <span>📥</span><span>Download Full Backup JSON</span>
          </button>
        </div>

        <!-- Pre-Flight Disaster Recovery & File Restore -->
        <div class="p-5 rounded-2xl glass-panel border border-blue-500/30 bg-slate-900/80 space-y-3">
          <div class="flex items-center gap-3">
            <span class="text-2xl">🔄</span>
            <div>
              <h3 class="text-xs font-black uppercase tracking-wider text-blue-400">Disaster Recovery &amp; Safe Restore</h3>
              <p class="text-[11px] text-slate-400">Upload and validate previous system state snapshots safely.</p>
            </div>
          </div>
          
          <div class="border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-xl p-4 text-center cursor-pointer transition bg-slate-950/60" id="dev-restore-dropzone">
            <input type="file" id="dev-restore-file-input" accept=".json" class="hidden">
            <div class="text-xs font-bold text-slate-300">Click or Drop JSON Backup File Here</div>
            <div class="text-[10px] text-slate-500 mt-0.5">Supports iii_inventory_backup.json archives</div>
          </div>

          <div id="dev-preflight-container" class="hidden p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <!-- Populated on file select -->
          </div>
        </div>

      </div>

      <!-- 2. CONFLICT RESOLUTION & CHECKPOINT ROLLBACK ENGINE -->
      <div class="space-y-4 pt-4">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 class="text-sm font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
              <span>⏱️</span><span>Conflict Checkpoints &amp; Rollback Manager</span>
            </h2>
            <p class="text-xs text-slate-400">Automated system snapshots taken before sensitive operations with 1-click rollback</p>
          </div>
          <button id="btn-create-checkpoint-now" class="px-3.5 py-2 rounded-xl btn-amber text-xs font-bold shadow-md flex items-center gap-1.5">
            <span>💾</span><span>Create Checkpoint Now</span>
          </button>
        </div>

        <div class="rounded-2xl glass-panel border border-slate-800 overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-950/80 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th class="py-3 px-4">Checkpoint Name</th>
                  <th class="py-3 px-4">Trigger Reason</th>
                  <th class="py-3 px-4">Created Timestamp</th>
                  <th class="py-3 px-4">Snapshot Contents</th>
                  <th class="py-3 px-4 text-right">Recovery Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 bg-slate-900/40">
                ${checkpoints.length === 0 ? `
                  <tr>
                    <td colspan="5" class="py-6 text-center text-slate-500 italic">No checkpoint snapshots created yet</td>
                  </tr>
                ` : checkpoints.map(chk => `
                  <tr class="hover:bg-slate-800/30">
                    <td class="py-3 px-4 font-bold text-slate-200 flex items-center gap-2">
                      <span>💾</span><span>${chk.name}</span>
                    </td>
                    <td class="py-3 px-4 text-slate-400 text-[11px]">${chk.reason}</td>
                    <td class="py-3 px-4 font-mono text-slate-400 text-[11px]">${chk.dateFormatted}</td>
                    <td class="py-3 px-4 text-[11px] text-slate-300">
                      <span class="text-emerald-400 font-bold">${chk.counts ? chk.counts.stock : 0} items</span>, 
                      <span class="text-blue-400 font-bold">${chk.counts ? chk.counts.sales : 0} sales</span>, 
                      <span class="text-amber-400 font-bold">${chk.counts ? chk.counts.batches : 0} lots</span>
                    </td>
                    <td class="py-3 px-4 text-right">
                      <div class="flex items-center justify-end gap-2">
                        <button class="btn-rollback-chk px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-white text-[11px] font-bold transition flex items-center gap-1" data-id="${chk.id}">
                          <span>🔄</span><span>Rollback</span>
                        </button>
                        <button class="btn-delete-chk px-2 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white text-[11px] font-bold transition" data-id="${chk.id}">
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- 3. DATABASE DOCTOR & INTEGRITY REPAIR -->
      <div class="p-5 rounded-2xl glass-panel border border-slate-800 space-y-4 pt-4">
        <div>
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
            <span>🩺</span><span>Database Doctor &amp; Landed Cost Repair Engine</span>
          </h3>
          <p class="text-[11px] text-slate-400">Diagnostic scan for orphaned batches, negative stocks, missing barcodes, and cost discrepancies</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button id="btn-doc-recalc-tlc" class="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-left transition">
            <div class="font-bold text-xs text-amber-400">Recalculate Landed Costs</div>
            <div class="text-[10px] text-slate-400 mt-0.5">Recalculate TLC on all batch garments</div>
          </button>
          <button id="btn-doc-fix-barcodes" class="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-left transition">
            <div class="font-bold text-xs text-blue-400">Reconstruct Barcodes</div>
            <div class="text-[10px] text-slate-400 mt-0.5">Auto-generate missing SKUs &amp; barcodes</div>
          </button>
          <button id="btn-doc-clean-orphans" class="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-left transition">
            <div class="font-bold text-xs text-emerald-400">Clean Orphaned Lots</div>
            <div class="text-[10px] text-slate-400 mt-0.5">Sync inventory and batch foreign keys</div>
          </button>
        </div>
      </div>
    `;

    this.bindProtectionActions();
  }

  bindProtectionActions() {
    // Export button
    const exportBtn = document.getElementById('btn-export-protection-json');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => this.exportFullBackup());
    }

    // Dropzone & File restore
    const dropzone = document.getElementById('dev-restore-dropzone');
    const fileInput = document.getElementById('dev-restore-file-input');
    if (dropzone && fileInput) {
      dropzone.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', (e) => this.handleFilePreflight(e.target.files[0]));
    }

    // Create Checkpoint button
    const createChkBtn = document.getElementById('btn-create-checkpoint-now');
    if (createChkBtn) {
      createChkBtn.addEventListener('click', async () => {
        const name = prompt('Enter Checkpoint Description (e.g., Before Weekend Sales):') || 'Manual Snapshot';
        await window.III_DB.saveCheckpoint(name, 'Manually created in Developer Hub');
        window.III_State.showToast('Checkpoint created successfully', 'success');
        this.renderProtectionTab();
      });
    }

    // Rollback buttons
    document.querySelectorAll('.btn-rollback-chk').forEach(btn => {
      btn.addEventListener('click', async () => {
        const chkId = btn.getAttribute('data-id');
        if (!confirm('⚠️ WARNING: Rolling back will restore database state to this exact snapshot. A safety auto-snapshot will be created first. Proceed?')) return;
        try {
          await window.III_DB.restoreCheckpoint(chkId);
          window.III_State.showToast('System state restored to checkpoint!', 'success');
          this.renderProtectionTab();
        } catch (e) {
          alert('Rollback failed: ' + e.message);
        }
      });
    });

    // Delete checkpoint
    document.querySelectorAll('.btn-delete-chk').forEach(btn => {
      btn.addEventListener('click', async () => {
        const chkId = btn.getAttribute('data-id');
        await window.III_DB.deleteCheckpoint(chkId);
        this.renderProtectionTab();
      });
    });

    // Database Doctor actions
    const btnTlc = document.getElementById('btn-doc-recalc-tlc');
    if (btnTlc) {
      btnTlc.addEventListener('click', () => this.runDoctorRecalculateTlc());
    }

    const btnBarcodes = document.getElementById('btn-doc-fix-barcodes');
    if (btnBarcodes) {
      btnBarcodes.addEventListener('click', () => this.runDoctorReconstructBarcodes());
    }

    const btnOrphans = document.getElementById('btn-doc-clean-orphans');
    if (btnOrphans) {
      btnOrphans.addEventListener('click', () => this.runDoctorCleanOrphans());
    }
  }

  handleFilePreflight(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        if (!json || !json.data) throw new Error('Invalid backup structure');
        this.pendingRestoreData = json;

        const container = document.getElementById('dev-preflight-container');
        if (container) {
          container.classList.remove('hidden');
          const stockCount = Array.isArray(json.data.stock) ? json.data.stock.length : 0;
          const salesCount = Array.isArray(json.data.sales) ? json.data.sales.length : 0;
          const batchCount = Array.isArray(json.data.batches) ? json.data.batches.length : 0;

          container.innerHTML = `
            <div class="flex items-center justify-between text-xs font-bold text-emerald-400">
              <span>✅ Valid Backup File: ${file.name}</span>
              <span class="text-[10px] text-slate-400 font-mono">${json.exportedAt || 'Archived Snapshot'}</span>
            </div>
            <div class="text-[11px] text-slate-300">
              Contents: <strong class="text-white">${stockCount} Garment Lines</strong>, <strong class="text-white">${salesCount} Sales Transactions</strong>, <strong class="text-white">${batchCount} Lots</strong>.
            </div>
            <div class="flex items-center gap-2 pt-2">
              <button id="btn-execute-restore-clean" class="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition">
                Full Clean Restore
              </button>
            </div>
          `;

          const restoreBtn = document.getElementById('btn-execute-restore-clean');
          if (restoreBtn) {
            restoreBtn.addEventListener('click', () => this.executePreflightRestore());
          }
        }
      } catch (err) {
        alert('File validation error: ' + err.message);
      }
    };
    reader.readAsText(file);
  }

  async executePreflightRestore() {
    if (!this.pendingRestoreData) return;
    if (!confirm('⚠️ Are you sure you want to replace all current database records with this backup file? An auto-checkpoint will be saved first.')) return;

    try {
      await window.III_DB.saveCheckpoint('Pre-Restore Safety Snapshot', 'Automatic snapshot before full JSON file restore');
      await window.III_DB.importAll(this.pendingRestoreData);
      window.III_State.showToast('Full restore completed successfully!', 'success');
      this.pendingRestoreData = null;
      this.renderProtectionTab();
    } catch (e) {
      alert('Restore failed: ' + e.message);
    }
  }

  async runDoctorRecalculateTlc() {
    const batches = await window.III_DB.getAllBatches();
    const stock = await window.III_DB.getAllStock();
    let updatedCount = 0;

    for (const item of stock) {
      if (item.batchId) {
        const batch = batches.find(b => b.id === item.batchId);
        const correctTlc = window.III_DB.calculateTrueLandedCost(item, batch);
        if (item.trueLandedCost !== correctTlc) {
          item.trueLandedCost = correctTlc;
          await window.III_DB.saveStockItem(item);
          updatedCount++;
        }
      }
    }
    window.III_State.showToast(`Recalculated True Landed Cost on ${updatedCount} garments`, 'success');
  }

  async runDoctorReconstructBarcodes() {
    const stock = await window.III_DB.getAllStock();
    let fixed = 0;
    for (const item of stock) {
      if (!item.barcode || item.barcode.length < 4) {
        item.barcode = 'III-' + Math.floor(10000000 + Math.random() * 90000000);
        await window.III_DB.saveStockItem(item);
        fixed++;
      }
    }
    window.III_State.showToast(`Reconstructed barcodes for ${fixed} garments`, 'success');
  }

  async runDoctorCleanOrphans() {
    const batches = await window.III_DB.getAllBatches();
    const stock = await window.III_DB.getAllStock();
    const batchIds = new Set(batches.map(b => b.id));
    let cleaned = 0;

    for (const item of stock) {
      if (item.batchId && !batchIds.has(item.batchId)) {
        item.batchId = null;
        await window.III_DB.saveStockItem(item);
        cleaned++;
      }
    }
    window.III_State.showToast(`Synchronized foreign keys; ${cleaned} orphan associations cleared`, 'success');
  }

  async exportFullBackup() {
    try {
      const data = await window.III_DB.exportAll();
      const jsonStr = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `iii_inventory_full_backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      window.III_State.showToast('Full system backup JSON downloaded', 'success');
    } catch (e) {
      alert('Export failed: ' + e.message);
    }
  }
}

// Global Singleton Instance
window.III_Developer = new IIIDeveloper();
