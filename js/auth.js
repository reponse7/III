/**
 * III Inventory - Authentication & Role Security Module (3-Field Staff Login & Strict PIN Verification)
 */
class IIIAuth {
  constructor() {
    this.currentPinInput = '';
    this.modalPinInput = '';
    this.pendingResolve = null;
    this.requireAdminOnly = false;
    this.selectedStaffOption = 'auto'; // 'auto' | 'admin' | staffId
  }

  async init() {
    this.bindKeypads();
    this.bindLoginFields();
    this.bindRegistrationEvents();
    await this.checkExistingConfig();
  }

  bindLoginFields() {
    const staffSelect = document.getElementById('login-staff-select');
    const customStaffContainer = document.getElementById('login-custom-staff-container');

    if (staffSelect) {
      staffSelect.addEventListener('change', () => {
        this.selectedStaffOption = staffSelect.value;
        if (this.selectedStaffOption === 'custom') {
          if (customStaffContainer) customStaffContainer.classList.remove('hidden');
        } else {
          if (customStaffContainer) customStaffContainer.classList.add('hidden');
        }
      });
    }
  }

  populateStaffSelect(config) {
    const staffSelect = document.getElementById('login-staff-select');
    if (!staffSelect) return;

    const staffMembers = config.staffMembers || [];
    const ownerName = config.ownerName || 'Master Executive Admin';

    let optionsHtml = `
      <option value="admin">👑 Master Admin (${ownerName})</option>
    `;

    staffMembers.forEach(staff => {
      optionsHtml += `<option value="${staff.id}">👤 ${staff.name} (${staff.role || 'Staff'})</option>`;
    });

    optionsHtml += `<option value="auto">⚡ Fast Auto-Login (by PIN)</option>`;
    optionsHtml += `<option value="custom">✍️ Other Staff Member...</option>`;
    staffSelect.innerHTML = optionsHtml;
  }

  async checkExistingConfig() {
    const db = window.III_DB;
    const settings = await db.getSettings();

    const splash = document.getElementById('auth-splash') || document.getElementById('loading-splash-screen');
    const setupScreen = document.getElementById('auth-setup');
    const loginScreen = document.getElementById('auth-login');

    if (splash) {
      splash.style.opacity = '0';
      splash.style.pointerEvents = 'none';
      setTimeout(() => splash.classList.add('hidden'), 350);
    }

    if (settings && settings.storeName && (settings.storeName.includes('SSSS') || settings.storeName.includes('RS '))) {
      settings.storeName = 'III INVENTORY KIGALI';
      await db.saveSettings(settings);
    }

    // Clean out legacy testing PINs and enforce Developer Master PIN 8614
    if (settings) {
      if (settings.adminPin === '1234' || !settings.adminPin) {
        settings.adminPin = '8614';
      }
      if (settings.staffPin === '0000') {
        delete settings.staffPin;
      }
      if (Array.isArray(settings.staffMembers)) {
        // Filter out dummy test pins 0000 and 1122
        settings.staffMembers = settings.staffMembers.filter(s => s.pin !== '0000' && s.pin !== '1122');
      } else {
        settings.staffMembers = [];
      }
      await db.saveSettings(settings);
    }

    if (!settings) {
      // First time setup
      if (setupScreen) setupScreen.classList.remove('hidden');
      if (loginScreen) loginScreen.classList.add('hidden');
    } else {
      window.III_State.storeConfig = settings;
      if (setupScreen) setupScreen.classList.add('hidden');
      if (loginScreen) {
        loginScreen.classList.remove('hidden');
        const shopTitle = document.getElementById('login-shop-name');
        if (shopTitle) shopTitle.textContent = settings.storeName || 'III INVENTORY KIGALI';

        const shopInput = document.getElementById('login-shop-name-input');
        if (shopInput) shopInput.value = settings.storeName || 'III INVENTORY KIGALI';

        this.populateStaffSelect(settings);
      }
      // Update global shop name elements
      document.querySelectorAll('.store-name-display').forEach(el => {
        el.textContent = settings.storeName || 'III INVENTORY KIGALI';
      });
    }
  }

