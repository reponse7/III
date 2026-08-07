/**
 * III Inventory - Dashboard Module (Real-time Analytics strictly in RWF, Timeframe Filters, Low Stock & Sales Ledger)
 */
class IIIDashboard {
  constructor() {
    this.salesList = [];
    this.stockList = [];
    this.expensesList = [];
    this.activeTimeframe = 'day'; // 'day' | 'week' | 'month' | 'year' | 'all'
  }

  async init() {
    this.bindEvents();
    await this.refresh();
  }

  bindEvents() {
    // 1. Timeframe Filter Chips
    document.querySelectorAll('.timeframe-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.timeframe-btn').forEach(b => {
          b.classList.remove('bg-blue-600', 'text-white', 'font-bold');
          b.classList.add('bg-slate-900', 'text-slate-400');
        });
        btn.classList.add('bg-blue-600', 'text-white', 'font-bold');
        btn.classList.remove('bg-slate-900', 'text-slate-400');

        this.activeTimeframe = btn.dataset.timeframe || 'day';
        window.III_State.timeframe = this.activeTimeframe;
        this.renderMetrics();
      });
    });

    // 2. Privacy Lock/Unlock Button in Header
    const privacyBtn = document.getElementById('btn-toggle-privacy');
    if (privacyBtn) {
      privacyBtn.addEventListener('click', () => {
        window.III_Auth.togglePrivacyWithPin();
      });
    }

    // 3. Theme Toggle Button in Header
    const themeBtn = document.getElementById('btn-toggle-theme');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const newTheme = window.III_State.toggleTheme();
        this.updateThemeIcon(newTheme);
      });
      this.updateThemeIcon(window.III_State.theme);
    }

    // 4. Click on KPI cards to unmask
    document.querySelectorAll('.kpi-privacy-card').forEach(card => {
      card.addEventListener('click', () => {
        if (window.III_State.isPrivacyLocked) {
          window.III_Auth.togglePrivacyWithPin();
        }
      });
    });

    // 5. Unlock Full Ledger Button
    const btnUnlockLedger = document.getElementById('btn-unlock-ledger');
    if (btnUnlockLedger) {
      btnUnlockLedger.addEventListener('click', async () => {
        const verified = await window.III_Auth.promptPinModal({
          title: 'Master Ledger Access',
          subtitle: 'Enter Admin PIN to view full transaction ledger',
          requireAdmin: true
        });

        if (verified) {
          const lockOverlay = document.getElementById('ledger-locked-overlay');
          const tableContainer = document.getElementById('ledger-table-container');
          if (lockOverlay) lockOverlay.classList.add('hidden');
          if (tableContainer) tableContainer.classList.remove('hidden');
          window.III_State.showToast('Master sales ledger unlocked', 'success');
        }
      });
    }

    // 6. Deep Analysis Modal Close & Search & Export handlers
    const btnCloseAnalysis = document.getElementById('btn-close-deep-analysis');
    if (btnCloseAnalysis) {
      btnCloseAnalysis.addEventListener('click', () => {
        const modal = document.getElementById('deep-analysis-modal');
        if (modal) modal.classList.add('modal-hidden');
      });
    }

    const inputSearchAnalysis = document.getElementById('deep-analysis-search');
    if (inputSearchAnalysis) {
      inputSearchAnalysis.addEventListener('input', () => {
        this.renderDeepAnalysisRows(inputSearchAnalysis.value);
      });
    }

    const btnExportAnalysisCSV = document.getElementById('btn-export-deep-analysis-csv');
    if (btnExportAnalysisCSV) {
      btnExportAnalysisCSV.addEventListener('click', () => {
        this.exportDeepAnalysisCSV();
      });
    }

    // State events
    window.III_State.on('saleCompleted', () => this.refresh());
    window.III_State.on('stockUpdated', () => this.refresh());
    window.III_State.on('refreshAll', () => this.refresh());
    window.III_State.on('themeChanged', (theme) => this.updateThemeIcon(theme));
  }

  // =========================================================================
  // DEEP ANALYSIS & KPI DRILL-DOWN MODAL
  // =========================================================================
  openDeepAnalysis(metricKey) {
    const state = window.III_State;
    const modal = document.getElementById('deep-analysis-modal');
    if (!modal) return;

    this.currentAnalysisKey = metricKey;
    const sales = this.getFilteredSales();
    const expenses = this.getFilteredExpenses();

    let revenue = 0;
    let grossProfit = 0;
    let totalUnits = 0;
    sales.forEach(s => {
      revenue += Number(s.totalAmount) || 0;
      grossProfit += Number(s.totalProfit) || 0;
      totalUnits += Number(s.quantity) || 1;
    });

    let totalExpenses = 0;
    expenses.forEach(e => {
      totalExpenses += Number(e.amount) || 0;
    });
    const netProfit = grossProfit - totalExpenses;

    const elTitle = document.getElementById('deep-analysis-title');
    const elSubtitle = document.getElementById('deep-analysis-subtitle');
    const elBadge = document.getElementById('deep-analysis-scope-badge');
    const elIcon = document.getElementById('deep-analysis-icon-container');

    const elKpi1Label = document.getElementById('deep-analysis-kpi1-label');
    const elKpi1Val = document.getElementById('deep-analysis-kpi1-value');
    const elKpi2Label = document.getElementById('deep-analysis-kpi2-label');
    const elKpi2Val = document.getElementById('deep-analysis-kpi2-value');
    const elKpi3Label = document.getElementById('deep-analysis-kpi3-label');
    const elKpi3Val = document.getElementById('deep-analysis-kpi3-value');

    const searchInput = document.getElementById('deep-analysis-search');
    if (searchInput) searchInput.value = '';

    if (metricKey === 'revenue') {
      if (elTitle) elTitle.textContent = 'Gross Revenue Deep Analysis';
      if (elSubtitle) elSubtitle.textContent = `Itemized inflow breakdown of all sales transactions for "${this.activeTimeframe.toUpperCase()}" timeframe`;
      if (elBadge) elBadge.textContent = 'Revenue Audit';
      if (elIcon) elIcon.innerHTML = '💰';

      if (elKpi1Label) elKpi1Label.textContent = 'Total Gross Inflow';
      if (elKpi1Val) elKpi1Val.textContent = state.formatMoney(revenue);

      if (elKpi2Label) elKpi2Label.textContent = 'Sales Transactions';
      if (elKpi2Val) elKpi2Val.textContent = `${sales.length} Receipts`;

      const avgTicket = sales.length > 0 ? Math.round(revenue / sales.length) : 0;
      if (elKpi3Label) elKpi3Label.textContent = 'Average Basket Size';
      if (elKpi3Val) elKpi3Val.textContent = state.formatMoney(avgTicket);
    } else if (metricKey === 'gross_profit') {
      if (elTitle) elTitle.textContent = 'Gross Profit Margin Drill-Down';
      if (elSubtitle) elSubtitle.textContent = 'Realized margin earned above True Landed Cost (TLC) on all sold boutique items';
      if (elBadge) elBadge.textContent = 'Profit Margin';
      if (elIcon) elIcon.innerHTML = '📈';

      if (elKpi1Label) elKpi1Label.textContent = 'Total Gross Spread';
      if (elKpi1Val) elKpi1Val.textContent = `+${state.formatMoney(grossProfit)}`;

      if (elKpi2Label) elKpi2Label.textContent = 'Units Cleared';
      if (elKpi2Val) elKpi2Val.textContent = `${totalUnits} Items Sold`;

      const marginPct = revenue > 0 ? Math.round((grossProfit / revenue) * 100) : 0;
      if (elKpi3Label) elKpi3Label.textContent = 'Effective Gross Margin';
      if (elKpi3Val) elKpi3Val.textContent = `${marginPct}% Margin`;
    } else if (metricKey === 'net_profit') {
      if (elTitle) elTitle.textContent = 'Net Realized Profit Audit';
      if (elSubtitle) elSubtitle.textContent = 'Bottom-line realization: Selling Price minus True Landed Cost (TLC) minus Operating Expenses';
      if (elBadge) elBadge.textContent = 'Net Realization';
      if (elIcon) elIcon.innerHTML = '💎';

      if (elKpi1Label) elKpi1Label.textContent = 'Net Realized Inflow';
      if (elKpi1Val) elKpi1Val.textContent = `${netProfit >= 0 ? '+' : ''}${state.formatMoney(netProfit)}`;

      if (elKpi2Label) elKpi2Label.textContent = 'Total Expenses Deducted';
      if (elKpi2Val) elKpi2Val.textContent = state.formatMoney(totalExpenses);

      const netMargin = revenue > 0 ? Math.round((netProfit / revenue) * 100) : 0;
      if (elKpi3Label) elKpi3Label.textContent = 'Net Efficiency Ratio';
      if (elKpi3Val) elKpi3Val.textContent = `${netMargin}% Net Yield`;
    } else if (metricKey === 'units_sold') {
      if (elTitle) elTitle.textContent = 'Units Sold & Inventory Velocity';
      if (elSubtitle) elSubtitle.textContent = 'Breakdown of inventory clearance and physical volume dispatched from the atelier';
      if (elBadge) elBadge.textContent = 'Velocity Audit';
      if (elIcon) elIcon.innerHTML = '🛍️';

      if (elKpi1Label) elKpi1Label.textContent = 'Total Garments Sold';
      if (elKpi1Val) elKpi1Val.textContent = `${totalUnits.toLocaleString()} PCS`;

      const uniqueItems = new Set(sales.map(s => s.itemName || s.itemId)).size;
      if (elKpi2Label) elKpi2Label.textContent = 'Unique Garment Lines';
      if (elKpi2Val) elKpi2Val.textContent = `${uniqueItems} Distinct Items`;

      if (elKpi3Label) elKpi3Label.textContent = 'Average Units / Order';
      const avgQty = sales.length > 0 ? (totalUnits / sales.length).toFixed(1) : '0';
      if (elKpi3Val) elKpi3Val.textContent = `${avgQty} pcs/order`;
    }

    this.renderDeepAnalysisRows('');
    modal.classList.remove('modal-hidden');
  }

  renderDeepAnalysisRows(query = '') {
    const tbody = document.getElementById('deep-analysis-table-body');
    if (!tbody) return;

    const state = window.III_State;
    const sales = this.getFilteredSales();
    const q = (query || '').toLowerCase().trim();

    let filtered = sales.filter(s => {
      if (!q) return true;
      const name = (s.itemName || '').toLowerCase();
      const receipt = (s.receiptNo || '').toLowerCase();
      const operator = (s.createdByStaffName || s.staffName || '').toLowerCase();
      const brand = (s.brand || '').toLowerCase();
      const cat = (s.category || '').toLowerCase();
      return name.includes(q) || receipt.includes(q) || operator.includes(q) || brand.includes(q) || cat.includes(q);
    });

    // Sort by recent first
    filtered.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="py-8 text-center text-slate-500 text-xs">
            No matching contributing transactions found for this view.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered.map(s => {
      const qty = Number(s.quantity) || 1;
      const unitPrice = Number(s.unitPrice) || Math.round((Number(s.totalAmount) || 0) / qty);
      const unitCost = Number(s.unitBuyingPrice) || 0;
      const tlc = Number(s.unitTrueLandedCost) || unitCost;
      const profit = Number(s.totalProfit) || (unitPrice - tlc) * qty;
      const dateStr = s.timestamp ? new Date(s.timestamp).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'N/A';
      const staff = s.createdByStaffName || s.staffName || 'Admin';

      return `
        <tr class="hover:bg-slate-900/60 transition text-xs">
          <td class="py-3 px-3">
            <div class="font-bold text-slate-100">${s.itemName || 'Garment Item'}</div>
            <div class="text-[10px] text-amber-400 font-mono">${s.receiptNo || '#'} &bull; ${dateStr}</div>
          </td>
          <td class="py-3 px-3">
            <span class="px-2 py-0.5 rounded-md text-[10px] font-bold ${s.mode === 'wholesale' ? 'bg-amber-500/20 text-amber-300' : 'bg-blue-500/20 text-blue-300'}">
              ${s.category || s.mode || 'Retail'}
            </span>
          </td>
          <td class="py-3 px-3 text-center font-bold text-slate-200">${qty}</td>
          <td class="py-3 px-3 text-right font-mono font-bold text-slate-100">${state.formatMoney(unitPrice * qty)}</td>
          <td class="py-3 px-3 text-right font-mono text-slate-400">${state.formatMoney(tlc * qty)}</td>
          <td class="py-3 px-3 text-right font-mono font-bold ${profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}">
            ${profit >= 0 ? '+' : ''}${state.formatMoney(profit)}
          </td>
          <td class="py-3 px-3 text-right">
            <span class="px-2 py-0.5 rounded-lg bg-slate-800 text-[10px] font-medium text-slate-300">${staff}</span>
          </td>
        </tr>
      `;
    }).join('');
  }

  exportDeepAnalysisCSV() {
    const sales = this.getFilteredSales();
    if (sales.length === 0) {
      window.III_State.showToast('No transaction data to export', 'warning');
      return;
    }

    const rows = [
      ['Receipt No', 'Date', 'Garment Name', 'Category', 'Quantity', 'Selling Price (RWF)', 'True Landed Cost (RWF)', 'Realized Profit (RWF)', 'Operator']
    ];

    sales.forEach(s => {
      const qty = Number(s.quantity) || 1;
      const unitPrice = Number(s.unitPrice) || Math.round((Number(s.totalAmount) || 0) / qty);
      const unitCost = Number(s.unitBuyingPrice) || 0;
      const tlc = Number(s.unitTrueLandedCost) || unitCost;
      const profit = Number(s.totalProfit) || (unitPrice - tlc) * qty;
      const dateStr = s.timestamp ? new Date(s.timestamp).toISOString() : '';
      const staff = s.createdByStaffName || s.staffName || 'Admin';

      rows.push([
        `"${s.receiptNo || ''}"`,
        `"${dateStr}"`,
        `"${(s.itemName || '').replace(/"/g, '""')}"`,
        `"${s.category || s.mode || ''}"`,
        qty,
        unitPrice * qty,
        tlc * qty,
        profit,
        `"${staff}"`
      ]);
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(r => r.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `III_Deep_Analysis_${this.currentAnalysisKey || 'audit'}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.III_State.showToast('Metric breakdown exported to CSV', 'success');
  }

  updateThemeIcon(theme) {
    const iconEl = document.querySelector('.theme-toggle-icon');
    if (!iconEl) return;
    if (theme === 'dark') {
      iconEl.innerHTML = `<svg class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>`;
    } else {
      iconEl.innerHTML = `<svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>`;
    }
  }

  async refresh() {
    const db = window.III_DB;
    this.salesList = await db.getSales();
    this.stockList = await db.getStock();
    this.expensesList = await db.getExpenses();

    this.renderMetrics();
    this.renderLowStockAlerts();
    this.renderSalesLedger();
  }

  getFilteredSales() {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).getTime();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const startOfYear = new Date(now.getFullYear(), 0, 1).getTime();

    return this.salesList.filter(s => {
      const t = s.timestamp || 0;
      switch (this.activeTimeframe) {
        case 'day': return t >= startOfToday;
        case 'week': return t >= startOfWeek;
        case 'month': return t >= startOfMonth;
        case 'year': return t >= startOfYear;
        case 'all': default: return true;
      }
    });
  }

  getFilteredExpenses() {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).getTime();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const startOfYear = new Date(now.getFullYear(), 0, 1).getTime();

    return this.expensesList.filter(e => {
      const t = e.timestamp || 0;
      switch (this.activeTimeframe) {
        case 'day': return t >= startOfToday;
        case 'week': return t >= startOfWeek;
        case 'month': return t >= startOfMonth;
        case 'year': return t >= startOfYear;
        case 'all': default: return true;
      }
    });
  }

  renderMetrics() {
    const state = window.III_State;
    const sales = this.getFilteredSales();
    const expenses = this.getFilteredExpenses();

    let revenue = 0;
    let grossProfit = 0;
    let totalUnitsSold = 0;
    let cashRevenue = 0;
    let cardRevenue = 0;
    let momoRevenue = 0;
    let bankRevenue = 0;
    let debtReceivables = 0;   // Money still owed (uncollected)
    let collectedFromDebt = 0; // Installments already paid on debts

    sales.forEach(s => {
      const saleTotal = Number(s.totalAmount) || 0;
      const qty = Number(s.quantity) || 1;
      totalUnitsSold += qty;

      if (s.isDebt && s.debtDetails) {
        // Debt sale: only count what has been collected as revenue
        const remaining = Number(s.debtDetails.remainingBalance) || 0;
        const collected = Number(s.debtDetails.collectedAmount || s.debtDetails.amountPaid) || 0;
        debtReceivables += remaining;
        collectedFromDebt += collected;

        // Revenue contribution = only collected portion
        revenue += collected;

        // Profit contribution proportional to collected amount
        if (saleTotal > 0 && collected > 0) {
          const saleProfit = Number(s.totalProfit) || 0;
          const collectionRatio = Math.min(1, collected / saleTotal);
          grossProfit += saleProfit * collectionRatio;
        }

        // Tender breakdown for collected debt
        if (collected > 0) {
          if (s.paymentMethod === 'Card') cardRevenue += collected;
          else if (s.paymentMethod === 'MoMo') momoRevenue += collected;
          else if (s.paymentMethod === 'Bank') bankRevenue += collected;
          else cashRevenue += collected;
        }
      } else {
        // Cash / card / full payment — count entirely as revenue
        revenue += saleTotal;
        grossProfit += Number(s.totalProfit) || 0;

        if (s.paymentMethod === 'Card') cardRevenue += saleTotal;
        else if (s.paymentMethod === 'MoMo') momoRevenue += saleTotal;
        else if (s.paymentMethod === 'Bank') bankRevenue += saleTotal;
        else cashRevenue += saleTotal;
      }
    });

    let totalExpenseAmount = 0;
    expenses.forEach(e => {
      totalExpenseAmount += Number(e.amount) || 0;
    });

    const netProfit = grossProfit - totalExpenseAmount;
    const marginPct = revenue > 0 ? Math.round((grossProfit / revenue) * 100) : 0;

    // Update KPI Card values in RWF
    const elRevenue = document.getElementById('kpi-revenue');
    const elGrossProfit = document.getElementById('kpi-gross-profit');
    const elNetProfit = document.getElementById('kpi-net-profit');
    const elUnits = document.getElementById('kpi-units-sold');
    const elMarginBadge = document.getElementById('kpi-margin-badge');

    if (elRevenue) elRevenue.textContent = state.formatMoney(revenue);
    if (elGrossProfit) elGrossProfit.textContent = state.formatMoney(grossProfit);
    if (elNetProfit) elNetProfit.textContent = state.formatMoney(netProfit);
    if (elUnits) elUnits.textContent = `${totalUnitsSold.toLocaleString()} PCS`;
    if (elMarginBadge) elMarginBadge.textContent = `${marginPct}% Margin`;

    // Tender Breakdown
    const elCash = document.getElementById('tender-cash');
    const elCard = document.getElementById('tender-card');
    const elMomo = document.getElementById('tender-momo');
    const elBank = document.getElementById('tender-bank');
    const elDebt = document.getElementById('tender-debt');

    if (elCash) elCash.textContent = state.formatMoney(cashRevenue);
    if (elCard) elCard.textContent = state.formatMoney(cardRevenue);
    if (elMomo) elMomo.textContent = state.formatMoney(momoRevenue);
    if (elBank) elBank.textContent = state.formatMoney(bankRevenue);
    if (elDebt) elDebt.textContent = state.formatMoney(debtReceivables);
  }

  renderLowStockAlerts() {
    const container = document.getElementById('low-stock-alerts-container');
    if (!container) return;

    // Flag low stock if quantity <= 3 OR quantity <= 20% of max/initial capacity
    const lowStockItems = this.stockList.filter(item => {
      const qty = Number(item.quantity) || 0;
      const initial = Number(item.initialQuantity || item.initialStock || (qty > 0 ? qty : 10));
      const threshold = Math.max(3, Math.ceil(initial * 0.20));
      return qty <= threshold;
    });

    if (lowStockItems.length === 0) {
      container.innerHTML = `
        <div class="glass-panel rounded-2xl p-4 flex items-center justify-between border-emerald-500/20">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
            <div>
              <div class="text-sm font-bold text-slate-100">Boutique Inventory Optimized</div>
              <div class="text-xs text-slate-400">All luxury apparel lines adequately stocked (&gt;20% capacity).</div>
            </div>
          </div>
          <span class="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300">Optimal</span>
        </div>
      `;
      return;
    }

    // Compute sales in last 30 days for velocity indication
    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
    const recentSales = this.salesList.filter(s => (s.timestamp || 0) >= thirtyDaysAgo);
    const itemDailyVelocity = {};
    recentSales.forEach(s => {
      itemDailyVelocity[s.itemName] = (itemDailyVelocity[s.itemName] || 0) + (Number(s.quantity) || 1);
    });

    container.innerHTML = lowStockItems.map(item => {
      const qty = Number(item.quantity) || 0;
      const isOut = qty <= 0;
      const dailyRate = (itemDailyVelocity[item.name] || 0) / 30;
      const daysLeft = dailyRate > 0 ? Math.ceil(qty / dailyRate) : null;

      return `
        <div class="glass-panel rounded-2xl p-3.5 sm:p-4 flex items-center justify-between border-amber-500/30 hover:border-amber-500/60 transition">
          <div class="flex items-center gap-3 truncate">
            <div class="w-10 h-10 rounded-xl ${isOut ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'} flex items-center justify-center shrink-0">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
            </div>
            <div class="truncate">
              <div class="flex items-center gap-1.5">
                <span class="text-xs font-bold text-amber-400 uppercase tracking-wide truncate">${item.brand || 'Boutique'}</span>
                <span class="px-1.5 py-0.2 rounded text-[9px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/30">⚠️ &le;20% CAP</span>
              </div>
              <div class="text-sm font-bold text-slate-100 truncate">${item.name}</div>
              <div class="text-[10px] text-slate-400">
                ${daysLeft !== null ? `⚡ Depletion pace: ~${daysLeft} days left` : 'Usage alert'}
              </div>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <span class="px-2.5 py-1 rounded-xl text-xs font-bold ${isOut ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300 animate-pulse'}">
              ${isOut ? 'Sold Out' : `${qty} left`}
            </span>
            <button onclick="window.III_Stock.editItem('${item.id}')" class="px-2.5 py-1 rounded-xl bg-blue-600/20 text-blue-300 hover:bg-blue-600 hover:text-white transition text-xs font-bold">
              Restock
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  renderSalesLedger() {
    const container = document.getElementById('dashboard-ledger-table-body');
    if (!container) return;

    if (this.salesList.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="7" class="py-12 text-center text-slate-500 text-sm">
            No sales recorded in database yet.
          </td>
        </tr>
      `;
      return;
    }

    const state = window.III_State;
    const sorted = [...this.salesList].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

    container.innerHTML = sorted.map(s => {
      return `
        <tr class="border-b border-slate-800/80 hover:bg-slate-800/20 transition text-xs">
          <!-- Receipt # -->
          <td class="py-3 px-3 font-mono font-bold text-slate-200">
            ${s.receiptNo}
          </td>

          <!-- Garment & Brand -->
          <td class="py-3 px-3 font-medium text-slate-100">
            <div class="font-bold truncate max-w-[180px]">${s.itemName}</div>
            <div class="text-[10px] text-amber-400 uppercase">${s.brand || 'Boutique'}</div>
          </td>

          <!-- Quantity -->
          <td class="py-3 px-3 text-center font-bold text-slate-300">
            ${s.quantity}
          </td>

          <!-- Mode & Tender -->
          <td class="py-3 px-3 uppercase text-[11px] font-semibold text-slate-400">
            <span class="px-2 py-0.5 rounded-md ${s.mode === 'wholesale' ? 'bg-amber-500/20 text-amber-300' : 'bg-blue-500/20 text-blue-300'}">${s.mode}</span>
            <span class="ml-1">${s.paymentMethod}</span>
          </td>

          <!-- Total Amount (Privacy Sensitive) -->
          <td class="py-3 px-3 font-bold text-slate-100 privacy-sensitive">
            ${state.formatMoney(s.totalAmount)}
          </td>

          <!-- Profit (Privacy Sensitive) -->
          <td class="py-3 px-3 font-bold text-emerald-400 privacy-sensitive">
            +${state.formatMoney(s.totalProfit)}
          </td>

          <!-- Receipt Action -->
          <td class="py-3 px-3 text-right">
            <button onclick="window.III_Sales.openReceiptModal(${JSON.stringify(s).replace(/"/g, '&quot;')})" class="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-blue-600 hover:text-white transition" title="View Digital Receipt">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }
}

window.III_Dashboard = new IIIDashboard();
