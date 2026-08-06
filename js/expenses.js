/**
 * III Inventory - Expenses & Financial Health Module (Intelligent Purpose-Driven Categorization strictly in RWF)
 */
class IIIExpenses {
  constructor() {
    this.expensesList = [];
    this.salesList = [];
    this.selectedPurpose = 'Operations & Utilities';
    this.derivedCategory = 'Need';
  }

  async init() {
    this.bindEvents();
    await this.render();
  }

  // Automatic Intelligent Classification Mapping
  determineCategory(purpose, title = '', customPurpose = '') {
    const purposeLower = (purpose || '').toLowerCase();
    const textToAnalyze = `${purposeLower} ${(title || '').toLowerCase()} ${(customPurpose || '').toLowerCase()}`;

    // Definite Want / Discretionary patterns
    if (
      purposeLower.includes('marketing') ||
      purposeLower.includes('decor') ||
      purposeLower.includes('hospitality') ||
      purposeLower.includes('travel') ||
      textToAnalyze.includes('champagne') ||
      textToAnalyze.includes('influencer') ||
      textToAnalyze.includes('cocktail') ||
      textToAnalyze.includes('luxury styling') ||
      textToAnalyze.includes('photoshoot') ||
      textToAnalyze.includes('vip')
    ) {
      return 'Want';
    }

    // Default to Essential Need (Operations, Rent, Payroll, Freight, Fabric, Maintenance, Taxes)
    return 'Need';
  }

  updateAutoClassification() {
    const purposeSelect = document.getElementById('expense-purpose');
    const customPurposeInput = document.getElementById('expense-custom-purpose');
    const titleInput = document.getElementById('expense-title');
    const badge = document.getElementById('expense-auto-class-badge');
    const customContainer = document.getElementById('custom-purpose-container');

    const purposeVal = purposeSelect ? purposeSelect.value : 'Operations & Utilities';
    const isCustom = purposeVal === 'Other Custom Purpose';

    if (customContainer) {
      if (isCustom) {
        customContainer.classList.remove('hidden');
      } else {
        customContainer.classList.add('hidden');
      }
    }

    const titleVal = titleInput ? titleInput.value : '';
    const customVal = (isCustom && customPurposeInput) ? customPurposeInput.value : '';

    this.selectedPurpose = isCustom ? (customVal || 'Custom Expense') : purposeVal;
    this.derivedCategory = this.determineCategory(purposeVal, titleVal, customVal);

    if (badge) {
      if (this.derivedCategory === 'Need') {
        badge.innerHTML = '<span>🛡️ Auto: Essential Need</span>';
        badge.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/40 flex items-center gap-1 transition-all duration-300';
      } else {
        badge.innerHTML = '<span>✨ Auto: Discretionary Want</span>';
        badge.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/40 flex items-center gap-1 transition-all duration-300';
      }
    }
  }

