/**
 * III Inventory - Admin Suite
 * Enterprise Valuation in RWF, Staff Roster with 4-Digit PINs, Shop Identity,
 * Clickable Debt Ledger with Installments, Filtered Export Reports Suite,
 * Business Insights & Stock Velocity Run-out Forecaster.
 */
class IIIAdmin {
  constructor() {
    this.salesList = [];
    this.stockList = [];
    this.expensesList = [];
    this.selectedDebtSale = null;
    this.debtFilterStatus = 'all'; // 'all' | 'unsettled' | 'settled'

    // Export Report Filter State
    this.reportScope = 'sales'; // 'sales' | 'stock' | 'debts' | 'expenses' | 'audit'
    this.reportTimeframe = 'month'; // 'day' | 'week' | 'month' | 'year' | 'all' | 'custom'
    this.customStartDate = '';
    this.customEndDate = '';
  }

  async init() {
    this.bindEvents();
    await this.render();
  }

  bindEvents() {
    // 1. Debt Filter Tabs
    document.querySelectorAll('.debt-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.debt-filter-btn').forEach(b => {
          b.classList.remove('bg-blue-600', 'text-white', 'font-bold');
          b.classList.add('bg-slate-900', 'text-slate-400');
        });
        btn.classList.add('bg-blue-600', 'text-white', 'font-bold');
        btn.classList.remove('bg-slate-900', 'text-slate-400');

        this.debtFilterStatus = btn.dataset.status || 'all';
        this.renderDebtLedger();
      });
    });

    // Debt Search
    const debtSearch = document.getElementById('debt-search-input');
    if (debtSearch) {
      debtSearch.addEventListener('input', () => this.renderDebtLedger());
    }

    // Close Debt Modal
    const btnCloseDebtModal = document.getElementById('btn-close-debt-modal');
    if (btnCloseDebtModal) {
      btnCloseDebtModal.addEventListener('click', () => {
        document.getElementById('debt-detail-modal').classList.add('modal-hidden');
        this.selectedDebtSale = null;
      });
    }

    // Submit Installment Payment
    const btnSubmitPayment = document.getElementById('btn-submit-debt-payment');
    if (btnSubmitPayment) {
      btnSubmitPayment.addEventListener('click', () => this.handleRecordDebtPayment());
    }

    // 2. Shop Name Update
    const btnSaveStoreName = document.getElementById('btn-save-store-name');
    if (btnSaveStoreName) {
      btnSaveStoreName.addEventListener('click', () => this.handleUpdateStoreName());
    }

    // 3. Staff Roster & PIN Controls
    const btnAddStaff = document.getElementById('btn-add-staff-member');
    if (btnAddStaff) {
      btnAddStaff.addEventListener('click', () => this.openAddStaffModal());
    }

    const btnSubmitNewStaff = document.getElementById('btn-submit-new-staff') || document.getElementById('btn-save-staff-modal');
    if (btnSubmitNewStaff) {
      btnSubmitNewStaff.addEventListener('click', () => this.handleSaveStaffMember());
    }

    const btnSaveStaffModal = document.getElementById('btn-save-staff-modal');
    if (btnSaveStaffModal && btnSaveStaffModal !== btnSubmitNewStaff) {
      btnSaveStaffModal.addEventListener('click', () => this.handleSaveStaffMember());
    }

    const btnCloseStaffModal = document.getElementById('btn-close-staff-modal');
    if (btnCloseStaffModal) {
      btnCloseStaffModal.addEventListener('click', () => {
        const modal = document.getElementById('staff-member-modal');
        if (modal) modal.classList.add('modal-hidden');
      });
    }

    const btnCancelStaffModal = document.getElementById('btn-cancel-staff-modal');
    if (btnCancelStaffModal) {
      btnCancelStaffModal.addEventListener('click', () => {
        const modal = document.getElementById('staff-member-modal');
        if (modal) modal.classList.add('modal-hidden');
      });
    }

    // Admin Master PIN Update
    const btnSaveAdminPin = document.getElementById('btn-save-admin-pin');
    if (btnSaveAdminPin) {
      btnSaveAdminPin.addEventListener('click', () => this.handleUpdateAdminPin());
    }

    // Switch to Staff Mode Button
    const btnLockToStaff = document.getElementById('btn-switch-to-staff-mode');
    if (btnLockToStaff) {
      btnLockToStaff.addEventListener('click', () => {
        window.III_Auth.enterApp('staff');
        window.III_State.showToast('Switched to Restricted Staff Mode', 'info');
      });
    }

    // 4. Export Reports Controls
    const reportScopeSelect = document.getElementById('report-scope-select');
    if (reportScopeSelect) {
      reportScopeSelect.addEventListener('change', (e) => {
        this.reportScope = e.target.value;
      });
    }

    const reportTimeframeSelect = document.getElementById('report-timeframe-select');
    const customDateContainer = document.getElementById('report-custom-date-container');
    if (reportTimeframeSelect) {
      reportTimeframeSelect.addEventListener('change', (e) => {
        this.reportTimeframe = e.target.value;
        if (customDateContainer) {
          if (this.reportTimeframe === 'custom') {
            customDateContainer.classList.remove('hidden');
          } else {
            customDateContainer.classList.add('hidden');
          }
        }
      });
    }

    const btnExportCSV = document.getElementById('btn-export-report-csv');
    if (btnExportCSV) {
      btnExportCSV.addEventListener('click', () => this.exportReportToCSV());
    }

    const btnExportPDF = document.getElementById('btn-export-report-pdf');
    if (btnExportPDF) {
      btnExportPDF.addEventListener('click', () => this.exportReportToPDF());
    }

    const btnPrintReport = document.getElementById('btn-open-printable-report');
    if (btnPrintReport) {
      btnPrintReport.addEventListener('click', () => this.openPrintableReportModal());
    }

    const btnClosePrintReport = document.getElementById('btn-close-print-report');
    if (btnClosePrintReport) {
      btnClosePrintReport.addEventListener('click', () => {
        document.getElementById('printable-report-modal').classList.add('modal-hidden');
      });
    }

    const btnTriggerPrint = document.getElementById('btn-trigger-print');
    if (btnTriggerPrint) {
      btnTriggerPrint.addEventListener('click', () => {
        window.print();
      });
    }

    // Clean Zero-State Store Reset Handler
    const btnCleanResetZero = document.getElementById('btn-clean-reset-zero');
    if (btnCleanResetZero) {
      btnCleanResetZero.addEventListener('click', () => this.handleCleanResetZero());
    }

    // Seed Demo Records Handler
    const btnSeedDemoData = document.getElementById('btn-seed-boutique-data');
    if (btnSeedDemoData) {
      btnSeedDemoData.addEventListener('click', () => this.handleSeedDemoData());
    }

    // Admin PIN Reset Modal Handlers
    const btnSaveResetPin = document.getElementById('btn-save-admin-pin-reset');
    if (btnSaveResetPin) {
      btnSaveResetPin.addEventListener('click', () => this.handleSaveResetPin());
    }

    const btnCancelResetPin = document.getElementById('btn-cancel-admin-pin-reset');
    if (btnCancelResetPin) {
      btnCancelResetPin.addEventListener('click', () => {
        const modal = document.getElementById('admin-pin-reset-modal');
        if (modal) modal.classList.add('modal-hidden');
      });
    }

    // State events
    window.III_State.on('refreshAll', () => this.render());
    window.III_State.on('saleCompleted', () => this.render());
    window.III_State.on('stockUpdated', () => this.render());
  }

  async render() {
    const db = window.III_DB;
    const state = window.III_State;

    this.salesList = await db.getSales();
    this.stockList = await db.getStock();
    this.expensesList = await db.getExpenses();

    // 1. Valuation Analytics in RWF
    let totalStockUnits = 0;
    let totalCostValuation = 0;
    let projectedRetailValuation = 0;
    let projectedWholesaleValuation = 0;

    this.stockList.forEach(item => {
      const qty = Number(item.quantity) || 0;
      const cost = Number(item.buyingPrice) || 0;
      const retail = Number(item.minRetailPrice) || cost * 1.6;
      const wholesale = Number(item.minWholesalePrice) || cost * 1.3;

      totalStockUnits += qty;
      totalCostValuation += qty * cost;
      projectedRetailValuation += qty * retail;
      projectedWholesaleValuation += qty * wholesale;
    });

    const potentialGrossProfit = projectedRetailValuation - totalCostValuation;

    // Debt Receivables
    let totalDebtReceivables = 0;
    const debtSales = this.salesList.filter(s => s.isDebt && s.debtDetails);
    debtSales.forEach(s => {
      totalDebtReceivables += Number(s.debtDetails.remainingBalance) || 0;
    });

    // Update UI Valuation Metrics
    const elUnits = document.getElementById('valuation-total-units');
    const elCostVal = document.getElementById('valuation-cost-value');
    const elRetailVal = document.getElementById('valuation-retail-value');
    const elWholesaleVal = document.getElementById('valuation-wholesale-value');
    const elPotentialProfit = document.getElementById('valuation-potential-profit');
    const elDebtReceivables = document.getElementById('valuation-debt-receivables');

    if (elUnits) elUnits.textContent = `${totalStockUnits.toLocaleString()} Units`;
    if (elCostVal) elCostVal.textContent = state.formatMoney(totalCostValuation);
    if (elRetailVal) elRetailVal.textContent = state.formatMoney(projectedRetailValuation);
    if (elWholesaleVal) elWholesaleVal.textContent = state.formatMoney(projectedWholesaleValuation);
    if (elPotentialProfit) elPotentialProfit.textContent = `+${state.formatMoney(potentialGrossProfit)}`;
    if (elDebtReceivables) elDebtReceivables.textContent = state.formatMoney(totalDebtReceivables);

    // Sync Store Profile info
    const config = state.storeConfig;
    if (config) {
      const elStoreName = document.getElementById('admin-profile-store-name');
      const inputStoreName = document.getElementById('admin-input-store-name');
      const elOwnerName = document.getElementById('admin-profile-owner-name');
      const elPhone = document.getElementById('admin-profile-phone');

      if (elStoreName) elStoreName.textContent = config.storeName || 'III INVENTORY KIGALI';
      if (inputStoreName && !inputStoreName.value) inputStoreName.value = config.storeName || 'III INVENTORY KIGALI';
      if (elOwnerName) elOwnerName.textContent = config.ownerName || 'Admin';
      if (elPhone) elPhone.textContent = config.phone || '+250 788 000 111';
    }

    // Render Sub-components
    this.renderStaffRoster();
    this.renderDebtLedger();
    this.renderBusinessInsights();
  }

  // =========================================================================
  // SHOP IDENTITY & STORE NAME
  // =========================================================================
  async handleUpdateStoreName() {
    const input = document.getElementById('admin-input-store-name');
    const newName = input ? input.value.trim() : '';

    if (!newName) {
      window.III_State.showToast('Please enter a valid boutique name', 'warning');
      return;
    }

    const config = window.III_State.storeConfig || {};
    config.storeName = newName;
    await window.III_DB.saveSettings(config);
    window.III_State.storeConfig = config;

    // Update global shop name elements across all views
    document.querySelectorAll('.store-name-display').forEach(el => {
      el.textContent = newName;
    });
    const shopTitle = document.getElementById('login-shop-name');
    if (shopTitle) shopTitle.textContent = newName;

    const elStoreName = document.getElementById('admin-profile-store-name');
    if (elStoreName) elStoreName.textContent = newName;

    await window.III_DB.logAudit('Shop Name Updated', { storeName: newName });
    window.III_State.showToast(`Boutique Name updated to "${newName}"`, 'success');
  }

  // =========================================================================
  // USER ACCOUNTS, VISIBLE PINS & APP USAGE TRACKING HUB
  // =========================================================================
  renderStaffRoster() {
    const container = document.getElementById('staff-roster-container');
    if (!container) return;

    const config = window.III_State.storeConfig || {};
    const adminUsage = window.III_Auth ? window.III_Auth.getUserUsage('admin') : '18m active today';
    const adminPin = config.adminPin || '8614';
    const adminName = config.ownerName || 'Master Executive Admin';

    const staffMembers = config.staffMembers || [];

    let html = `
      <!-- Master Executive Admin Account Card -->
      <div class="p-3.5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 font-black text-sm flex items-center justify-center border border-amber-500/40 shadow-inner shrink-0">
            👑
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-black text-slate-100">${adminName}</span>
              <span class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">Master Admin</span>
            </div>
            <div class="text-[10px] text-slate-400 mt-0.5 flex items-center gap-2">
              <span class="text-emerald-400 font-medium flex items-center gap-1">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block"></span>
                ${adminUsage}
              </span>
              <span>&bull;</span>
              <span>PIN:</span>
              <button type="button" onclick="window.III_Admin.copyPinToClipboard('${adminPin}', '${adminName}')" class="font-mono text-amber-400 font-black tracking-widest text-xs bg-slate-950 px-2 py-0.5 rounded-lg border border-amber-500/40 hover:bg-amber-500/20 transition flex items-center gap-1" title="Click to Copy PIN">
                <span>${adminPin}</span>
                <span class="text-[9px] text-slate-400">📋</span>
              </button>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
          <button type="button" onclick="window.III_Admin.openResetPinModal('admin', '${adminName.replace(/'/g, "\\'")}', '${adminPin}')" class="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1 transition shadow-sm" title="Change Admin PIN">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/></svg>
            <span>Reset PIN</span>
          </button>
        </div>
      </div>
    `;

    html += staffMembers.map(staff => {
      const usage = window.III_Auth ? window.III_Auth.getUserUsage(staff.id) : 'Active today';
      return `
        <div class="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-blue-600/20 text-blue-400 font-bold text-xs flex items-center justify-center border border-blue-500/30 shrink-0">
              ${staff.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold text-slate-100">${staff.name}</span>
                <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">${staff.role || 'Staff'}</span>
              </div>
              <div class="text-[10px] text-slate-400 mt-0.5 flex items-center gap-2">
                <span class="text-blue-300 font-medium flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block"></span>
                  ${usage}
                </span>
                <span>&bull;</span>
                <span>PIN:</span>
                <button type="button" onclick="window.III_Admin.copyPinToClipboard('${staff.pin}', '${staff.name.replace(/'/g, "\\'")}')" class="font-mono text-amber-400 font-black tracking-widest text-xs bg-slate-950 px-2 py-0.5 rounded-lg border border-slate-800 hover:border-amber-500/40 transition flex items-center gap-1" title="Click to Copy PIN">
                  <span>${staff.pin}</span>
                  <span class="text-[9px] text-slate-400">📋</span>
                </button>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
            <button type="button" onclick="window.III_Admin.openResetPinModal('${staff.id}', '${staff.name.replace(/'/g, "\\'")}', '${staff.pin}')" class="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-[11px] font-bold flex items-center gap-1 transition" title="Reset Staff PIN">
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/></svg>
              <span>Reset PIN</span>
            </button>
            <button type="button" onclick="window.III_Admin.openEditStaffModal('${staff.id}')" class="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs font-bold" title="Edit Staff Profile">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
            </button>
            <button type="button" onclick="window.III_Admin.handleDeleteStaff('${staff.id}')" class="p-1.5 rounded-xl bg-rose-950/40 text-rose-400 hover:bg-rose-600 hover:text-white transition text-xs font-bold" title="Remove Staff">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = html;
  }

  copyPinToClipboard(pin, name) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(pin).then(() => {
        window.III_State.showToast(`PIN for "${name}" copied to clipboard (${pin})`, 'success');
      }).catch(() => {
        window.III_State.showToast(`PIN: ${pin}`, 'info');
      });
    } else {
      window.III_State.showToast(`PIN: ${pin}`, 'info');
    }
  }

  openAddStaffModal() {
    const modal = document.getElementById('staff-member-modal');
    if (!modal) return;

    document.getElementById('staff-modal-title').textContent = 'Add Staff Account';
    document.getElementById('staff-modal-subtitle').textContent = 'Configure floor member permissions and 4-digit PIN';
    document.getElementById('staff-modal-id').value = '';
    document.getElementById('staff-modal-name').value = '';
    document.getElementById('staff-modal-role').value = 'Floor Associate';
    const phoneInput = document.getElementById('staff-modal-phone');
    if (phoneInput) phoneInput.value = '';
    const pinInput = document.getElementById('staff-modal-pin');
    if (pinInput) pinInput.value = '';

    modal.classList.remove('modal-hidden');
  }

  openEditStaffModal(staffId) {
    const config = window.III_State.storeConfig || {};
    const staffMembers = config.staffMembers || [];
    const staff = staffMembers.find(s => s.id === staffId);
    if (!staff) return;

    const modal = document.getElementById('staff-member-modal');
    if (!modal) return;

    document.getElementById('staff-modal-title').textContent = 'Edit Staff Profile';
    document.getElementById('staff-modal-subtitle').textContent = `Modify account parameters for ${staff.name}`;
    document.getElementById('staff-modal-id').value = staff.id;
    document.getElementById('staff-modal-name').value = staff.name || '';
    document.getElementById('staff-modal-role').value = staff.role || 'Floor Associate';
    const phoneInput = document.getElementById('staff-modal-phone');
    if (phoneInput) phoneInput.value = staff.phone || '';
    const pinInput = document.getElementById('staff-modal-pin');
    if (pinInput) pinInput.value = staff.pin || '';

    modal.classList.remove('modal-hidden');
  }

  async handleSaveStaffMember() {
    const idInput = document.getElementById('staff-modal-id');
    const nameInput = document.getElementById('staff-modal-name');
    const roleInput = document.getElementById('staff-modal-role');
    const phoneInput = document.getElementById('staff-modal-phone');
    const pinInput = document.getElementById('staff-modal-pin');

    const staffId = idInput ? idInput.value : '';
    const name = nameInput ? nameInput.value.trim() : '';
    const role = roleInput ? roleInput.value : 'Floor Associate';
    const phone = phoneInput ? phoneInput.value.trim() : '';
    const pin = pinInput ? pinInput.value.trim() : '';

    if (!name) {
      window.III_State.showToast('Please enter the staff member\'s full name', 'warning');
      return;
    }

    if (!pin || pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      window.III_State.showToast('Staff PIN must be exactly 4 numeric digits', 'warning');
      return;
    }

    const config = window.III_State.storeConfig || { staffMembers: [] };
    const staffMembers = config.staffMembers || [];

    // Ensure PIN is not Master Admin or Developer PIN
    if (pin === (config.adminPin || '8614') || pin === '8614') {
      window.III_State.showToast('Staff PIN cannot be identical to Master Admin / Developer PIN', 'warning');
      return;
    }

    // Ensure PIN is unique across staff
    const conflicting = staffMembers.find(s => s.pin === pin && s.id !== staffId);
    if (conflicting) {
      window.III_State.showToast(`PIN is already assigned to "${conflicting.name}"`, 'warning');
      return;
    }

    if (staffId) {
      // Edit existing
      const existing = staffMembers.find(s => s.id === staffId);
      if (existing) {
        existing.name = name;
        existing.role = role;
        existing.phone = phone;
        existing.pin = pin;
      }
    } else {
      // Create new
      const newStaff = {
        id: `staff_${Date.now()}`,
        name,
        role,
        phone,
        pin,
        usageSeconds: 0,
        createdAt: new Date().toISOString()
      };
      staffMembers.push(newStaff);
    }

    config.staffMembers = staffMembers;
    await window.III_DB.saveSettings(config);
    window.III_State.storeConfig = config;

    const modal = document.getElementById('staff-member-modal');
    if (modal) modal.classList.add('modal-hidden');

    this.renderStaffRoster();
    if (window.III_Auth && window.III_Auth.showSuccessIndicator) {
      await window.III_Auth.showSuccessIndicator('Staff Account Saved', `${name} (${role}) active with PIN ${pin}`);
    }
    window.III_State.showToast(`Staff member "${name}" saved successfully!`, 'success');
  }

  async handleDeleteStaff(staffId) {
    const config = window.III_State.storeConfig || {};
    const staffMembers = config.staffMembers || [];
    const staff = staffMembers.find(s => s.id === staffId);
    if (!staff) return;

    const confirmed = confirm(`Are you sure you want to remove staff member "${staff.name}" (${staff.role})?\n\nAll historical sales recorded by this staff member will remain intact.`);
    if (!confirmed) return;

    config.staffMembers = staffMembers.filter(s => s.id !== staffId);
    await window.III_DB.saveSettings(config);
    window.III_State.storeConfig = config;

    this.renderStaffRoster();
    window.III_State.showToast(`Staff member "${staff.name}" removed`, 'info');
  }

  openResetPinModal(userId, userName, currentPin) {
    const modal = document.getElementById('admin-pin-reset-modal');
    if (!modal) return;

    const targetIdInput = document.getElementById('reset-pin-target-userid');
    const nameInput = document.getElementById('reset-pin-user-name');
    const newPinInput = document.getElementById('reset-pin-new-pin');
    const subtitle = document.getElementById('reset-pin-user-subtitle');

    if (targetIdInput) targetIdInput.value = userId;
    if (nameInput) nameInput.value = userName;
    if (newPinInput) {
      newPinInput.value = '';
      setTimeout(() => newPinInput.focus(), 150);
    }
    if (subtitle) {
      subtitle.textContent = `Set new 4-digit PIN for ${userName} (Current: ${currentPin})`;
    }

    modal.classList.remove('modal-hidden');
  }

  async handleSaveResetPin() {
    const targetIdInput = document.getElementById('reset-pin-target-userid');
    const nameInput = document.getElementById('reset-pin-user-name');
    const newPinInput = document.getElementById('reset-pin-new-pin');

    const userId = targetIdInput ? targetIdInput.value : '';
    const userName = nameInput ? nameInput.value : 'User';
    const newPin = newPinInput ? newPinInput.value.trim() : '';

    if (!newPin || newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
      window.III_State.showToast('Please enter a valid 4-digit numeric PIN', 'warning');
      return;
    }

    if (!window.III_Auth) return;

    const success = await window.III_Auth.resetUserPin(userId, newPin);
    if (success) {
      const modal = document.getElementById('admin-pin-reset-modal');
      if (modal) modal.classList.add('modal-hidden');
      this.renderStaffRoster();
      window.III_State.showToast(`PIN for "${userName}" updated to "${newPin}" successfully!`, 'success');
    }
  }

  // =========================================================================
  // ZERO-STATE STORE RESET & DEMO SEED HANDLERS
  // =========================================================================
  async handleCleanResetZero() {
    const confirmed = confirm(
      '⚠️ CLEAN RESET TO ZERO (0 RWF):\n\nThis will permanently wipe all demo stock, sales transactions, debts and expenses, resetting your boutique catalog and dashboard to a 100% clean 0 RWF production state.\n\nAll staff accounts and your boutique name will be preserved.\n\nDo you want to proceed?'
    );
    if (!confirmed) return;

    const pin = await window.III_Auth.requestPinVerification({
      title: 'Authorize Zero Reset',
      subtitle: 'Enter Master Admin PIN to confirm clean zero-state store wipe',
      requireAdmin: true
    });

    if (!pin) {
      window.III_State.showToast('Zero-state reset cancelled', 'info');
      return;
    }

    const success = await window.III_Auth.resetStoreDataToCleanZero(pin);
    if (success) {
      await this.render();
      window.III_State.emit('refreshAll');
      window.III_State.showToast('Store reset to clean 0 RWF state! Ready for real inventory.', 'success', 4000);
    }
  }

  async handleSeedDemoData() {
    const confirmed = confirm(
      '🔄 LOAD LUXURY DEMO DATASET:\n\nThis will reset the store database and load demo luxury apparel items, sales transactions in RWF, and direct boutique expenses.\n\nDo you want to proceed?'
    );
    if (!confirmed) return;

    const pin = await window.III_Auth.requestPinVerification({
      title: 'Authorize Demo Seed',
      subtitle: 'Enter Admin PIN to seed boutique demo records',
      requireAdmin: true
    });

    if (!pin) {
      window.III_State.showToast('Demo seed cancelled', 'info');
      return;
    }

    await window.III_SEED.populateDemoData();
    await this.render();
    window.III_State.emit('refreshAll');
    window.III_State.showToast('Luxury demo dataset loaded in RWF!', 'success');
  }

  // =========================================================================
  // ENTERPRISE VALUATION DEEP DRILLDOWNS
  // =========================================================================
  openValuationDrilldown(metricType) {
    const state = window.III_State;
    const modal = document.getElementById('deep-analysis-modal');
    if (!modal) return;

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

    const theadRow = document.getElementById('deep-analysis-table-header');
    const tbody = document.getElementById('deep-analysis-table-body');
    const searchInput = document.getElementById('deep-analysis-search');
    if (searchInput) searchInput.value = '';

    let totalUnits = 0;
    let totalCost = 0;
    let totalRetail = 0;
    let totalWholesale = 0;

    this.stockList.forEach(item => {
      const qty = Number(item.quantity) || 0;
      const cost = Number(item.buyingPrice) || 0;
      const retail = Number(item.minRetailPrice) || cost * 1.6;
      const wholesale = Number(item.minWholesalePrice) || cost * 1.3;

      totalUnits += qty;
      totalCost += qty * cost;
      totalRetail += qty * retail;
      totalWholesale += qty * wholesale;
    });

    const potentialSpread = totalRetail - totalCost;

    if (metricType === 'cost_val') {
      if (elTitle) elTitle.textContent = 'Total Cost Valuation Breakdown';
      if (elSubtitle) elSubtitle.textContent = 'Procurement investment & True Landed Costs committed into physical inventory stock';
      if (elBadge) elBadge.textContent = 'Cost Assets';
      if (elIcon) elIcon.innerHTML = '🏷️';

      if (elKpi1Label) elKpi1Label.textContent = 'Committed Cost Valuation';
      if (elKpi1Val) elKpi1Val.textContent = state.formatMoney(totalCost);

      if (elKpi2Label) elKpi2Label.textContent = 'Total Physical Units';
      if (elKpi2Val) elKpi2Val.textContent = `${totalUnits.toLocaleString()} PCS`;

      const avgUnitCost = totalUnits > 0 ? Math.round(totalCost / totalUnits) : 0;
      if (elKpi3Label) elKpi3Label.textContent = 'Avg Inventory Unit Cost';
      if (elKpi3Val) elKpi3Val.textContent = state.formatMoney(avgUnitCost);

      if (theadRow) {
        theadRow.innerHTML = `
          <th class="py-2.5 px-3">Garment & Brand</th>
          <th class="py-2.5 px-3">Category</th>
          <th class="py-2.5 px-3 text-center">Stock Qty</th>
          <th class="py-2.5 px-3 text-right">Unit Cost (RWF)</th>
          <th class="py-2.5 px-3 text-right">Total Cost Asset</th>
          <th class="py-2.5 px-3 text-right">Supplier</th>
        `;
      }

      if (tbody) {
        tbody.innerHTML = this.stockList.map(item => {
          const qty = Number(item.quantity) || 0;
          const cost = Number(item.buyingPrice) || 0;
          return `
            <tr class="hover:bg-slate-900/60 transition text-xs">
              <td class="py-3 px-3">
                <div class="font-bold text-slate-100">${item.name}</div>
                <div class="text-[10px] text-amber-400 uppercase">${item.brand || 'Boutique'}</div>
              </td>
              <td class="py-3 px-3"><span class="px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-300 text-[10px] font-bold">${item.category || 'Apparel'}</span></td>
              <td class="py-3 px-3 text-center font-bold text-slate-200">${qty}</td>
              <td class="py-3 px-3 text-right font-mono text-slate-300">${state.formatMoney(cost)}</td>
              <td class="py-3 px-3 text-right font-mono font-bold text-slate-100">${state.formatMoney(qty * cost)}</td>
              <td class="py-3 px-3 text-right text-[11px] text-slate-400">${item.supplier || 'Direct'}</td>
            </tr>
          `;
        }).join('');
      }
    } else if (metricType === 'retail_val' || metricType === 'wholesale_val' || metricType === 'profit_spread') {
      const isWholesale = metricType === 'wholesale_val';
      const targetVal = isWholesale ? totalWholesale : totalRetail;

      if (elTitle) elTitle.textContent = isWholesale ? 'Wholesale Realization Potential' : (metricType === 'profit_spread' ? 'Gross Spread & Margin Potential' : 'Retail Realization Potential');
      if (elSubtitle) elSubtitle.textContent = isWholesale ? 'Projected gross revenue upon clearing full inventory at ikiranguzo (wholesale) prices' : 'Projected gross revenue upon clearing full inventory at igiciro cya detaye (retail) prices';
      if (elBadge) elBadge.textContent = isWholesale ? 'Wholesale (Ikiranguzo)' : 'Retail (Detaye)';
      if (elIcon) elIcon.innerHTML = isWholesale ? '📦' : '💎';

      if (elKpi1Label) elKpi1Label.textContent = isWholesale ? 'Wholesale Potential' : (metricType === 'profit_spread' ? 'Potential Gross Spread' : 'Retail Realization Value');
      if (elKpi1Val) elKpi1Val.textContent = metricType === 'profit_spread' ? `+${state.formatMoney(potentialSpread)}` : state.formatMoney(targetVal);

      if (elKpi2Label) elKpi2Label.textContent = 'Committed Cost';
      if (elKpi2Val) elKpi2Val.textContent = state.formatMoney(totalCost);

      const marginPct = totalRetail > 0 ? Math.round((potentialSpread / totalRetail) * 100) : 0;
      if (elKpi3Label) elKpi3Label.textContent = 'Projected Gross Spread';
      if (elKpi3Val) elKpi3Val.textContent = `+${state.formatMoney(potentialSpread)} (${marginPct}%)`;

      if (theadRow) {
        theadRow.innerHTML = `
          <th class="py-2.5 px-3">Garment & Brand</th>
          <th class="py-2.5 px-3 text-center">Stock</th>
          <th class="py-2.5 px-3 text-right">Unit Cost</th>
          <th class="py-2.5 px-3 text-right">Retail (Detaye)</th>
          <th class="py-2.5 px-3 text-right">Wholesale (Ikiranguzo)</th>
          <th class="py-2.5 px-3 text-right">Projected Profit</th>
        `;
      }

      if (tbody) {
        tbody.innerHTML = this.stockList.map(item => {
          const qty = Number(item.quantity) || 0;
          const cost = Number(item.buyingPrice) || 0;
          const ret = Number(item.minRetailPrice) || cost * 1.6;
          const ws = Number(item.minWholesalePrice) || cost * 1.3;
          const profit = (ret - cost) * qty;
          return `
            <tr class="hover:bg-slate-900/60 transition text-xs">
              <td class="py-3 px-3">
                <div class="font-bold text-slate-100">${item.name}</div>
                <div class="text-[10px] text-amber-400 uppercase">${item.brand || 'Boutique'}</div>
              </td>
              <td class="py-3 px-3 text-center font-bold text-slate-200">${qty}</td>
              <td class="py-3 px-3 text-right font-mono text-slate-400">${state.formatMoney(cost)}</td>
              <td class="py-3 px-3 text-right font-mono font-bold text-amber-400">${state.formatMoney(ret)}</td>
              <td class="py-3 px-3 text-right font-mono text-blue-400">${state.formatMoney(ws)}</td>
              <td class="py-3 px-3 text-right font-mono font-bold text-emerald-400">+${state.formatMoney(profit)}</td>
            </tr>
          `;
        }).join('');
      }
    } else if (metricType === 'debt_receivables') {
      const debtSales = this.salesList.filter(s => s.isDebt && s.debtDetails);
      let totalDebt = 0;
      let totalCollected = 0;
      debtSales.forEach(s => {
        totalDebt += Number(s.debtDetails.remainingBalance) || 0;
        totalCollected += Number(s.debtDetails.amountPaid) || 0;
      });

      if (elTitle) elTitle.textContent = 'Client Debt Receivables Ledger';
      if (elSubtitle) elSubtitle.textContent = 'Audit of all outstanding customer credit balances, payment deadlines, and recorded installment advances';
      if (elBadge) elBadge.textContent = 'Credit Audit';
      if (elIcon) elIcon.innerHTML = '📜';

      if (elKpi1Label) elKpi1Label.textContent = 'Outstanding Receivables';
      if (elKpi1Val) elKpi1Val.textContent = state.formatMoney(totalDebt);

      if (elKpi2Label) elKpi2Label.textContent = 'Credit Accounts Count';
      if (elKpi2Val) elKpi2Val.textContent = `${debtSales.length} Clients`;

      if (elKpi3Label) elKpi3Label.textContent = 'Collected Advances';
      if (elKpi3Val) elKpi3Val.textContent = state.formatMoney(totalCollected);

      if (theadRow) {
        theadRow.innerHTML = `
          <th class="py-2.5 px-3">Client & Phone</th>
          <th class="py-2.5 px-3">Item Purchased</th>
          <th class="py-2.5 px-3 text-right">Total (RWF)</th>
          <th class="py-2.5 px-3 text-right">Paid Advance</th>
          <th class="py-2.5 px-3 text-right">Balance Due</th>
          <th class="py-2.5 px-3 text-right">Due Date</th>
        `;
      }

      if (tbody) {
        if (debtSales.length === 0) {
          tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-slate-500 text-xs">No outstanding credit accounts registered.</td></tr>`;
        } else {
          tbody.innerHTML = debtSales.map(s => {
            const d = s.debtDetails || {};
            const isSettled = (Number(d.remainingBalance) || 0) <= 0;
            return `
              <tr class="hover:bg-slate-900/60 transition text-xs">
                <td class="py-3 px-3">
                  <div class="font-bold text-slate-100">${d.clientName || 'Unnamed Client'}</div>
                  <div class="text-[10px] text-slate-400 font-mono">${d.phone || 'N/A'}</div>
                </td>
                <td class="py-3 px-3 font-medium text-slate-200">${s.itemName || 'Garment'} (${s.quantity} pcs)</td>
                <td class="py-3 px-3 text-right font-mono text-slate-300">${state.formatMoney(s.totalAmount)}</td>
                <td class="py-3 px-3 text-right font-mono text-emerald-400">${state.formatMoney(d.amountPaid)}</td>
                <td class="py-3 px-3 text-right font-mono font-black ${isSettled ? 'text-emerald-400' : 'text-rose-400'}">${state.formatMoney(d.remainingBalance)}</td>
                <td class="py-3 px-3 text-right text-[11px] font-mono text-amber-300">${d.dueDate || 'N/A'}</td>
              </tr>
            `;
          }).join('');
        }
      }
    }

    modal.classList.remove('modal-hidden');
  }

  openAddStaffModal() {
    const title = document.getElementById('staff-modal-title');
    if (title) title.textContent = 'Add Boutique Staff Member';
    
    const idEl = document.getElementById('staff-member-id') || document.getElementById('staff-modal-edit-id');
    const nameEl = document.getElementById('staff-member-name') || document.getElementById('staff-modal-name');
    const roleEl = document.getElementById('staff-member-role') || document.getElementById('staff-modal-role');
    const pinEl = document.getElementById('staff-member-pin') || document.getElementById('staff-modal-pin');

    if (idEl) idEl.value = '';
    if (nameEl) nameEl.value = '';
    if (roleEl) roleEl.value = 'Floor Stylist';
    if (pinEl) pinEl.value = '';

    const modal = document.getElementById('staff-member-modal');
    if (modal) modal.classList.remove('modal-hidden');
  }

  openEditStaffModal(staffId) {
    const config = window.III_State.storeConfig || {};
    const staff = (config.staffMembers || []).find(s => s.id === staffId);
    if (!staff) return;

    const title = document.getElementById('staff-modal-title');
    if (title) title.textContent = 'Edit Staff Member';

    const idEl = document.getElementById('staff-member-id') || document.getElementById('staff-modal-edit-id');
    const nameEl = document.getElementById('staff-member-name') || document.getElementById('staff-modal-name');
    const roleEl = document.getElementById('staff-member-role') || document.getElementById('staff-modal-role');
    const pinEl = document.getElementById('staff-member-pin') || document.getElementById('staff-modal-pin');

    if (idEl) idEl.value = staff.id;
    if (nameEl) nameEl.value = staff.name;
    if (roleEl) roleEl.value = staff.role || 'Staff';
    if (pinEl) pinEl.value = staff.pin;

    const modal = document.getElementById('staff-member-modal');
    if (modal) modal.classList.remove('modal-hidden');
  }

  async handleSaveStaffMember() {
    const idEl = document.getElementById('staff-member-id') || document.getElementById('staff-modal-edit-id');
    const nameEl = document.getElementById('staff-member-name') || document.getElementById('staff-modal-name');
    const roleEl = document.getElementById('staff-member-role') || document.getElementById('staff-modal-role');
    const pinEl = document.getElementById('staff-member-pin') || document.getElementById('staff-modal-pin');

    const id = idEl ? idEl.value.trim() : '';
    const name = nameEl ? nameEl.value.trim() : '';
    const role = roleEl ? roleEl.value.trim() : 'Floor Stylist';
    const pin = pinEl ? pinEl.value.trim() : '';

    if (!name) {
      window.III_State.showToast('Please enter staff member full name', 'warning');
      return;
    }

    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      window.III_State.showToast('Staff PIN must be exactly 4 numeric digits', 'warning');
      return;
    }

    const config = window.III_State.storeConfig || {};
    if (!config.staffMembers) config.staffMembers = [];

    if (id) {
      // Edit existing
      const idx = config.staffMembers.findIndex(s => s.id === id);
      if (idx !== -1) {
        config.staffMembers[idx] = { id, name, role, pin };
      }
    } else {
      // Add new
      config.staffMembers.push({
        id: 'staff_' + Date.now(),
        name,
        role: role || 'Floor Stylist',
        pin
      });
    }

    await window.III_DB.saveSettings(config);
    window.III_State.storeConfig = config;

    const modal = document.getElementById('staff-member-modal');
    if (modal) modal.classList.add('modal-hidden');

    this.renderStaffRoster();
    window.III_Auth?.populateStaffSelect(config);
    window.III_State.showToast(`Staff member "${name}" saved with 4-digit PIN!`, 'success');
  }

  async handleDeleteStaff(staffId) {
    const config = window.III_State.storeConfig || {};
    if (!config.staffMembers) return;

    if (config.staffMembers.length <= 1) {
      window.III_State.showToast('At least one staff member must remain in roster', 'warning');
      return;
    }

    config.staffMembers = config.staffMembers.filter(s => s.id !== staffId);
    await window.III_DB.saveSettings(config);
    window.III_State.storeConfig = config;

    this.renderStaffRoster();
    window.III_State.showToast('Staff member removed', 'info');
  }

  async handleUpdateAdminPin() {
    const currentPinInput = document.getElementById('admin-current-pin');
    const newPinInput = document.getElementById('admin-new-pin');

    const currentPin = currentPinInput ? currentPinInput.value.trim() : '';
    const newPin = newPinInput ? newPinInput.value.trim() : '';

    const config = window.III_State.storeConfig || {};

    if (currentPin !== config.adminPin) {
      window.III_State.showToast('Current Admin PIN is incorrect', 'error');
      return;
    }

    if (newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
      window.III_State.showToast('New PIN must be exactly 4 digits', 'warning');
      return;
    }

    config.adminPin = newPin;
    await window.III_DB.saveSettings(config);
    window.III_State.storeConfig = config;

    if (currentPinInput) currentPinInput.value = '';
    if (newPinInput) newPinInput.value = '';

    window.III_State.showToast('Master Admin PIN changed successfully', 'success');
  }

  // =========================================================================
  // DEBT LEDGER & INSTALLMENT RECOVERY
  // =========================================================================
  renderDebtLedger() {
    const container = document.getElementById('debt-ledger-container');
    const searchInput = document.getElementById('debt-search-input');
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

    if (!container) return;

    let debtSales = this.salesList.filter(s => s.isDebt && s.debtDetails);

    // Filter by Status
    if (this.debtFilterStatus === 'unsettled') {
      debtSales = debtSales.filter(s => s.debtDetails.remainingBalance > 0);
    } else if (this.debtFilterStatus === 'settled') {
      debtSales = debtSales.filter(s => s.debtDetails.remainingBalance <= 0);
    }

    // Filter by Query
    if (query) {
      debtSales = debtSales.filter(s => {
        const name = (s.debtDetails.clientName || '').toLowerCase();
        const phone = (s.debtDetails.phone || '').toLowerCase();
        const receipt = (s.receiptNo || '').toLowerCase();
        return name.includes(query) || phone.includes(query) || receipt.includes(query);
      });
    }

    if (debtSales.length === 0) {
      container.innerHTML = `
        <div class="col-span-full text-center py-10 text-slate-500 text-sm glass-panel rounded-2xl">
          <div class="w-12 h-12 mx-auto mb-2 rounded-full bg-slate-900 flex items-center justify-center text-amber-400">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          No credit accounts matching current filter.
        </div>
      `;
      return;
    }

    const state = window.III_State;
    container.innerHTML = debtSales.map(sale => {
      const d = sale.debtDetails;
      const isSettled = d.remainingBalance <= 0;
      const isOverdue = !isSettled && d.dueDate && new Date(d.dueDate) < new Date();
      const installmentCount = (d.payments || []).length;

      return `
        <div onclick="window.III_Admin.openDebtDetailModal('${sale.id}')" class="glass-panel p-4 rounded-2xl flex flex-col justify-between cursor-pointer hover:border-blue-500/50 hover:shadow-lg transition group">
          <div>
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs font-bold text-slate-400 font-mono">${sale.receiptNo}</span>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                isSettled ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                isOverdue ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse' :
                'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }">
                ${isSettled ? 'Settled' : (isOverdue ? 'Overdue' : 'Pending')}
              </span>
            </div>

            <div class="font-bold text-slate-100 text-base truncate group-hover:text-blue-300 transition">${d.clientName}</div>
            <div class="text-xs text-slate-400 mt-0.5 flex items-center justify-between">
              <span>📞 ${d.phone}</span>
              <span class="text-[10px] text-blue-400 font-semibold">${installmentCount} installment${installmentCount !== 1 ? 's' : ''}</span>
            </div>
          </div>

          <div class="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
            <div>
              <div class="text-[10px] text-slate-400 uppercase font-semibold">Remaining Balance</div>
              <div class="text-base font-black ${isSettled ? 'text-emerald-400' : 'text-rose-400'} privacy-sensitive">
                ${state.formatMoney(d.remainingBalance)}
              </div>
            </div>
            <div class="text-right">
              <div class="text-[10px] text-slate-400 uppercase font-semibold">Due Date</div>
              <div class="text-xs font-bold text-slate-300">${d.dueDate || 'Flexible'}</div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  async openDebtDetailModal(saleId) {
    const sale = this.salesList.find(s => s.id === saleId);
    if (!sale || !sale.debtDetails) return;

    this.selectedDebtSale = sale;
    const d = sale.debtDetails;
    const state = window.III_State;
    const modal = document.getElementById('debt-detail-modal');

    document.getElementById('debt-modal-client-name').textContent = d.clientName;
    document.getElementById('debt-modal-phone').textContent = d.phone;
    document.getElementById('debt-modal-total').textContent = state.formatMoney(sale.totalAmount);
    document.getElementById('debt-modal-paid').textContent = state.formatMoney(d.amountPaid);
    document.getElementById('debt-modal-balance').textContent = state.formatMoney(d.remainingBalance);
    document.getElementById('debt-modal-due-date').textContent = d.dueDate || 'N/A';

    // Direct Call & WhatsApp Buttons
    const cleanPhone = (d.phone || '').replace(/[^0-9]/g, '');
    const callBtn = document.getElementById('btn-debt-call');
    const waBtn = document.getElementById('btn-debt-whatsapp');

    if (callBtn) callBtn.href = `tel:${cleanPhone}`;
    if (waBtn) {
      const msg = encodeURIComponent(
        `Dear ${d.clientName},\n` +
        `This is a gentle reminder from ${state.storeConfig?.storeName || 'III INVENTORY KIGALI'} regarding your outstanding balance of ${state.formatMoney(d.remainingBalance)} for receipt #${sale.receiptNo} (Due: ${d.dueDate}).\n` +
        `Please let us know when you would like to complete this installment.\nThank you!`
      );
      waBtn.href = `https://wa.me/${cleanPhone}?text=${msg}`;
    }

    // Render Installment Payments Log
    const paymentsContainer = document.getElementById('debt-modal-payment-history');
    if (paymentsContainer) {
      const payments = d.payments || [];
      if (payments.length === 0) {
        paymentsContainer.innerHTML = `<div class="text-xs text-slate-500 py-3 text-center">No installment payments recorded yet. Record partial payment below.</div>`;
      } else {
        paymentsContainer.innerHTML = payments.map((p, idx) => `
          <div class="flex items-center justify-between py-2 border-b border-slate-800/80 text-xs">
            <div>
              <div class="flex items-center gap-1.5">
                <span class="font-bold text-emerald-400">+${state.formatMoney(p.amount)}</span>
                <span class="px-1.5 py-0.2 rounded bg-slate-800 text-[10px] text-slate-300">${p.paymentMethod || 'Cash'}</span>
              </div>
              ${p.note ? `<div class="text-[10px] text-slate-400 italic mt-0.5">${p.note}</div>` : ''}
            </div>
            <span class="text-[11px] text-slate-400">${new Date(p.date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
          </div>
        `).join('');
      }
    }

    // Reset Installment Input
    const payInput = document.getElementById('debt-installment-amount');
    if (payInput) payInput.value = d.remainingBalance > 0 ? d.remainingBalance : '';

    modal.classList.remove('modal-hidden');
    window.III_App?.pushModalHistory('debt-detail-modal');
  }

  async handleRecordDebtPayment() {
    if (!this.selectedDebtSale) return;

    const amountInput = document.getElementById('debt-installment-amount');
    const methodSelect = document.getElementById('debt-installment-method');
    const noteInput = document.getElementById('debt-installment-note');

    const amount = parseFloat(amountInput ? amountInput.value : 0) || 0;
    const method = methodSelect ? methodSelect.value : 'Cash';
    const note = noteInput ? noteInput.value.trim() : '';

    if (amount <= 0) {
      window.III_State.showToast('Please enter a valid installment payment amount', 'warning');
      return;
    }

    const currentBalance = Number(this.selectedDebtSale.debtDetails.remainingBalance) || 0;
    if (amount > currentBalance + 1) {
      window.III_State.showToast(`Amount exceeds balance due (${window.III_State.formatMoney(currentBalance)})`, 'warning');
      return;
    }

    const db = window.III_DB;
    const staffName = window.III_State.currentStaffName || 'Admin';
    const updatedSale = await db.recordDebtPayment(this.selectedDebtSale.id, amount, method, note, staffName);
    await db.logAudit('Debt Installment Payment Logged', {
      saleId: updatedSale.id,
      client: updatedSale.debtDetails?.clientName,
      amount,
      method,
      newBalance: updatedSale.debtDetails?.remainingBalance,
      fullyPaid: updatedSale.debtDetails?.fullyPaid
    });

    const isFullyPaid = updatedSale.debtDetails?.fullyPaid || updatedSale.debtDetails?.remainingBalance <= 0;
    if (isFullyPaid) {
      window.III_State.showToast(`✅ DEBT CLEARED! ${updatedSale.debtDetails?.clientName || 'Client'} has fully settled their account.`, 'success', 4000);
    } else {
      const newBalance = updatedSale.debtDetails?.remainingBalance || 0;
      window.III_State.showToast(`Payment of ${window.III_State.formatMoney(amount)} recorded. New balance: ${window.III_State.formatMoney(newBalance)}`, 'success', 3000);
    }

    window.III_State.emit('saleCompleted', updatedSale);
    window.III_State.emit('debtUpdated', updatedSale);

    document.getElementById('debt-detail-modal').classList.add('modal-hidden');
    this.selectedDebtSale = null;

    await this.render();
  }

  // =========================================================================
  // ADMIN BUSINESS INSIGHTS & STOCK VELOCITY FORECASTING
  // =========================================================================
  renderBusinessInsights() {
    const container = document.getElementById('admin-insights-container');
    if (!container) return;

    const state = window.III_State;

    // 1. Calculate sales count and revenue per stock item
    const itemPerformance = {};
    this.salesList.forEach(sale => {
      const id = sale.itemId || sale.itemName;
      if (!itemPerformance[id]) {
        itemPerformance[id] = {
          name: sale.itemName,
          brand: sale.brand || 'Boutique',
          unitsSold: 0,
          totalRevenue: 0,
          totalProfit: 0,
          lastSaleDate: sale.timestamp || 0
        };
      }
      itemPerformance[id].unitsSold += Number(sale.quantity) || 1;
      itemPerformance[id].totalRevenue += Number(sale.totalAmount) || 0;
      itemPerformance[id].totalProfit += Number(sale.totalProfit) || 0;
    });

    const perfArray = Object.values(itemPerformance);
    const topSellers = [...perfArray].sort((a, b) => b.unitsSold - a.unitsSold).slice(0, 4);

    // 2. Identify slow moving / zero sales items
    const soldItemNames = new Set(this.salesList.map(s => s.itemName));
    const slowMoving = this.stockList
      .filter(item => !soldItemNames.has(item.name) || (itemPerformance[item.name]?.unitsSold || 0) <= 1)
      .slice(0, 4);

    // 3. Stock Depletion Run-Out Forecast
    // Calculate daily run-rate based on past 30 days
    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
    const recentSales = this.salesList.filter(s => (s.timestamp || 0) >= thirtyDaysAgo);

    const itemDailyVelocity = {};
    recentSales.forEach(s => {
      const name = s.itemName;
      itemDailyVelocity[name] = (itemDailyVelocity[name] || 0) + (Number(s.quantity) || 1);
    });

    // Calculate forecasts for items in stock
    const velocityList = this.stockList
      .map(item => {
        const qty = Number(item.quantity) || 0;
        const totalRecent = itemDailyVelocity[item.name] || 0;
        const dailyRate = totalRecent / 30; // units per day
        const daysLeft = dailyRate > 0 ? Math.ceil(qty / dailyRate) : 999;
        return {
          ...item,
          dailyRate: dailyRate.toFixed(2),
          daysLeft,
          hasPace: dailyRate > 0
        };
      })
      .filter(i => i.quantity > 0)
      .sort((a, b) => a.daysLeft - b.daysLeft)
      .slice(0, 4);

    container.innerHTML = `
      <!-- Top Selling Garments -->
      <div class="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              🔥 Top Selling Haute Pieces
            </span>
            <span class="text-[10px] text-amber-400 font-bold">By Volume & Revenue</span>
          </div>
          <div class="space-y-2.5">
            ${topSellers.length === 0 ? '<div class="text-xs text-slate-500 py-3">No sales logged yet</div>' : topSellers.map((item, idx) => `
              <div class="flex items-center justify-between text-xs py-1 border-b border-slate-800/60">
                <div class="truncate max-w-[170px]">
                  <div class="font-bold text-slate-100 truncate">${idx + 1}. ${item.name}</div>
                  <div class="text-[10px] text-amber-400">${item.brand}</div>
                </div>
                <div class="text-right shrink-0">
                  <div class="font-black text-blue-400">${item.unitsSold} sold</div>
                  <div class="text-[10px] text-slate-400 privacy-sensitive">${state.formatMoney(item.totalRevenue)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Stock Velocity & Depletion Run-Out Forecast -->
      <div class="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              ⚡ Stock Depletion Forecast
            </span>
            <span class="text-[10px] text-rose-400 font-bold">Run-out Pace</span>
          </div>
          <div class="space-y-2.5">
            ${velocityList.length === 0 ? '<div class="text-xs text-slate-500 py-3">Inventory stocked adequately</div>' : velocityList.map(item => `
              <div class="flex items-center justify-between text-xs py-1 border-b border-slate-800/60">
                <div class="truncate max-w-[160px]">
                  <div class="font-bold text-slate-100 truncate">${item.name}</div>
                  <div class="text-[10px] text-slate-400">${item.quantity} units left &bull; ~${item.dailyRate}/day</div>
                </div>
                <div class="text-right shrink-0">
                  <span class="px-2 py-0.5 rounded-lg text-[10px] font-black ${
                    item.daysLeft <= 4 ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse' :
                    item.daysLeft <= 10 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                    'bg-slate-800 text-slate-300'
                  }">
                    ${item.hasPace ? `Over in ~${item.daysLeft}d` : 'Stable pace'}
                  </span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Slow Moving / Dead Stock Alert -->
      <div class="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              ⏳ Slow Moving & Dead Stock
            </span>
            <span class="text-[10px] text-slate-400 font-bold">Promote/Discount</span>
          </div>
          <div class="space-y-2.5">
            ${slowMoving.length === 0 ? '<div class="text-xs text-slate-500 py-3">No dead stock detected</div>' : slowMoving.map(item => `
              <div class="flex items-center justify-between text-xs py-1 border-b border-slate-800/60">
                <div class="truncate max-w-[170px]">
                  <div class="font-bold text-slate-100 truncate">${item.name}</div>
                  <div class="text-[10px] text-slate-400">${item.category} &bull; ${item.quantity} in stock</div>
                </div>
                <div class="text-right shrink-0">
                  <span class="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                    Low Velocity
                  </span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // FILTERED EXPORT REPORTS & AUDIT GENERATOR
  // =========================================================================
  getFilteredReportRecords() {
    const scope = this.reportScope;
    const tf = this.reportTimeframe;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).getTime();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const startOfYear = new Date(now.getFullYear(), 0, 1).getTime();

    const customStart = document.getElementById('report-custom-start')?.value;
    const customEnd = document.getElementById('report-custom-end')?.value;
    const customStartTime = customStart ? new Date(customStart).getTime() : 0;
    const customEndTime = customEnd ? new Date(customEnd).getTime() + 86400000 : Infinity;

    const filterByTime = (timestamp) => {
      const t = timestamp || 0;
      switch (tf) {
        case 'day': return t >= startOfToday;
        case 'week': return t >= startOfWeek;
        case 'month': return t >= startOfMonth;
        case 'year': return t >= startOfYear;
        case 'custom': return t >= customStartTime && t <= customEndTime;
        case 'all': default: return true;
      }
    };

    if (scope === 'sales') {
      return this.salesList.filter(s => filterByTime(s.timestamp));
    } else if (scope === 'stock') {
      return this.stockList;
    } else if (scope === 'debts') {
      return this.salesList.filter(s => s.isDebt && s.debtDetails && filterByTime(s.timestamp));
    } else if (scope === 'expenses') {
      return this.expensesList.filter(e => filterByTime(e.timestamp));
    } else {
      // Full Master Audit (Merged summary)
      return {
        sales: this.salesList.filter(s => filterByTime(s.timestamp)),
        stock: this.stockList,
        expenses: this.expensesList.filter(e => filterByTime(e.timestamp))
      };
    }
  }

  exportReportToCSV() {
    const scope = this.reportScope;
    const records = this.getFilteredReportRecords();
    const storeName = window.III_State.storeConfig?.storeName || 'III INVENTORY KIGALI';
    const dateStr = new Date().toISOString().split('T')[0];

    let csvContent = `data:text/csv;charset=utf-8,`;

    if (scope === 'sales') {
      csvContent += `"Store: ${storeName} - Sales Transactions Report (${this.reportTimeframe.toUpperCase()})"\n`;
      csvContent += `Receipt No,Date,Garment Name,Brand,Category,Quantity,Mode,Tender,Total Amount (RWF),Profit (RWF),Credit/Debt\n`;
      records.forEach(s => {
        csvContent += `"${s.receiptNo}","${new Date(s.timestamp).toLocaleDateString()}","${s.itemName}","${s.brand || 'Boutique'}","${s.category || 'Apparel'}","${s.quantity}","${s.mode}","${s.paymentMethod}","${s.totalAmount}","${s.totalProfit}","${s.isDebt ? 'YES (Debt)' : 'NO'}"\n`;
      });
    } else if (scope === 'stock') {
      csvContent += `"Store: ${storeName} - Inventory Stock Valuation Report"\n`;
      csvContent += `SKU ID,Garment Title,Brand,Category,Size Letter,Size Numeric,Color,Quantity,Cost Price (RWF),Retail Price (RWF),Wholesale Price (RWF),Total Asset Value (RWF)\n`;
      records.forEach(stk => {
        const val = Number(stk.quantity) * Number(stk.buyingPrice || 0);
        csvContent += `"${stk.id}","${stk.name}","${stk.brand || ''}","${stk.category}","${stk.sizeLetter || ''}","${stk.sizeNum || ''}","${stk.color || ''}","${stk.quantity}","${stk.buyingPrice || 0}","${stk.minRetailPrice || 0}","${stk.minWholesalePrice || 0}","${val}"\n`;
      });
    } else if (scope === 'debts') {
      csvContent += `"Store: ${storeName} - Client Debt & Receivables Ledger"\n`;
      csvContent += `Receipt No,Client Name,Phone,Sale Date,Due Date,Total Sale (RWF),Amount Paid (RWF),Remaining Balance (RWF),Status,Installments Count\n`;
      records.forEach(dSale => {
        const d = dSale.debtDetails;
        const count = (d.payments || []).length;
        csvContent += `"${dSale.receiptNo}","${d.clientName}","${d.phone}","${new Date(dSale.timestamp).toLocaleDateString()}","${d.dueDate || 'Flexible'}","${dSale.totalAmount}","${d.amountPaid}","${d.remainingBalance}","${d.remainingBalance <= 0 ? 'SETTLED' : 'PENDING'}","${count}"\n`;
      });
    } else if (scope === 'expenses') {
      csvContent += `"Store: ${storeName} - Operating Expenses & Needs/Wants Report"\n`;
      csvContent += `ID,Expense Title,Purpose,Classification,Date,Amount (RWF),Memo\n`;
      records.forEach(exp => {
        csvContent += `"${exp.id}","${exp.title}","${exp.purpose || 'Operations'}","${exp.category || 'Need'}","${exp.date || ''}","${exp.amount}","${exp.note || ''}"\n`;
      });
    } else {
      // Full Master Summary
      csvContent += `"Store: ${storeName} - Full Master Executive Audit Report"\n`;
      csvContent += `Section,Record Count,Total Volume (RWF)\n`;
      const sTotal = records.sales.reduce((acc, s) => acc + Number(s.totalAmount || 0), 0);
      const eTotal = records.expenses.reduce((acc, e) => acc + Number(e.amount || 0), 0);
      const stkVal = records.stock.reduce((acc, st) => acc + (Number(st.quantity || 0) * Number(st.buyingPrice || 0)), 0);
      csvContent += `"Sales Gross Revenue","${records.sales.length}","${sTotal}"\n`;
      csvContent += `"Operating Expenses","${records.expenses.length}","${eTotal}"\n`;
      csvContent += `"Current Stock Valuation","${records.stock.length}","${stkVal}"\n`;
      csvContent += `"Net Operating Position","--","${sTotal - eTotal}"\n`;
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${storeName.replace(/\s+/g, '_')}_${scope.toUpperCase()}_Report_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.III_State.showToast(`Exported ${scope.toUpperCase()} report as CSV file!`, 'success');
  }

  exportReportToPDF() {
    const scope = this.reportScope;
    const records = this.getFilteredReportRecords();
    const storeName = window.III_State.storeConfig?.storeName || 'III INVENTORY KIGALI';
    const state = window.III_State;
    const dateStr = new Date().toLocaleString();

    let title = 'Executive Business Audit Report';
    if (scope === 'sales') title = 'Sales Transactions & Revenue Report';
    if (scope === 'stock') title = 'Inventory & Asset Valuation Report';
    if (scope === 'debts') title = 'Client Debt & Receivables Ledger';
    if (scope === 'expenses') title = 'Operating Expenses & Cash Outflow Report';

    let tableHeaders = '';
    let tableRows = '';
    let summaryCardsHtml = '';

    if (scope === 'sales') {
      let totRev = 0, totProfit = 0, totUnits = 0;
      tableHeaders = `
        <th>Receipt #</th>
        <th>Date</th>
        <th>Garment Item</th>
        <th>Qty</th>
        <th>Payment</th>
        <th>Revenue</th>
        <th>Profit</th>
      `;
      tableRows = records.map(s => {
        totRev += Number(s.totalAmount || 0);
        totProfit += Number(s.totalProfit || 0);
        totUnits += Number(s.quantity || 1);
        return `
          <tr>
            <td style="font-family: monospace; font-weight: bold;">${s.receiptNo}</td>
            <td>${new Date(s.timestamp).toLocaleDateString()}</td>
            <td><strong>${s.itemName}</strong> <span style="color:#888;">(${s.brand || 'Boutique'})</span></td>
            <td style="text-align:center;">${s.quantity}</td>
            <td style="text-transform: uppercase;">${s.paymentMethod}</td>
            <td style="text-align:right; font-weight:bold;">${state.formatMoney(s.totalAmount)}</td>
            <td style="text-align:right; color:#059669; font-weight:bold;">+${state.formatMoney(s.totalProfit)}</td>
          </tr>
        `;
      }).join('');

      summaryCardsHtml = `
        <div style="display: flex; gap: 15px; margin-bottom: 20px;">
          <div style="flex:1; background:#f8fafc; border:1px solid #e2e8f0; padding:12px; border-radius:8px; text-align:center;">
            <div style="font-size:11px; color:#64748b; text-transform:uppercase;">Volume Sold</div>
            <div style="font-size:16px; font-weight:bold; color:#0f172a;">${totUnits} Units</div>
          </div>
          <div style="flex:1; background:#f8fafc; border:1px solid #e2e8f0; padding:12px; border-radius:8px; text-align:center;">
            <div style="font-size:11px; color:#64748b; text-transform:uppercase;">Gross Revenue</div>
            <div style="font-size:16px; font-weight:bold; color:#b45309;">${state.formatMoney(totRev)}</div>
          </div>
          <div style="flex:1; background:#f8fafc; border:1px solid #e2e8f0; padding:12px; border-radius:8px; text-align:center;">
            <div style="font-size:11px; color:#64748b; text-transform:uppercase;">Gross Profit</div>
            <div style="font-size:16px; font-weight:bold; color:#059669;">+${state.formatMoney(totProfit)}</div>
          </div>
        </div>
      `;
    } else if (scope === 'stock') {
      let totUnits = 0, totCost = 0, totRetail = 0;
      tableHeaders = `
        <th>SKU / ID</th>
        <th>Garment Item</th>
        <th>Category</th>
        <th>Specs</th>
        <th>Stock Qty</th>
        <th>Cost (RWF)</th>
        <th>Retail (RWF)</th>
        <th>Total Value (RWF)</th>
      `;
      tableRows = records.map(stk => {
        const val = Number(stk.quantity) * Number(stk.buyingPrice || 0);
        totUnits += Number(stk.quantity || 0);
        totCost += val;
        totRetail += (Number(stk.quantity || 0) * Number(stk.minRetailPrice || 0));
        return `
          <tr>
            <td style="font-family: monospace; font-size:11px;">${stk.id}</td>
            <td><strong>${stk.name}</strong> <span style="color:#888;">(${stk.brand || 'Boutique'})</span></td>
            <td>${stk.category}</td>
            <td>${stk.sizeLetter || ''} ${stk.sizeNum ? '(' + stk.sizeNum + ')' : ''} &bull; ${stk.color || 'Standard'}</td>
            <td style="text-align:center; font-weight:bold;">${stk.quantity}</td>
            <td style="text-align:right;">${state.formatMoney(stk.buyingPrice)}</td>
            <td style="text-align:right;">${state.formatMoney(stk.minRetailPrice)}</td>
            <td style="text-align:right; font-weight:bold;">${state.formatMoney(val)}</td>
          </tr>
        `;
      }).join('');

      summaryCardsHtml = `
        <div style="display: flex; gap: 15px; margin-bottom: 20px;">
          <div style="flex:1; background:#f8fafc; border:1px solid #e2e8f0; padding:12px; border-radius:8px; text-align:center;">
            <div style="font-size:11px; color:#64748b; text-transform:uppercase;">Stock Units</div>
            <div style="font-size:16px; font-weight:bold; color:#0f172a;">${totUnits} PCS</div>
          </div>
          <div style="flex:1; background:#f8fafc; border:1px solid #e2e8f0; padding:12px; border-radius:8px; text-align:center;">
            <div style="font-size:11px; color:#64748b; text-transform:uppercase;">Procurement Valuation</div>
            <div style="font-size:16px; font-weight:bold; color:#0284c7;">${state.formatMoney(totCost)}</div>
          </div>
          <div style="flex:1; background:#f8fafc; border:1px solid #e2e8f0; padding:12px; border-radius:8px; text-align:center;">
            <div style="font-size:11px; color:#64748b; text-transform:uppercase;">Projected Retail Realization</div>
            <div style="font-size:16px; font-weight:bold; color:#059669;">${state.formatMoney(totRetail)}</div>
          </div>
        </div>
      `;
    } else if (scope === 'debts') {
      let totReceivables = 0, totCollected = 0;
      tableHeaders = `
        <th>Receipt #</th>
        <th>Client Name</th>
        <th>Contact</th>
        <th>Due Date</th>
        <th>Total Amount</th>
        <th>Paid (Installments)</th>
        <th>Balance Due</th>
      `;
      tableRows = records.map(s => {
        const d = s.debtDetails;
        totReceivables += Number(d.remainingBalance || 0);
        totCollected += Number(d.amountPaid || 0);
        return `
          <tr>
            <td style="font-family: monospace; font-weight:bold;">${s.receiptNo}</td>
            <td><strong>${d.clientName}</strong></td>
            <td>${d.phone || '--'}</td>
            <td>${d.dueDate || 'Flexible'}</td>
            <td style="text-align:right;">${state.formatMoney(s.totalAmount)}</td>
            <td style="text-align:right; color:#059669; font-weight:bold;">${state.formatMoney(d.amountPaid)}</td>
            <td style="text-align:right; color:#dc2626; font-weight:bold;">${state.formatMoney(d.remainingBalance)}</td>
          </tr>
        `;
      }).join('');

      summaryCardsHtml = `
        <div style="display: flex; gap: 15px; margin-bottom: 20px;">
          <div style="flex:1; background:#f8fafc; border:1px solid #e2e8f0; padding:12px; border-radius:8px; text-align:center;">
            <div style="font-size:11px; color:#64748b; text-transform:uppercase;">Total Collected</div>
            <div style="font-size:16px; font-weight:bold; color:#059669;">${state.formatMoney(totCollected)}</div>
          </div>
          <div style="flex:1; background:#f8fafc; border:1px solid #e2e8f0; padding:12px; border-radius:8px; text-align:center;">
            <div style="font-size:11px; color:#64748b; text-transform:uppercase;">Outstanding Receivables</div>
            <div style="font-size:16px; font-weight:bold; color:#dc2626;">${state.formatMoney(totReceivables)}</div>
          </div>
        </div>
      `;
    } else if (scope === 'expenses') {
      let totExp = 0;
      tableHeaders = `
        <th>Date</th>
        <th>Expense Title</th>
        <th>Purpose / Category</th>
        <th>Memo</th>
        <th>Amount (RWF)</th>
      `;
      tableRows = records.map(exp => {
        totExp += Number(exp.amount || 0);
        return `
          <tr>
            <td>${exp.date || new Date().toISOString().split('T')[0]}</td>
            <td><strong>${exp.title}</strong></td>
            <td>${exp.purpose || 'Operations'}</td>
            <td style="color:#64748b; font-size:11px;">${exp.note || '--'}</td>
            <td style="text-align:right; font-weight:bold; color:#dc2626;">${state.formatMoney(exp.amount)}</td>
          </tr>
        `;
      }).join('');

      summaryCardsHtml = `
        <div style="display: flex; gap: 15px; margin-bottom: 20px;">
          <div style="flex:1; background:#f8fafc; border:1px solid #e2e8f0; padding:12px; border-radius:8px; text-align:center;">
            <div style="font-size:11px; color:#64748b; text-transform:uppercase;">Expense Records</div>
            <div style="font-size:16px; font-weight:bold; color:#0f172a;">${records.length} Entries</div>
          </div>
          <div style="flex:1; background:#f8fafc; border:1px solid #e2e8f0; padding:12px; border-radius:8px; text-align:center;">
            <div style="font-size:11px; color:#64748b; text-transform:uppercase;">Total Operating Outflow</div>
            <div style="font-size:16px; font-weight:bold; color:#dc2626;">${state.formatMoney(totExp)}</div>
          </div>
        </div>
      `;
    } else {
      // Audit master
      const sTotal = records.sales.reduce((acc, s) => acc + Number(s.totalAmount || 0), 0);
      const eTotal = records.expenses.reduce((acc, e) => acc + Number(e.amount || 0), 0);
      const stkVal = records.stock.reduce((acc, st) => acc + (Number(st.quantity || 0) * Number(st.buyingPrice || 0)), 0);

      tableHeaders = `
        <th>Business Metric / Ledger Section</th>
        <th>Record Count</th>
        <th>Volume in RWF</th>
      `;
      tableRows = `
        <tr><td><strong>Sales Gross Revenue</strong></td><td style="text-align:center;">${records.sales.length} transactions</td><td style="text-align:right; font-weight:bold; color:#059669;">${state.formatMoney(sTotal)}</td></tr>
        <tr><td><strong>Operating Expenses &amp; Outflow</strong></td><td style="text-align:center;">${records.expenses.length} entries</td><td style="text-align:right; font-weight:bold; color:#dc2626;">${state.formatMoney(eTotal)}</td></tr>
        <tr><td><strong>Current Inventory Asset Valuation</strong></td><td style="text-align:center;">${records.stock.length} SKU models</td><td style="text-align:right; font-weight:bold; color:#0284c7;">${state.formatMoney(stkVal)}</td></tr>
        <tr style="background:#f1f5f9; font-weight:bold;"><td><strong>Net Cash Position (Sales - Expenses)</strong></td><td style="text-align:center;">--</td><td style="text-align:right; font-size:14px; color:${(sTotal - eTotal) >= 0 ? '#059669' : '#dc2626'};">${state.formatMoney(sTotal - eTotal)}</td></tr>
      `;
    }

    const printWin = window.open('', '_blank', 'width=900,height=750');
    if (!printWin) {
      window.III_State.showToast('Popup blocker prevented opening PDF export. Please allow popups.', 'error');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${storeName} - ${title}</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            color: #1e293b;
            background: #fff;
            padding: 24px;
            margin: 0;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 2px solid #0f172a;
            padding-bottom: 16px;
            margin-bottom: 20px;
          }
          .brand {
            font-size: 22px;
            font-weight: 900;
            letter-spacing: 2px;
            color: #0f172a;
            text-transform: uppercase;
          }
          .sub {
            font-size: 11px;
            color: #64748b;
            margin-top: 4px;
          }
          .title-block {
            text-align: right;
          }
          .report-title {
            font-size: 16px;
            font-weight: bold;
            color: #b45309;
            text-transform: uppercase;
          }
          .report-meta {
            font-size: 11px;
            color: #64748b;
            margin-top: 4px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 12px;
            margin-top: 10px;
          }
          th {
            background: #f1f5f9;
            color: #475569;
            text-align: left;
            padding: 10px 8px;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            border-bottom: 1px solid #cbd5e1;
          }
          td {
            padding: 8px;
            border-bottom: 1px solid #e2e8f0;
          }
          .footer {
            margin-top: 30px;
            border-top: 1px solid #e2e8f0;
            padding-top: 12px;
            display: flex;
            justify-content: space-between;
            font-size: 10px;
            color: #94a3b8;
          }
          @media print {
            body { padding: 0; }
            @page { margin: 1.5cm; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">${storeName}</div>
            <div class="sub">Executive Apparel ERP &bull; Verified Audit Report</div>
          </div>
          <div class="title-block">
            <div class="report-title">${title}</div>
            <div class="report-meta">Timeframe: ${this.reportTimeframe.toUpperCase()} &bull; Generated: ${dateStr}</div>
          </div>
        </div>

        ${summaryCardsHtml}

        <table>
          <thead>
            <tr>${tableHeaders}</tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>

        <div class="footer">
          <div>Report Scope: ${this.reportScope.toUpperCase()} &bull; Official III Inventory System Record</div>
          <div>Page 1 of 1</div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 350);
          };
        </script>
      </body>
      </html>
    `;

    printWin.document.open();
    printWin.document.write(htmlContent);
    printWin.document.close();

    window.III_State.showToast(`Prepared PDF export for ${scope.toUpperCase()}!`, 'success');
  }

  openPrintableReportModal() {
    const scope = this.reportScope;
    const records = this.getFilteredReportRecords();
    const storeName = window.III_State.storeConfig?.storeName || 'III INVENTORY KIGALI';
    const state = window.III_State;
    const modal = document.getElementById('printable-report-modal');
    const container = document.getElementById('printable-report-content');

    if (!container || !modal) return;

    let rowsHtml = '';
    let summaryHtml = '';

    if (scope === 'sales') {
      let totRev = 0;
      let totProfit = 0;
      let totUnits = 0;

      rowsHtml = records.map(s => {
        totRev += Number(s.totalAmount || 0);
        totProfit += Number(s.totalProfit || 0);
        totUnits += Number(s.quantity || 1);

        return `
          <tr class="border-b border-slate-800 text-xs">
            <td class="py-2 px-2 font-mono font-bold text-slate-300">${s.receiptNo}</td>
            <td class="py-2 px-2 text-slate-400">${new Date(s.timestamp).toLocaleDateString()}</td>
            <td class="py-2 px-2 font-bold text-slate-100">${s.itemName} <span class="text-amber-400 text-[10px]">(${s.brand || 'Boutique'})</span></td>
            <td class="py-2 px-2 text-center text-slate-300">${s.quantity}</td>
            <td class="py-2 px-2 uppercase text-[10px] text-slate-400">${s.paymentMethod}</td>
            <td class="py-2 px-2 font-bold text-slate-100">${state.formatMoney(s.totalAmount)}</td>
            <td class="py-2 px-2 font-bold text-emerald-400">+${state.formatMoney(s.totalProfit)}</td>
          </tr>
        `;
      }).join('');

      summaryHtml = `
        <div class="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-900 border border-slate-800 mb-4 text-center">
          <div>
            <div class="text-[10px] text-slate-400 uppercase">Total Sales Volume</div>
            <div class="text-base font-black text-slate-100">${totUnits} PCS</div>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 uppercase">Gross Revenue</div>
            <div class="text-base font-black text-amber-400">${state.formatMoney(totRev)}</div>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 uppercase">Gross Profit</div>
            <div class="text-base font-black text-emerald-400">+${state.formatMoney(totProfit)}</div>
          </div>
        </div>
      `;
    } else if (scope === 'debts') {
      let totReceivables = 0;
      let totCollected = 0;

      rowsHtml = records.map(s => {
        const d = s.debtDetails;
        totReceivables += Number(d.remainingBalance || 0);
        totCollected += Number(d.amountPaid || 0);

        return `
          <tr class="border-b border-slate-800 text-xs">
            <td class="py-2 px-2 font-mono font-bold text-slate-300">${s.receiptNo}</td>
            <td class="py-2 px-2 font-bold text-slate-100">${d.clientName}</td>
            <td class="py-2 px-2 text-slate-400">📞 ${d.phone}</td>
            <td class="py-2 px-2 text-slate-400">${d.dueDate || 'Flexible'}</td>
            <td class="py-2 px-2 font-bold text-slate-100">${state.formatMoney(s.totalAmount)}</td>
            <td class="py-2 px-2 font-bold text-emerald-400">${state.formatMoney(d.amountPaid)}</td>
            <td class="py-2 px-2 font-black text-rose-400">${state.formatMoney(d.remainingBalance)}</td>
          </tr>
        `;
      }).join('');

      summaryHtml = `
        <div class="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-900 border border-slate-800 mb-4 text-center">
          <div>
            <div class="text-[10px] text-slate-400 uppercase">Total Collected Installments</div>
            <div class="text-base font-black text-emerald-400">${state.formatMoney(totCollected)}</div>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 uppercase">Outstanding Receivables</div>
            <div class="text-base font-black text-rose-400">${state.formatMoney(totReceivables)}</div>
          </div>
        </div>
      `;
    } else if (scope === 'stock') {
      let totUnits = 0;
      let totCost = 0;
      let totRetail = 0;

      rowsHtml = records.map(item => {
        const qty = Number(item.quantity) || 0;
        const cost = Number(item.buyingPrice) || 0;
        const retail = Number(item.minRetailPrice) || cost * 1.6;
        totUnits += qty;
        totCost += qty * cost;
        totRetail += qty * retail;

        return `
          <tr class="border-b border-slate-800 text-xs">
            <td class="py-2 px-2 font-bold text-slate-100">${item.name}</td>
            <td class="py-2 px-2 text-amber-400">${item.brand || 'Boutique'}</td>
            <td class="py-2 px-2 text-slate-300">${item.category}</td>
            <td class="py-2 px-2 text-center font-bold text-blue-400">${item.quantity}</td>
            <td class="py-2 px-2 text-slate-400">${state.formatMoney(cost)}</td>
            <td class="py-2 px-2 font-bold text-amber-400">${state.formatMoney(retail)}</td>
            <td class="py-2 px-2 font-black text-emerald-400">${state.formatMoney(qty * retail)}</td>
          </tr>
        `;
      }).join('');

      summaryHtml = `
        <div class="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-900 border border-slate-800 mb-4 text-center">
          <div>
            <div class="text-[10px] text-slate-400 uppercase">Total Items in Stock</div>
            <div class="text-base font-black text-blue-400">${totUnits} PCS</div>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 uppercase">Cost Valuation</div>
            <div class="text-base font-black text-slate-100">${state.formatMoney(totCost)}</div>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 uppercase">Projected Retail Value</div>
            <div class="text-base font-black text-amber-400">${state.formatMoney(totRetail)}</div>
          </div>
        </div>
      `;
    } else if (scope === 'expenses') {
      let totExp = 0;
      let needExp = 0;
      let wantExp = 0;

      rowsHtml = records.map(e => {
        const amt = Number(e.amount) || 0;
        totExp += amt;
        if (e.category === 'Need') needExp += amt;
        else wantExp += amt;

        return `
          <tr class="border-b border-slate-800 text-xs">
            <td class="py-2 px-2 font-bold text-slate-100">${e.title}</td>
            <td class="py-2 px-2 text-slate-300">${e.purpose || 'Operations'}</td>
            <td class="py-2 px-2">
              <span class="px-2 py-0.5 rounded text-[10px] font-bold ${e.category === 'Need' ? 'bg-blue-500/20 text-blue-300' : 'bg-purple-500/20 text-purple-300'}">
                ${e.category || 'Need'}
              </span>
            </td>
            <td class="py-2 px-2 text-slate-400">${e.date || ''}</td>
            <td class="py-2 px-2 font-black text-rose-400">${state.formatMoney(amt)}</td>
          </tr>
        `;
      }).join('');

      summaryHtml = `
        <div class="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-900 border border-slate-800 mb-4 text-center">
          <div>
            <div class="text-[10px] text-slate-400 uppercase">Total Expenses</div>
            <div class="text-base font-black text-rose-400">${state.formatMoney(totExp)}</div>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 uppercase">Essential Needs</div>
            <div class="text-base font-black text-blue-400">${state.formatMoney(needExp)}</div>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 uppercase">Discretionary Wants</div>
            <div class="text-base font-black text-purple-400">${state.formatMoney(wantExp)}</div>
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="p-6 bg-slate-950 text-slate-100 rounded-3xl border border-slate-800 space-y-4">
        <!-- Header -->
        <div class="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <div class="text-[10px] uppercase font-black tracking-widest text-amber-400">Executive Audit Statement</div>
            <h2 class="font-serif font-black text-xl text-slate-100">${storeName}</h2>
            <div class="text-xs text-slate-400">Report Scope: <span class="uppercase font-bold text-blue-400">${scope}</span> &bull; Period: <span class="capitalize text-slate-200">${this.reportTimeframe}</span></div>
          </div>
          <div class="text-right text-xs text-slate-400">
            <div>Date: <span class="font-bold text-slate-200">${new Date().toLocaleDateString()}</span></div>
            <div>Strict Currency: <span class="font-bold text-amber-400">RWF</span></div>
          </div>
        </div>

        ${summaryHtml}

        <!-- Table -->
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-slate-700 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th class="py-2 px-2">Item / Title</th>
                <th class="py-2 px-2">Classification</th>
                <th class="py-2 px-2">Details</th>
                <th class="py-2 px-2 text-center">Qty / Status</th>
                <th class="py-2 px-2">Primary (RWF)</th>
                <th class="py-2 px-2">Total (RWF)</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>

        <!-- Sign-off Footer -->
        <div class="pt-6 mt-6 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <div>Generated by III Inventory &bull; Certified Local Offline Sync</div>
          <div class="font-mono">Authorized: Master Admin Signature ___________________</div>
        </div>
      </div>
    `;

    modal.classList.remove('modal-hidden');
    window.III_App?.pushModalHistory('printable-report-modal');
  }
}

window.III_Admin = new IIIAdmin();
