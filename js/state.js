/**
 * III Inventory - Reactive State, Event Emitter, Strict RWF Formatter & Toast Notifications
 */
class IIIState {
  constructor() {
    this.listeners = {};
    this.currentTab = 'dashboard';
    this.salesMode = 'retail'; // 'retail' | 'wholesale'
    this.timeframe = 'day';    // 'day' | 'week' | 'month' | 'year' | 'all'
    this.isPrivacyLocked = true; // blurred by default
    this.userRole = 'admin';   // 'admin' | 'staff'
    this.currentStaffName = 'Master Executive Admin';
    this.activeStaffMember = null;
    this.currency = 'RWF';     // Strictly Rwandan Francs
    this.storeConfig = null;
    this.theme = localStorage.getItem('iii_theme') || 'dark';
    this.navHistory = ['dashboard'];
    this.isOnline = navigator.onLine;
    this.activeBatchFilter = 'all';

    this.initNetworkListeners();
  }

  initNetworkListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.updateNetworkStatusUI();
      this.showToast('⚡ Internet Connected. Local IndexedDB synced.', 'success', 2500);
      this.emit('networkStatusChanged', true);
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.updateNetworkStatusUI();
      this.showToast('📡 Offline Mode Active. All operations saving to local IndexedDB.', 'info', 3000);
      this.emit('networkStatusChanged', false);
    });
  }

  updateNetworkStatusUI() {
    const pill = document.getElementById('header-network-pill');
    if (!pill) return;

    if (this.isOnline) {
      pill.innerHTML = `
        <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        <span class="text-[10px] font-bold text-emerald-300 uppercase tracking-wider">Sync Ready</span>
      `;
      pill.className = 'px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center gap-1.5 cursor-pointer';
      pill.title = 'Online & Certified Offline Master Storage';
    } else {
      pill.innerHTML = `
        <span class="w-2 h-2 rounded-full bg-amber-400"></span>
        <span class="text-[10px] font-bold text-amber-300 uppercase tracking-wider">Offline DB</span>
      `;
      pill.className = 'px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center gap-1.5 cursor-pointer';
      pill.title = 'Offline Mode Active - Data Stored Securely Locally';
    }
  }

  on(event, callback) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
    return () => {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    };
  }

  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => {
        try {
          cb(data);
        } catch (e) {
          console.error(`Error in event listener for ${event}:`, e);
        }
      });
    }
  }

  setCurrency() {
    // Strictly enforce RWF
    this.currency = 'RWF';
    this.emit('currencyChanged', this.currency);
  }

  formatMoney(amount) {
    const num = Math.round(Number(amount) || 0);
    const formatted = num.toLocaleString('en-US');
    return `${formatted} RWF`;
  }

  toggleTheme() {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('iii_theme', this.theme);
    this.applyTheme();
    this.emit('themeChanged', this.theme);
    return this.theme;
  }

  initTheme() {
    this.applyTheme();
  }

  applyTheme() {
    document.documentElement.setAttribute('data-theme', this.theme);
    if (document.body) {
      document.body.setAttribute('data-theme', this.theme);
    }

    if (this.theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      if (document.body) {
        document.body.classList.add('dark');
        document.body.classList.remove('light');
      }
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
      if (document.body) {
        document.body.classList.add('light');
        document.body.classList.remove('dark');
      }
    }
  }

  showToast(message, type = 'success', duration = 3000) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'fixed top-5 right-5 left-5 md:left-auto md:w-96 z-50 flex flex-col gap-2 pointer-events-none';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `glass-panel p-4 rounded-2xl shadow-2xl flex items-center gap-3 text-sm pointer-events-auto transform translate-y-[-20px] opacity-0 transition-all duration-300 ${
      type === 'error' ? 'border-rose-500/50 bg-rose-950/85 text-rose-200' :
      type === 'warning' ? 'border-amber-500/50 bg-amber-950/85 text-amber-200' :
      type === 'info' ? 'border-blue-500/50 bg-blue-950/85 text-blue-200' :
      'border-amber-500/40 bg-slate-900/90 text-slate-100'
    }`;

    const iconSvg = type === 'error' 
      ? `<svg class="w-5 h-5 text-rose-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke-width="2"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01"/></svg>`
      : type === 'warning'
      ? `<svg class="w-5 h-5 text-amber-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>`
      : `<svg class="w-5 h-5 text-amber-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;

    toast.innerHTML = `
      ${iconSvg}
      <div class="flex-1 font-medium">${message}</div>
    `;

    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-[-20px]', 'opacity-0');
      toast.classList.add('translate-y-0', 'opacity-100');
    });

    setTimeout(() => {
      toast.classList.remove('translate-y-0', 'opacity-100');
      toast.classList.add('translate-y-[-20px]', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }
}

window.III_State = new IIIState();