  bindEvents() {
    // 1. Purpose Dropdown Listener
    const purposeSelect = document.getElementById('expense-purpose');
    if (purposeSelect) {
      purposeSelect.addEventListener('change', () => this.updateAutoClassification());
    }

    // 2. Custom Purpose & Title Input Listeners
    const customPurposeInput = document.getElementById('expense-custom-purpose');
    if (customPurposeInput) {
      customPurposeInput.addEventListener('input', () => this.updateAutoClassification());
    }

    const titleInput = document.getElementById('expense-title');
    if (titleInput) {
      titleInput.addEventListener('input', () => this.updateAutoClassification());
    }

    // 3. Quick Purpose Chips for 1-Tap Autofill
    document.querySelectorAll('.quick-purpose-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const purpose = chip.dataset.purpose;
        const title = chip.dataset.title;

        if (purposeSelect && purpose) {
          purposeSelect.value = purpose;
        }

        if (titleInput && title) {
          titleInput.value = title;
        }

        this.updateAutoClassification();
      });
    });

    // 4. Submit Expense Form
    const form = document.getElementById('form-add-expense');
    if (form) {
      form.addEventListener('submit', (e) => this.handleSaveExpense(e));
    }

    // Initialize Badge state
    this.updateAutoClassification();

    // State events
    window.III_State.on('refreshAll', () => this.render());
    window.III_State.on('saleCompleted', () => this.render());
  }

  async render() {
    const db = window.III_DB;
    const state = window.III_State;

    this.expensesList = await db.getExpenses();
    this.salesList = await db.getSales();

    // 1. Calculate Aggregates in RWF
    let totalExpenses = 0;
    let totalNeeds = 0;
    let totalWants = 0;

    this.expensesList.forEach(e => {
      const amt = Number(e.amount) || 0;
      totalExpenses += amt;
      const cat = e.category || this.determineCategory(e.purpose || '', e.title || '');
      if (cat === 'Need') totalNeeds += amt;
      else totalWants += amt;
    });

    // Sales Revenue & Gross Profit
    let totalRevenue = 0;
    let totalGrossProfit = 0;

    this.salesList.forEach(s => {
      totalRevenue += Number(s.totalAmount) || 0;
      totalGrossProfit += Number(s.totalProfit) || 0;
    });

    const netProfit = totalGrossProfit - totalExpenses;
    const grossMarginPct = totalRevenue > 0 ? (totalGrossProfit / totalRevenue) : 0.45; // default 45% margin
    const breakevenRevenue = grossMarginPct > 0 ? (totalExpenses / grossMarginPct) : 0;

    // 2. Update KPI Metrics in UI
    const elTotalExp = document.getElementById('expenses-kpi-total');
    const elNeeds = document.getElementById('expenses-kpi-needs');
    const elWants = document.getElementById('expenses-kpi-wants');
    const elNet = document.getElementById('expenses-kpi-net-profit');
    const elBreakeven = document.getElementById('expenses-kpi-breakeven');

    if (elTotalExp) elTotalExp.textContent = state.formatMoney(totalExpenses);
    if (elNeeds) elNeeds.textContent = state.formatMoney(totalNeeds);
    if (elWants) elWants.textContent = state.formatMoney(totalWants);
    if (elNet) {
      elNet.textContent = state.formatMoney(netProfit);
      elNet.className = `text-2xl font-black ${netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'} privacy-sensitive`;
    }
    if (elBreakeven) elBreakeven.textContent = state.formatMoney(breakevenRevenue);

    // Progress Bar for Needs vs Wants
    const needsPct = totalExpenses > 0 ? Math.round((totalNeeds / totalExpenses) * 100) : 50;
    const wantsPct = totalExpenses > 0 ? 100 - needsPct : 50;

    const barNeeds = document.getElementById('expense-ratio-needs-bar');
    const barWants = document.getElementById('expense-ratio-wants-bar');
    const labelNeeds = document.getElementById('expense-ratio-needs-label');
    const labelWants = document.getElementById('expense-ratio-wants-label');

    if (barNeeds) barNeeds.style.width = `${needsPct}%`;
    if (barWants) barWants.style.width = `${wantsPct}%`;
    if (labelNeeds) labelNeeds.textContent = `Needs: ${needsPct}% (${state.formatMoney(totalNeeds)})`;
    if (labelWants) labelWants.textContent = `Wants: ${wantsPct}% (${state.formatMoney(totalWants)})`;

    // 3. Render Expense Table
    this.renderExpenseList();
  }

  renderExpenseList() {
    const container = document.getElementById('expense-table-body');
    if (!container) return;

    if (this.expensesList.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="5" class="py-12 text-center text-slate-500 text-sm">
            No operating expenses logged yet.
          </td>
        </tr>
      `;
      return;
    }

    const state = window.III_State;
    const sorted = [...this.expensesList].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

    container.innerHTML = sorted.map(exp => {
      const category = exp.category || this.determineCategory(exp.purpose || '', exp.title || '');
      const isNeed = category === 'Need';
      const purposeDisplay = exp.purpose || (isNeed ? 'Operations' : 'Discretionary');

      return `
        <tr class="border-b border-slate-800/80 hover:bg-slate-800/20 transition">
          <td class="py-3 px-3">
            <div class="font-bold text-slate-100 text-sm">${exp.title}</div>
            <div class="text-[11px] text-amber-400 font-medium mt-0.5">${purposeDisplay}</div>
            ${exp.note ? `<div class="text-[10px] text-slate-400 mt-0.5 truncate max-w-xs">${exp.note}</div>` : ''}
          </td>
          <td class="py-3 px-3">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
              isNeed ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
            }">
              ${isNeed ? '🛡️ Need' : '✨ Want'}
            </span>
          </td>
          <td class="py-3 px-3 text-xs text-slate-400 hidden sm:table-cell">
            ${exp.date || new Date(exp.timestamp).toLocaleDateString()}
          </td>
          <td class="py-3 px-3 text-sm font-black text-rose-400 privacy-sensitive">
            -${state.formatMoney(exp.amount)}
          </td>
          <td class="py-3 px-3 text-right">
            <button onclick="window.III_Expenses.deleteExpense('${exp.id}')" class="p-1.5 rounded-lg bg-rose-600/20 text-rose-300 hover:bg-rose-600 hover:text-white transition" title="Delete Expense">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  async handleSaveExpense(e) {
    e.preventDefault();

    const purposeSelect = document.getElementById('expense-purpose');
    const customPurposeInput = document.getElementById('expense-custom-purpose');
    const titleInput = document.getElementById('expense-title');
    const amountInput = document.getElementById('expense-amount');
    const dateInput = document.getElementById('expense-date');
    const noteInput = document.getElementById('expense-note');

    const rawPurpose = purposeSelect ? purposeSelect.value : 'Operations & Utilities';
    const isCustom = rawPurpose === 'Other Custom Purpose';
    const purpose = isCustom ? ((customPurposeInput && customPurposeInput.value.trim()) || 'Custom Purpose') : rawPurpose;

    const title = titleInput ? titleInput.value.trim() : '';
    const amount = parseFloat(amountInput.value) || 0;
    const date = (dateInput && dateInput.value) ? dateInput.value : new Date().toISOString().split('T')[0];
    const note = noteInput ? noteInput.value.trim() : '';

    if (!title || amount <= 0) {
      window.III_State.showToast('Please enter a valid expense title and amount in RWF', 'warning');
      return;
    }

    const autoCategory = this.determineCategory(rawPurpose, title, isCustom ? purpose : '');

    const newExp = {
      id: `exp_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      title,
      purpose,
      category: autoCategory, // Automatically inferred and saved
      amount,
      date,
      note,
      createdById: window.III_Auth?.currentUser?.id || 'admin_master',
      createdByName: window.III_Auth?.currentUser?.name || (window.III_Auth?.isAdmin ? 'Admin (Owner)' : 'Floor Staff'),
      timestamp: Date.now()
    };

    const db = window.III_DB;
    await db.saveExpense(newExp);
    await db.logAudit('Expense Recorded', { title: newExp.title, purpose: newExp.purpose, category: newExp.category, amount: newExp.amount, createdBy: newExp.createdByName });

    window.III_State.showToast(`Logged "${title}" (${purpose} - ${autoCategory}) in RWF!`, 'success');
    window.III_State.emit('refreshAll');

    // Reset Form
    document.getElementById('form-add-expense').reset();
    this.updateAutoClassification();
  }

  async deleteExpense(id) {
    const verified = await window.III_Auth.promptPinModal({
      title: 'Authorize Expense Deletion',
      subtitle: 'Enter Master Admin PIN to remove this expense record',
      requireAdmin: true
    });

    if (verified) {
      await window.III_DB.deleteExpense(id);
      window.III_State.showToast('Expense removed', 'info');
      window.III_State.emit('refreshAll');
    }
  }
}

window.III_Expenses = new IIIExpenses();
