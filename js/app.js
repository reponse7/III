/**
 * III Inventory - Master Application Controller & Universal Navigation Router
 * Universal Device Back-Button Navigation (popstate/gestures), Modal Stacks & PWA Lifecycle
 */
class IIIApp {
  constructor() {
    this.deferredInstallPrompt = null;
    this.modalHistoryStack = [];
    this.tabHistory = ['dashboard'];
    this.isNavigatingBack = false;
  }

  async init() {
    // 1. Initialize State and Theme
    window.III_State.initTheme();

    const progressBar = document.getElementById('startup-progress-bar');
    const loadingStatus = document.getElementById('startup-loading-status');
    const splash = document.getElementById('auth-splash') || document.getElementById('loading-splash-screen');

    if (progressBar) progressBar.style.width = '25%';
    if (loadingStatus) loadingStatus.textContent = 'Initializing Offline Database...';

    // 2. Initialize Database
    try {
      await window.III_DB.init();
    } catch (e) {
      console.error('Failed to init DB:', e);
    }

    if (progressBar) progressBar.style.width = '55%';
    if (loadingStatus) loadingStatus.textContent = 'Verifying Boutique Credentials & Auth...';

    // 3. Initialize Auth
    await window.III_Auth.init();

    if (progressBar) progressBar.style.width = '80%';
    if (loadingStatus) loadingStatus.textContent = 'Loading Garment Catalog & POS Systems...';

    // 4. Initialize Sub-modules
    await window.III_Dashboard.init();
    await window.III_Sales.init();
    await window.III_Stock.init();
    await window.III_Expenses.init();
    await window.III_Admin.init();
    if (window.III_Developer) await window.III_Developer.init();

    if (progressBar) progressBar.style.width = '100%';
    if (loadingStatus) loadingStatus.textContent = 'Haute Satorial Suite Ready!';

    // 5. Apply Localization & Language Settings
    if (window.III_I18n) {
      window.III_I18n.applyTranslations();
    }

    // 6. Bind Navigation & Global UI Handlers
    this.bindNavigation();
    this.initHistoryRouting();
    this.registerPWA();

    // Dismiss startup splash screen with smooth fade
    setTimeout(() => {
      if (splash) {
        splash.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        splash.style.opacity = '0';
        splash.style.pointerEvents = 'none';
        setTimeout(() => splash.classList.add('hidden'), 400);
      }
      // Prompt initial language modal if first time opening app
      if (window.III_I18n) {
        window.III_I18n.promptLanguageSelection();
      }
    }, 250);
  }