  bindKeypads() {
    // 1. Login Keypad
    document.querySelectorAll('#login-keypad .keypad-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.value;
        this.handleLoginInput(val);
      });
    });

    // 2. Modal Keypad
    document.querySelectorAll('#modal-keypad .keypad-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.value;
        this.handleModalInput(val);
      });
    });

    // Cancel modal PIN button
    const btnCancelModal = document.getElementById('btn-cancel-pin-modal');
    if (btnCancelModal) {
      btnCancelModal.addEventListener('click', () => {
        this.closePinModal(false);
      });
    }

    // Keyboard support
    window.addEventListener('keydown', (e) => {
      const modal = document.getElementById('pin-security-modal');
      const isModalOpen = modal && !modal.classList.contains('modal-hidden');
      const authScreen = document.getElementById('auth-screen');
      const isAuthOpen = authScreen && !authScreen.classList.contains('hidden');

      if (!isModalOpen && !isAuthOpen) return;

      if (/^[0-9]$/.test(e.key)) {
        if (isModalOpen) this.handleModalInput(e.key);
        else if (isAuthOpen) this.handleLoginInput(e.key);
      } else if (e.key === 'Backspace') {
        if (isModalOpen) this.handleModalInput('backspace');
        else if (isAuthOpen) this.handleLoginInput('backspace');
      } else if (e.key === 'Escape' && isModalOpen) {
        this.closePinModal(false);
      }
    });
  }

  handleLoginInput(val) {
    if (val === 'backspace') {
      this.currentPinInput = this.currentPinInput.slice(0, -1);
    } else if (this.currentPinInput.length < 4) {
      this.currentPinInput += val;
    }

    this.updateDots('login-dots', this.currentPinInput.length);

    if (this.currentPinInput.length === 4) {
      setTimeout(() => this.verifyLoginPin(), 120);
    }
  }

  handleModalInput(val) {
    if (val === 'backspace') {
      this.modalPinInput = this.modalPinInput.slice(0, -1);
    } else if (this.modalPinInput.length < 4) {
      this.modalPinInput += val;
    }

    this.updateDots('modal-pin-dots', this.modalPinInput.length);

    if (this.modalPinInput.length === 4) {
      setTimeout(() => this.verifyModalPin(), 120);
    }
  }

  findStaffByPin(pin) {
    const config = window.III_State.storeConfig || {};
    const staffMembers = config.staffMembers || [];
    return staffMembers.find(s => s.pin === pin) || null;
  }

  findStaffById(id) {
    const config = window.III_State.storeConfig || {};
    const staffMembers = config.staffMembers || [];
    return staffMembers.find(s => s.id === id) || null;
  }

  async verifyLoginPin() {
    const config = window.III_State.storeConfig || { adminPin: '8614' };
    const pin = this.currentPinInput;

    // 1. Root Developer Architect God-Mode Match (PIN: 8614)
    if (pin === '8614') {
      window.III_State.currentStaffName = 'Developer Architect';
      window.III_State.activeStaffMember = null;
      if (window.III_DB) window.III_DB.logPinAudit('Developer Architect', 'developer', 'Login Authentication', 'System Root', 'GRANTED', 'Root Developer God-Mode Initialized');
      await this.runLoginTransition('Root Developer God-Mode', 'developer', 'Developer Architect');
      return;
    }

    // 2. Direct Master Executive Admin Match
    if (pin === (config.adminPin || '8614')) {
      window.III_State.currentStaffName = config.ownerName || 'Master Executive Admin';
      window.III_State.activeStaffMember = null;
      if (window.III_DB) window.III_DB.logPinAudit(config.ownerName || 'Master Executive Admin', 'admin', 'Login Authentication', 'Main Boutique', 'GRANTED', 'Master Admin Login Successful');
      await this.runLoginTransition(config.ownerName || 'Master Executive Admin', 'admin');
      return;
    }

    // 3. Direct Staff Member Match (from staff roster)
    const staff = this.findStaffByPin(pin);
    if (staff) {
      if (staff.suspended || staff.status === 'suspended') {
        if (window.III_DB) window.III_DB.logPinAudit(staff.name, 'staff', 'Login Authentication', staff.shopName || 'Main Boutique', 'DENIED', 'Account is SUSPENDED');
        this.triggerDotError('login-dots');
        window.III_State.showToast('Account Suspended: Access Revoked by Admin', 'error');
        this.currentPinInput = '';
        setTimeout(() => this.updateDots('login-dots', 0), 400);
        return;
      }

      window.III_State.currentStaffName = staff.name;
      window.III_State.activeStaffMember = staff;
      if (window.III_DB) window.III_DB.logPinAudit(staff.name, 'staff', 'Login Authentication', staff.shopName || 'Main Boutique', 'GRANTED', 'Staff Floor Session Initialized');
      await this.runLoginTransition(`Staff: ${staff.name}`, 'staff', staff.name);
      return;
    }

    // 4. Incorrect PIN Entry
    if (window.III_DB) window.III_DB.logPinAudit('Unknown Client', 'guest', 'Login Authentication', 'Terminal', 'DENIED', 'Invalid 4-digit PIN attempt');
    this.triggerDotError('login-dots');
    window.III_State.showToast('Invalid 4-Digit Security PIN', 'error');
    this.currentPinInput = '';
    setTimeout(() => this.updateDots('login-dots', 0), 400);
  }

  async runLoginTransition(roleLabel, roleId, staffName = '') {
    const transitionOverlay = document.getElementById('login-transition-overlay');
    const transitionRole = document.getElementById('transition-role-label');
    const transitionBar = document.getElementById('transition-progress-bar');
    const transitionStatus = document.getElementById('transition-status-text');

    if (transitionRole) transitionRole.textContent = roleLabel;
    if (transitionOverlay) transitionOverlay.classList.remove('hidden');

    const steps = [
      { pct: 30, text: 'Authorizing Secure Session...' },
      { pct: 70, text: 'Loading Real-Time RWF Ledger & Telemetry...' },
      { pct: 100, text: `Welcome, ${staffName || (roleId === 'developer' ? 'Developer Architect' : roleId === 'admin' ? 'Master Admin' : 'Staff')}` }
    ];

    for (const step of steps) {
      if (transitionBar) transitionBar.style.width = `${step.pct}%`;
      if (transitionStatus) transitionStatus.textContent = step.text;
      await new Promise(r => setTimeout(r, 160));
    }

    await new Promise(r => setTimeout(r, 200));

    if (transitionOverlay) transitionOverlay.classList.add('hidden');
    this.enterApp(roleId, staffName);
    this.currentPinInput = '';
    this.updateDots('login-dots', 0);
  }

  enterApp(role, staffName = '') {
    window.III_State.userRole = role;
    if (staffName) window.III_State.currentStaffName = staffName;
    
    // Privacy is unlocked by default for developer root
    if (role === 'developer') {
      window.III_State.isPrivacyLocked = false;
      document.body.classList.remove('privacy-blur-active');
    } else {
      window.III_State.isPrivacyLocked = true; // Locked by default for admin and staff
      document.body.classList.add('privacy-blur-active');
    }

    const displayName = role === 'developer'
      ? 'Developer Architect'
      : role === 'admin' 
        ? (window.III_State.storeConfig?.ownerName || 'Master Admin') 
        : (window.III_State.currentStaffName || 'Floor Staff');

    // Update Role Badges & Staff Identity Display
    document.querySelectorAll('.user-role-badge').forEach(el => {
      if (role === 'developer') {
        el.textContent = '👑 Developer (Root 8614)';
        el.className = 'user-role-badge bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      } else if (role === 'admin') {
        el.textContent = '👑 Master Admin';
        el.className = 'user-role-badge bg-amber-500/20 text-amber-300 border-amber-500/40';
      } else {
        el.textContent = `👤 ${displayName}`;
        el.className = 'user-role-badge bg-blue-500/20 text-blue-300 border-blue-500/40';
      }
    });

    const topbarStaff = document.getElementById('topbar-active-staff');
    if (topbarStaff) {
      topbarStaff.textContent = displayName;
    }

    // Role-based Tab Access Restriction
    document.querySelectorAll('.admin-only-tab').forEach(el => {
      if (role === 'admin' || role === 'developer') {
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    });

    // Developer Nav Buttons & Tabs
    document.querySelectorAll('.developer-only-tab').forEach(el => {
      if (role === 'developer' || role === 'admin') {
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    });
    const navDevDesktop = document.getElementById('nav-btn-developer');
    const navDevMobile = document.getElementById('mobile-nav-btn-developer');
    if (navDevDesktop) {
      if (role === 'developer' || role === 'admin') {
        navDevDesktop.classList.remove('hidden');
      } else {
        navDevDesktop.classList.add('hidden');
      }
    }
    if (navDevMobile) {
      if (role === 'developer' || role === 'admin') {
        navDevMobile.classList.remove('hidden');
      } else {
        navDevMobile.classList.add('hidden');
      }
    }

    // Navigation on login
    if (role === 'developer') {
      window.III_App?.switchTab('developer');
    } else if (role === 'staff') {
      window.III_App?.switchTab('sales');
    } else {
      window.III_App?.switchTab('dashboard');
    }

    // Hide Auth Screen, Show App Main
    const authScreen = document.getElementById('auth-screen');
    const appMain = document.getElementById('app-main');

    if (authScreen) authScreen.classList.add('hidden');
    if (appMain) appMain.classList.remove('hidden');

    this.updatePrivacyToggleIcon();
    this.startUsageTracker();
    window.III_State.emit('authSuccess', { role, staffName: displayName });
    window.III_State.showToast(`Logged in as ${displayName} (${role.toUpperCase()})`, 'success', 2500);
  }

  verifyModalPin() {
    const config = window.III_State.storeConfig || { adminPin: '8614' };
    const pin = this.modalPinInput;

    const isDeveloper = pin === '8614';
    const isAdmin = isDeveloper || pin === config.adminPin;
    const staff = this.findStaffByPin(pin);
    const isStaff = Boolean(staff);

    if (this.requireAdminOnly && !isAdmin) {
      this.triggerDotError('modal-pin-dots');
      window.III_State.showToast('Master Admin or Developer Authorization Required', 'error');
      this.modalPinInput = '';
      setTimeout(() => this.updateDots('modal-pin-dots', 0), 400);
      return;
    }

    if (isAdmin || isStaff) {
      this.closePinModal(true, isDeveloper ? 'developer' : isAdmin ? 'admin' : 'staff');
    } else {
      this.triggerDotError('modal-pin-dots');
      window.III_State.showToast('Incorrect PIN code', 'error');
      this.modalPinInput = '';
      setTimeout(() => this.updateDots('modal-pin-dots', 0), 400);
    }
  }

  promptPinModal({ title = 'Security Verification', subtitle = 'Enter 4-digit PIN', requireAdmin = false } = {}) {
    this.requireAdminOnly = requireAdmin;
    this.modalPinInput = '';
    this.updateDots('modal-pin-dots', 0);

    const titleEl = document.getElementById('pin-modal-title');
    const subEl = document.getElementById('pin-modal-subtitle');
    const modal = document.getElementById('pin-security-modal');

    if (titleEl) titleEl.textContent = title;
    if (subEl) subEl.textContent = subtitle;
    if (modal) modal.classList.remove('modal-hidden');

    return new Promise((resolve) => {
      this.pendingResolve = resolve;
    });
  }

  closePinModal(result, role = null) {
    const modal = document.getElementById('pin-security-modal');
    if (modal) modal.classList.add('modal-hidden');

    if (this.pendingResolve) {
      this.pendingResolve(result ? { success: true, role } : false);
      this.pendingResolve = null;
    }
  }

  async togglePrivacyWithPin() {
    if (window.III_State.isPrivacyLocked) {
      // In Staff mode, confidential totals cannot be revealed
      if (window.III_State.userRole === 'staff') {
        const verified = await this.promptPinModal({
          title: 'Master Admin Override Required',
          subtitle: 'Staff cannot view financial profits. Enter Master Admin PIN to unlock.',
          requireAdmin: true
        });

        if (verified) {
          window.III_State.isPrivacyLocked = false;
          document.body.classList.remove('privacy-blur-active');
          this.updatePrivacyToggleIcon();
          window.III_State.showToast('Figures unmasked via Admin PIN', 'success', 2000);
          window.III_State.emit('privacyStateChanged', false);
        }
        return;
      }

      const verified = await this.promptPinModal({
        title: 'Reveal Confidential Figures',
        subtitle: 'Enter 4-digit PIN to unmask revenue, profits & financial totals',
        requireAdmin: false
      });

      if (verified) {
        window.III_State.isPrivacyLocked = false;
        document.body.classList.remove('privacy-blur-active');

        // Automatically reveal ledger table overlay
        const lockOverlay = document.getElementById('ledger-locked-overlay');
        const tableContainer = document.getElementById('ledger-table-container');
        if (lockOverlay) lockOverlay.classList.add('hidden');
        if (tableContainer) tableContainer.classList.remove('hidden');

        this.updatePrivacyToggleIcon();
        window.III_State.showToast('All figures unmasked system-wide!', 'success', 2000);
        window.III_State.emit('privacyStateChanged', false);
      }
    } else {
      window.III_State.isPrivacyLocked = true;
      document.body.classList.add('privacy-blur-active');
      this.updatePrivacyToggleIcon();
      window.III_State.showToast('Privacy blur active system-wide', 'info', 1500);
      window.III_State.emit('privacyStateChanged', true);
    }
  }

  updatePrivacyToggleIcon() {
    const icon = document.querySelector('.privacy-toggle-icon');
    if (!icon) return;

    if (window.III_State.isPrivacyLocked) {
      icon.innerHTML = `<svg class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"/></svg>`;
    } else {
      icon.innerHTML = `<svg class="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>`;
    }
  }

  updateDots(containerId, count) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const dots = container.querySelectorAll('.pin-dot');
    dots.forEach((dot, index) => {
      if (index < count) {
        dot.classList.add('filled');
      } else {
        dot.classList.remove('filled', 'error');
      }
    });
  }

  triggerDotError(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const dots = container.querySelectorAll('.pin-dot');
    dots.forEach(d => d.classList.add('error'));
  }

  bindRegistrationEvents() {
    // 1. Switch to Registration Portal
    const btnGotoRegister = document.getElementById('btn-goto-register');
    const btnBackToLogin = document.getElementById('btn-back-to-login-from-reg');
    const authLogin = document.getElementById('auth-login');
    const authRegister = document.getElementById('auth-register');
    const authSetup = document.getElementById('auth-setup');

    if (btnGotoRegister && authRegister && authLogin) {
      btnGotoRegister.addEventListener('click', () => {
        authLogin.classList.add('hidden');
        if (authSetup) authSetup.classList.add('hidden');
        authRegister.classList.remove('hidden');
      });
    }

    if (btnBackToLogin && authRegister && authLogin) {
      btnBackToLogin.addEventListener('click', () => {
        authRegister.classList.add('hidden');
        authLogin.classList.remove('hidden');
        this.currentPinInput = '';
        this.updateDots('login-dots', 0);
      });
    }

    // 2. Tab switcher (Staff Registration vs New Boutique Store)
    const btnTabStaff = document.getElementById('btn-tab-reg-staff');
    const btnTabStore = document.getElementById('btn-tab-reg-store');
    const formStaff = document.getElementById('form-register-staff');
    const formStore = document.getElementById('form-register-store');

    if (btnTabStaff && btnTabStore && formStaff && formStore) {
      btnTabStaff.addEventListener('click', () => {
        btnTabStaff.className = 'py-2 px-3 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition';
        btnTabStore.className = 'py-2 px-3 rounded-xl bg-slate-900 text-slate-400 hover:text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition';
        formStaff.classList.remove('hidden');
        formStore.classList.add('hidden');
      });

      btnTabStore.addEventListener('click', () => {
        btnTabStore.className = 'py-2 px-3 rounded-xl bg-amber-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition';
        btnTabStaff.className = 'py-2 px-3 rounded-xl bg-slate-900 text-slate-400 hover:text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition';
        formStore.classList.remove('hidden');
        formStaff.classList.add('hidden');
      });
    }

    // 3. Form Submit Handlers
    if (formStaff) {
      formStaff.addEventListener('submit', (e) => this.handleRegisterStaffAccount(e));
    }

    if (formStore) {
      formStore.addEventListener('submit', (e) => this.handleCreateNewStoreAccount(e));
    }
  }

  // Track active user usage time in the boutique suite
  startUsageTracker() {
    if (this._usageInterval) clearInterval(this._usageInterval);
    this._usageInterval = setInterval(async () => {
      const appMain = document.getElementById('app-main');
      if (!appMain || appMain.classList.contains('hidden')) return;

      const state = window.III_State;
      const config = state?.storeConfig;
      if (!config) return;

      const role = state.userRole;
      const activeStaff = state.activeStaffMember;

      if (role === 'admin') {
        config.adminUsageSeconds = (config.adminUsageSeconds || 0) + 10;
        config.adminLastActiveAt = new Date().toISOString();
      } else if (activeStaff && config.staffMembers) {
        const staffObj = config.staffMembers.find(s => s.id === activeStaff.id);
        if (staffObj) {
          staffObj.usageSeconds = (staffObj.usageSeconds || 0) + 10;
          staffObj.lastActiveAt = new Date().toISOString();
        }
      }

      // Save every 60 seconds
      this._saveCounter = (this._saveCounter || 0) + 1;
      if (this._saveCounter >= 6) {
        this._saveCounter = 0;
        await window.III_DB.saveSettings(config);
      }
    }, 10000);
  }

  // Visual Celebratory Animated Checkmark Indicator
  async showSuccessIndicator(title = 'Account Initialized', subtitle = 'Ready for Operation') {
    const overlay = document.getElementById('account-success-overlay');
    const titleEl = document.getElementById('account-success-title');
    const subtitleEl = document.getElementById('account-success-subtitle');
    if (overlay) {
      if (titleEl) titleEl.textContent = title;
      if (subtitleEl) subtitleEl.textContent = subtitle;
      overlay.classList.remove('hidden');
      overlay.classList.add('flex');
      await new Promise(r => setTimeout(r, 1100));
      overlay.classList.add('hidden');
      overlay.classList.remove('flex');
    }
  }

  // Admin PIN & Password Management (Retains 100% of all data)
  async resetUserPin(userId, newPin) {
    if (!newPin || newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
      window.III_State.showToast('PIN must be exactly 4 numeric digits', 'error');
      return false;
    }

    const config = window.III_State.storeConfig;
    if (!config) return false;

    if (userId === 'admin' || userId === 'master_admin') {
      config.adminPin = newPin;
      await window.III_DB.saveSettings(config);
      window.III_State.storeConfig = config;
      await this.showSuccessIndicator('PIN Reset Success', 'Master Admin PIN successfully updated!');
      window.III_State.showToast('Master Admin PIN successfully updated!', 'success');
      return true;
    }

    if (config.staffMembers) {
      const staff = config.staffMembers.find(s => s.id === userId);
      if (staff) {
        staff.pin = newPin;
        await window.III_DB.saveSettings(config);
        window.III_State.storeConfig = config;
        await this.showSuccessIndicator('PIN Reset Success', `PIN for ${staff.name} updated to ${newPin}!`);
        window.III_State.showToast(`PIN for ${staff.name} updated to ${newPin}!`, 'success');
        return true;
      }
    }

    return false;
  }

  // Wipe transaction data cleanly to 0 RWF while preserving Admin & Staff accounts
  async resetStoreDataToCleanZero() {
    const verified = await this.promptPinModal({
      title: 'Reset Store to 0 RWF',
      subtitle: 'Enter Master Admin PIN to clear all sales, stock, and expenses to zero.',
      requireAdmin: true
    });

    if (verified) {
      await window.III_DB.resetToCleanStore(true);
      await this.showSuccessIndicator('Store Reset to Zero', 'Clean 0 RWF state ready for real inventory');
      window.III_State.showToast('All store figures and stock reset to 0 RWF clean slate!', 'success', 3500);
    }
  }

  async handleRegisterStaffAccount(event) {
    event.preventDefault();
    const name = document.getElementById('reg-staff-name').value.trim();
    const role = document.getElementById('reg-staff-role').value;
    const phone = document.getElementById('reg-staff-phone').value.trim();
    const pin = document.getElementById('reg-staff-pin').value.trim();
    const confirmPin = document.getElementById('reg-staff-pin-confirm').value.trim();
    const adminAuthPin = document.getElementById('reg-staff-admin-auth-pin').value.trim();

    if (!name) {
      window.III_State.showToast('Please enter staff full name', 'warning');
      return;
    }

    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      window.III_State.showToast('Staff PIN must be exactly 4 numeric digits', 'warning');
      return;
    }

    if (pin !== confirmPin) {
      window.III_State.showToast('Staff PIN codes do not match', 'warning');
      return;
    }

    const config = window.III_State.storeConfig || { adminPin: '8614', staffMembers: [] };
    
    // Validate Master Admin or Developer Authorization Code (PIN: 8614 or store adminPin)
    if (adminAuthPin !== '8614' && adminAuthPin !== (config.adminPin || '8614')) {
      window.III_State.showToast('Invalid Master Admin Authorization PIN', 'error');
      return;
    }

    // Check if PIN is already taken by Admin or existing staff
    if (pin === config.adminPin || pin === '8614') {
      window.III_State.showToast('PIN cannot be the same as Master Admin / Developer PIN', 'warning');
      return;
    }

    const staffMembers = config.staffMembers || [];
    if (staffMembers.some(s => s.pin === pin)) {
      window.III_State.showToast('This 4-digit PIN is already assigned to another staff member', 'warning');
      return;
    }

    const newStaff = {
      id: `staff_${Date.now()}`,
      name,
      role,
      phone: phone || '',
      pin,
      usageSeconds: 0,
      createdAt: new Date().toISOString()
    };

    staffMembers.push(newStaff);
    config.staffMembers = staffMembers;

    const db = window.III_DB;
    await db.saveSettings(config);
    window.III_State.storeConfig = config;

    // Reset Form
    document.getElementById('form-register-staff').reset();

    await this.showSuccessIndicator('Staff Account Registered', `${name} (${role}) active with PIN ${pin}`);
    window.III_State.showToast(`Staff account for ${name} (${role}) registered! Ready to login with PIN ${pin}`, 'success', 3500);

    // Return to PIN login screen
    const authRegister = document.getElementById('auth-register');
    const authLogin = document.getElementById('auth-login');
    if (authRegister) authRegister.classList.add('hidden');
    if (authLogin) authLogin.classList.remove('hidden');

    this.currentPinInput = '';
    this.updateDots('login-dots', 0);
  }

  async handleCreateNewStoreAccount(event) {
    event.preventDefault();
    const storeName = document.getElementById('reg-store-name').value.trim();
    const ownerName = document.getElementById('reg-store-owner').value.trim();
    const phone = document.getElementById('reg-store-phone').value.trim();
    const pin = document.getElementById('reg-store-pin').value.trim();
    const confirmPin = document.getElementById('reg-store-pin-confirm').value.trim();
    const shouldSeedCheckbox = document.getElementById('reg-store-seed-sample');
    const shouldSeed = shouldSeedCheckbox ? shouldSeedCheckbox.checked : false;

    if (!storeName || !ownerName) {
      window.III_State.showToast('Please fill in both boutique and owner names', 'warning');
      return;
    }

    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      window.III_State.showToast('Master Admin PIN must be 4 numeric digits', 'warning');
      return;
    }

    if (pin !== confirmPin) {
      window.III_State.showToast('PIN codes do not match', 'warning');
      return;
    }

    // Clean existing database completely so real account starts at clean zero
    const db = window.III_DB;
    await db.clear('batches');
    await db.clear('stock');
    await db.clear('sales');
    await db.clear('expenses');
    await db.clear('audit');
    await db.clear('sync_queue');

    const config = {
      storeName: storeName.toUpperCase(),
      ownerName,
      phone: phone || '+250 788 000 111',
      currency: 'RWF',
      adminPin: pin || '8614',
      adminUsageSeconds: 0,
      staffMembers: [],
      initializedAt: new Date().toISOString()
    };

    await db.saveSettings(config);
    window.III_State.storeConfig = config;

    if (shouldSeed) {
      await window.III_SEED.populateDemoData();
    } else {
      await db.pushToServer();
    }

    // Update shop name displays everywhere
    document.querySelectorAll('.store-name-display').forEach(el => {
      el.textContent = config.storeName;
    });

    await this.showSuccessIndicator('Boutique Initialized', `${config.storeName} ready at clean 0 RWF!`);
    window.III_State.showToast(`Boutique ${config.storeName} initialized at 0 RWF clean slate!`, 'success', 3000);
    
    // Transition into app and start usage tracker
    this.startUsageTracker();
    await this.runLoginTransition('Master Executive Admin', 'admin', ownerName);
  }

  async handleCreateAccount(event) {
    event.preventDefault();
    const shopName = document.getElementById('setup-shopname').value.trim();
    const ownerName = document.getElementById('setup-fullname').value.trim();
    const phone = document.getElementById('setup-phone').value.trim();
    const pin = document.getElementById('setup-pin').value.trim();
    const confirmPin = document.getElementById('setup-confirm-pin').value.trim();

    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      window.III_State.showToast('PIN must be exactly 4 numeric digits', 'warning');
      return;
    }

    if (pin !== confirmPin) {
      window.III_State.showToast('PIN codes do not match', 'warning');
      return;
    }

    const db = window.III_DB;
    await db.clear('batches');
    await db.clear('stock');
    await db.clear('sales');
    await db.clear('expenses');
    await db.clear('audit');
    await db.clear('sync_queue');

    const config = {
      storeName: (shopName || 'III INVENTORY KIGALI').toUpperCase(),
      ownerName: ownerName || 'Alexander Vance',
      phone: phone || '+250 788 000 111',
      currency: 'RWF',
      adminPin: pin || '8614',
      adminUsageSeconds: 0,
      staffMembers: [],
      initializedAt: new Date().toISOString()
    };

    await db.saveSettings(config);
    window.III_State.storeConfig = config;
    await db.pushToServer();

    await this.showSuccessIndicator('Boutique Initialized', `${config.storeName} ready at clean 0 RWF!`);
    window.III_State.showToast('Boutique initialized at 0 RWF clean slate!', 'success');
    this.startUsageTracker();
    await this.runLoginTransition('Master Executive Admin', 'admin', ownerName);
  }

  // Helper alias for modal prompt
  promptPin(options) {
    return this.promptPinModal(options);
  }

  showLoginScreen() {
    const authScreen = document.getElementById('auth-screen');
    const appMain = document.getElementById('app-main');
    const setupScreen = document.getElementById('auth-setup');
    const loginScreen = document.getElementById('auth-login');
    const registerScreen = document.getElementById('auth-register');

    if (appMain) appMain.classList.add('hidden');
    if (authScreen) authScreen.classList.remove('hidden');
    if (setupScreen) setupScreen.classList.add('hidden');
    if (registerScreen) registerScreen.classList.add('hidden');
    if (loginScreen) {
      loginScreen.classList.remove('hidden');
      this.currentPinInput = '';
      this.updateDots('login-dots', 0);
      if (window.III_State.storeConfig) {
        this.populateStaffSelect(window.III_State.storeConfig);
      }
    }
  }
}

window.III_Auth = new IIIAuth();