  bindNavigation() {
    // Tab switching (Bottom nav + Desktop Top nav)
    document.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetTab = btn.dataset.tab;
        if (targetTab) {
          this.switchTab(targetTab);
        }
      });
    });

    // In-App Universal Back Buttons
    document.querySelectorAll('.btn-global-back').forEach(btn => {
      btn.addEventListener('click', () => {
        this.handleGlobalBack();
      });
    });

    // Global Instant PIN Unmasking Delegation on any sensitive figure
    document.addEventListener('click', (e) => {
      if (!window.III_State.isPrivacyLocked) return;
      const sensitiveEl = e.target.closest('.privacy-sensitive, .kpi-privacy-card, [data-privacy-sensitive]');
      if (sensitiveEl) {
        window.III_Auth.togglePrivacyWithPin();
      }
    });
  }

  initHistoryRouting() {
    // Set initial browser state
    if (!window.history.state) {
      window.history.replaceState({ tab: 'dashboard', modal: null }, '', '#dashboard');
    }

    // Listen to browser / device hardware back button and gestures
    window.addEventListener('popstate', (event) => {
      this.handlePopState(event);
    });
  }

  pushModalHistory(modalId) {
    if (!this.modalHistoryStack.includes(modalId)) {
      this.modalHistoryStack.push(modalId);
      window.history.pushState({ tab: window.III_State.currentTab, modal: modalId }, '', `#${modalId}`);
    }
  }

  handlePopState(event) {
    // 1. If any modal is currently visible on screen, close it without reloading
    const openModals = Array.from(document.querySelectorAll('.modal-overlay:not(.modal-hidden), #checkout-success-overlay:not(.hidden)'));
    
    if (openModals.length > 0) {
      openModals.forEach(m => {
        m.classList.add('modal-hidden');
        if (m.id === 'checkout-success-overlay') m.classList.add('hidden');
      });
      this.modalHistoryStack = [];
      return;
    }

    // 2. Otherwise navigate to the previous tab in history
    const state = event.state;
    if (state && state.tab && state.tab !== window.III_State.currentTab) {
      this.switchTab(state.tab, false);
    } else if (this.tabHistory.length > 1) {
      this.tabHistory.pop(); // remove current
      const prevTab = this.tabHistory[this.tabHistory.length - 1] || 'dashboard';
      this.switchTab(prevTab, false);
    }
  }

  handleGlobalBack() {
    // 1. If modal is open, close it
    const openModals = Array.from(document.querySelectorAll('.modal-overlay:not(.modal-hidden)'));
    if (openModals.length > 0) {
      openModals.forEach(m => m.classList.add('modal-hidden'));
      this.modalHistoryStack = [];
      return;
    }

    // 2. If browser history can go back, use it
    if (window.history.length > 1) {
      window.history.back();
    } else if (this.tabHistory.length > 1) {
      this.tabHistory.pop();
      const prev = this.tabHistory[this.tabHistory.length - 1] || 'dashboard';
      this.switchTab(prev, false);
    } else {
      this.switchTab('dashboard', true);
    }
  }

  switchTab(tabId, pushHistory = true) {
    const prevTab = window.III_State.currentTab;
    window.III_State.currentTab = tabId;

    if (pushHistory && tabId !== prevTab) {
      this.tabHistory.push(tabId);
      window.history.pushState({ tab: tabId, modal: null }, '', `#${tabId}`);
    }

    // 1. Update Tab Content Sections
    document.querySelectorAll('.tab-view').forEach(sec => {
      if (sec.id === `view-${tabId}`) {
        sec.classList.remove('hidden');
        sec.classList.add('animate-fadeIn');
      } else {
        sec.classList.add('hidden');
      }
    });

    // 2. Update Mobile Bottom Navigation
    document.querySelectorAll('.bottom-nav .nav-item').forEach(btn => {
      if (btn.dataset.tab === tabId) {
        btn.classList.add('active', 'text-amber-400');
        btn.classList.remove('text-slate-400');
      } else {
        btn.classList.remove('active', 'text-amber-400');
        btn.classList.add('text-slate-400');
      }
    });

    // 3. Update Desktop Navigation
    document.querySelectorAll('.desktop-nav-btn').forEach(btn => {
      if (btn.dataset.tab === tabId) {
        btn.classList.add('bg-blue-600', 'text-white', 'shadow-md');
        btn.classList.remove('text-slate-300', 'hover:text-white');
      } else {
        btn.classList.remove('bg-blue-600', 'text-white', 'shadow-md');
        btn.classList.add('text-slate-300', 'hover:text-white');
      }
    });

    // 4. Update Header Back Button Visibility (show if not on dashboard)
    const headerBackBtn = document.getElementById('btn-header-back');
    if (headerBackBtn) {
      if (tabId === 'dashboard') {
        headerBackBtn.classList.add('hidden');
      } else {
        headerBackBtn.classList.remove('hidden');
      }
    }

    // 5. Module-specific refresh triggers
    if (tabId === 'dashboard') window.III_Dashboard.refresh();
    if (tabId === 'sales') window.III_Sales.loadStock();
    if (tabId === 'stock') window.III_Stock.loadCatalog();
    if (tabId === 'expenses') window.III_Expenses.render();
    if (tabId === 'admin') window.III_Admin.render();
    if (tabId === 'developer' && window.III_Developer) window.III_Developer.render();

    // Scroll smoothly to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  registerPWA() {
    // 1. Register Service Worker
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').then((reg) => {
          console.log('III Inventory PWA ServiceWorker active with scope:', reg.scope);
        }).catch((err) => {
          console.warn('ServiceWorker registration error:', err);
        });
      });
    }

    // 2. Install Prompt Detection & Event Capture
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      // Trigger prompt popup smoothly if not already installed
      this.showInstallPopup();
    });

    // 3. App Installed Event
    window.addEventListener('appinstalled', () => {
      this.deferredInstallPrompt = null;
      this.hideInstallPopup();
      window.III_State.showToast('III Inventory installed on device successfully!', 'success', 3500);
    });

    // 4. Bind Popup Actions
    const btnInstall = document.getElementById('btn-pwa-install-action');
    const btnDismiss = document.getElementById('btn-pwa-install-dismiss');

    if (btnInstall) {
      btnInstall.addEventListener('click', () => this.promptPWAInstall());
    }

    if (btnDismiss) {
      btnDismiss.addEventListener('click', () => {
        this.hideInstallPopup();
        sessionStorage.setItem('iii_pwa_dismissed', 'true');
      });
    }

    // 5. Trigger popup check after short startup delay
    setTimeout(() => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
      const isDismissed = sessionStorage.getItem('iii_pwa_dismissed') === 'true';

      if (!isStandalone && !isDismissed) {
        this.showInstallPopup();
      }
    }, 1500);
  }

  showInstallPopup() {
    const popup = document.getElementById('pwa-install-popup');
    if (!popup) return;

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (isStandalone) return;

    // Detect iOS Safari
    const isIOS = /iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase()) && !window.MSStream;
    const iosInstructions = document.getElementById('pwa-ios-instructions');
    if (isIOS && iosInstructions) {
      iosInstructions.classList.remove('hidden');
    }

    // Smooth Slide Up
    popup.classList.remove('translate-y-40', 'opacity-0', 'pointer-events-none');
    popup.classList.add('translate-y-0', 'opacity-100');
  }

  hideInstallPopup() {
    const popup = document.getElementById('pwa-install-popup');
    if (!popup) return;

    popup.classList.add('translate-y-40', 'opacity-0', 'pointer-events-none');
    popup.classList.remove('translate-y-0', 'opacity-100');
  }

  async promptPWAInstall() {
    if (this.deferredInstallPrompt) {
      this.deferredInstallPrompt.prompt();
      const { outcome } = await this.deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        window.III_State.showToast('Installing III Inventory to your device...', 'success', 2500);
      }
      this.deferredInstallPrompt = null;
      this.hideInstallPopup();
    } else {
      const isIOS = /iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase()) && !window.MSStream;
      if (isIOS) {
        window.III_State.showToast('On iOS: Tap Safari Share button (⬆️) and select "Add to Home Screen"', 'info', 4500);
      } else {
        window.III_State.showToast('Click the browser install icon (⊕) or menu -> "Install App" to add to home screen', 'info', 3500);
      }
      this.hideInstallPopup();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.III_App = new IIIApp();
  window.III_App.init();
});
