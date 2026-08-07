/**
 * III Inventory - Sales POS Module (Retail/Wholesale Switcher, Price Protection & Digital Receipts strictly in RWF)
 */
class IIISales {
  constructor() {
    this.stockList = [];
    this.selectedItem = null;
    this.selectedCategory = 'all';
    this.selectedColorFilter = 'all';
    this.activePaymentMethod = 'Cash';
    this.visualSearch = null; // { colorName, dominantHex, previewUrl }
  }

  async init() {
    this.bindEvents();
    await this.loadStock();
  }

  bindEvents() {
    // 1. Retail vs Wholesale Mode Switcher
    const btnRetail = document.getElementById('btn-mode-retail');
    const btnWholesale = document.getElementById('btn-mode-wholesale');
    const toggleContainer = document.querySelector('.toggle-pill');

    if (btnRetail && btnWholesale) {
      btnRetail.addEventListener('click', () => {
        window.III_State.salesMode = 'retail';
        if (toggleContainer) toggleContainer.classList.remove('wholesale-active');
        btnRetail.classList.add('text-white', 'font-bold');
        btnRetail.classList.remove('text-slate-400');
        btnWholesale.classList.remove('text-white', 'font-bold');
        btnWholesale.classList.add('text-slate-400');
        this.renderStockGrid();
        const msg = window.III_I18n?.currentLang === 'rw' ? 'Wahinduye ku giciro cya Detaye (Retail Mode)' : 'Switched to Retail Pricing Mode';
        window.III_State.showToast(msg, 'info', 1500);
      });

      btnWholesale.addEventListener('click', () => {
        window.III_State.salesMode = 'wholesale';
        if (toggleContainer) toggleContainer.classList.add('wholesale-active');
        btnWholesale.classList.add('text-white', 'font-bold');
        btnWholesale.classList.remove('text-slate-400');
        btnRetail.classList.remove('text-white', 'font-bold');
        btnRetail.classList.add('text-slate-400');
        this.renderStockGrid();
        const msg = window.III_I18n?.currentLang === 'rw' ? "Wahinduye ku giciro cy'Ikiranguzo (Wholesale Mode)" : 'Switched to Wholesale Tier Mode';
        window.III_State.showToast(msg, 'info', 1500);
      });
    }

    // 2. Search Bar & Camera / Gallery Search
    const searchInput = document.getElementById('pos-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', () => this.renderStockGrid());
    }

    const fileCameraSearch = document.getElementById('pos-camera-search-file');
    const fileCameraDirect = document.getElementById('pos-camera-direct-file');
    const btnClearVisual = document.getElementById('btn-pos-clear-visual-search');

    if (fileCameraSearch) {
      fileCameraSearch.addEventListener('change', (e) => this.handleVisualSearch(e));
    }
    if (fileCameraDirect) {
      fileCameraDirect.addEventListener('change', (e) => this.handleVisualSearch(e));
    }

    if (btnClearVisual) {
      btnClearVisual.addEventListener('click', () => this.clearVisualSearch());
    }

    // 3. Category Filter Chips
    document.querySelectorAll('.pos-cat-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.pos-cat-chip').forEach(c => {
          c.classList.remove('bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
          c.classList.add('bg-slate-900/80', 'text-slate-300', 'border-slate-800');
        });
        chip.classList.add('bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
        chip.classList.remove('bg-slate-900/80', 'text-slate-300', 'border-slate-800');

        this.selectedCategory = chip.dataset.category || 'all';
        this.renderStockGrid();
      });
    });

    // 4. Visual Color Swatch Filters
    document.querySelectorAll('.visual-color-swatch').forEach(swatch => {
      swatch.addEventListener('click', () => {
        const color = swatch.dataset.color;
        if (this.selectedColorFilter === color) {
          this.selectedColorFilter = 'all';
          swatch.classList.remove('ring-2', 'ring-blue-500', 'scale-110');
        } else {
          document.querySelectorAll('.visual-color-swatch').forEach(s => s.classList.remove('ring-2', 'ring-blue-500', 'scale-110'));
          swatch.classList.add('ring-2', 'ring-blue-500', 'scale-110');
          this.selectedColorFilter = color;
        }
        this.renderStockGrid();
      });
    });

    // 5. Checkout Quantity Inc/Dec
    const qtyInput = document.getElementById('checkout-qty-input');
    const btnInc = document.getElementById('checkout-qty-inc');
    const btnDec = document.getElementById('checkout-qty-dec');

    if (btnInc && qtyInput) {
      btnInc.addEventListener('click', () => {
        const cur = parseInt(qtyInput.value, 10) || 1;
        const max = this.selectedItem ? this.selectedItem.quantity : 999;
        if (cur < max) {
          qtyInput.value = cur + 1;
          this.recalculateCheckout();
        } else {
          window.III_State.showToast(`Only ${max} units available in stock`, 'warning');
        }
      });
    }

    if (btnDec && qtyInput) {
      btnDec.addEventListener('click', () => {
        const cur = parseInt(qtyInput.value, 10) || 1;
        if (cur > 1) {
          qtyInput.value = cur - 1;
          this.recalculateCheckout();
        }
      });
    }

    if (qtyInput) {
      qtyInput.addEventListener('input', () => this.recalculateCheckout());
    }

    // 6. Price Input Changes & Recalculate
    const priceInput = document.getElementById('checkout-price-input');
    if (priceInput) {
      priceInput.addEventListener('input', () => this.recalculateCheckout());
    }

    // 7. Payment Method Selector
    document.querySelectorAll('.payment-method-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.payment-method-btn').forEach(b => {
          b.classList.remove('border-blue-500', 'bg-blue-600/20', 'text-blue-300', 'font-bold');
          b.classList.add('border-slate-800', 'bg-slate-900/60', 'text-slate-400');
        });
        btn.classList.add('border-blue-500', 'bg-blue-600/20', 'text-blue-300', 'font-bold');
        btn.classList.remove('border-slate-800', 'bg-slate-900/60', 'text-slate-400');

        this.activePaymentMethod = btn.dataset.method || 'Cash';
      });
    });

    // 8. Debt Toggle
    const debtToggle = document.getElementById('checkout-debt-toggle');
    const debtFields = document.getElementById('checkout-debt-fields');
    if (debtToggle && debtFields) {
      debtToggle.addEventListener('change', () => {
        if (debtToggle.checked) {
          debtFields.classList.remove('hidden');
        } else {
          debtFields.classList.add('hidden');
        }
        this.recalculateCheckout();
      });
    }

    const debtAdvanceInput = document.getElementById('checkout-debt-advance');
    if (debtAdvanceInput) {
      debtAdvanceInput.addEventListener('input', () => this.recalculateCheckout());
    }

    // 9. Close Modal Buttons
    const btnCloseCheckout = document.getElementById('btn-close-checkout');
    if (btnCloseCheckout) {
      btnCloseCheckout.addEventListener('click', () => this.closeCheckoutModal());
    }

    const btnCloseReceipt = document.getElementById('btn-close-receipt');
    if (btnCloseReceipt) {
      btnCloseReceipt.addEventListener('click', () => {
        document.getElementById('receipt-modal').classList.add('modal-hidden');
      });
    }

    const btnPrintReceipt = document.getElementById('btn-print-receipt');
    if (btnPrintReceipt) {
      btnPrintReceipt.addEventListener('click', () => window.print());
    }

    // 10. Complete Sale Button
    const btnSubmitSale = document.getElementById('btn-submit-sale');
    if (btnSubmitSale) {
      btnSubmitSale.addEventListener('click', () => this.handleCompleteSale());
    }

    // 11. View Recent 5 Sales Transactions Button & Modal Close
    const btnRecentSales = document.getElementById('btn-view-recent-sales');
    if (btnRecentSales) {
      btnRecentSales.addEventListener('click', () => this.showRecentSales());
    }

    const btnCloseRecentSales = document.getElementById('btn-close-recent-sales-modal');
    if (btnCloseRecentSales) {
      btnCloseRecentSales.addEventListener('click', () => {
        const modal = document.getElementById('recent-sales-modal');
        if (modal) modal.classList.add('modal-hidden');
      });
    }

    // State events
    window.III_State.on('stockUpdated', () => this.loadStock());
    window.III_State.on('refreshAll', () => this.loadStock());
  }

  async handleVisualSearch(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    try {
      const reader = new FileReader();
      reader.onload = (event) => {
        const imgUrl = event.target.result;
        const img = new Image();
        img.onload = () => {
          // Offscreen canvas color extraction
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          canvas.width = 40;
          canvas.height = 40;
          ctx.drawImage(img, 0, 0, 40, 40);
          const imgData = ctx.getImageData(0, 0, 40, 40).data;

          let rSum = 0, gSum = 0, bSum = 0, count = 0;
          for (let i = 0; i < imgData.length; i += 4) {
            rSum += imgData[i];
            gSum += imgData[i + 1];
            bSum += imgData[i + 2];
            count++;
          }
          const r = Math.round(rSum / count);
          const g = Math.round(gSum / count);
          const b = Math.round(bSum / count);

          const PALETTE_MAP = {
            'Noir Black': { r: 11, g: 13, b: 18, aliases: ['black', 'noir', 'dark', 'nero'] },
            'Pure White': { r: 255, g: 255, b: 255, aliases: ['white', 'ivory', 'light', 'snow', 'blanc'] },
            'Charcoal Slate': { r: 51, g: 65, b: 85, aliases: ['charcoal', 'slate', 'grey', 'gray', 'anthracite'] },
            'Cream Ivory': { r: 254, g: 243, b: 199, aliases: ['cream', 'ivory', 'beige', 'vanilla'] },
            'Camel Melange': { r: 193, g: 154, b: 107, aliases: ['camel', 'tan', 'khaki', 'brown', 'biscotti'] },
            'Midnight Navy': { r: 15, g: 23, b: 42, aliases: ['navy', 'midnight', 'blue', 'dark blue'] },
            'Royal Cobalt': { r: 30, g: 64, b: 175, aliases: ['cobalt', 'royal', 'blue', 'sapphire'] },
            'Emerald Silk': { r: 6, g: 95, b: 70, aliases: ['emerald', 'green', 'forest', 'jade'] },
            'Burgundy Wine': { r: 127, g: 29, b: 29, aliases: ['burgundy', 'wine', 'maroon', 'bordeaux'] },
            'Crimson Red': { r: 220, g: 38, b: 38, aliases: ['crimson', 'red', 'scarlet', 'ruby'] },
            'Champagne Gold': { r: 212, g: 175, b: 55, aliases: ['champagne', 'gold', 'yellow', 'amber'] },
            'Espresso Mocha': { r: 62, g: 39, b: 35, aliases: ['espresso', 'mocha', 'brown', 'chocolate'] },
            'Sand Khaki': { r: 168, g: 162, b: 158, aliases: ['sand', 'khaki', 'stone', 'taupe'] },
            'Lilac Purple': { r: 139, g: 92, b: 246, aliases: ['lilac', 'purple', 'violet', 'lavender'] },
            'Blush Rose': { r: 244, g: 63, b: 94, aliases: ['blush', 'rose', 'pink', 'coral'] },
            'Olive Drab': { r: 63, g: 98, b: 18, aliases: ['olive', 'army', 'moss', 'sage'] }
          };

          // Find closest palette matches by Euclidean distance in RGB
          let bestColor = 'Noir Black';
          let minDistance = Infinity;
          const scoredPalette = [];

          for (const [name, data] of Object.entries(PALETTE_MAP)) {
            const dist = Math.sqrt(
              Math.pow(r - data.r, 2) +
              Math.pow(g - data.g, 2) +
              Math.pow(b - data.b, 2)
            );
            scoredPalette.push({ name, dist, aliases: data.aliases });
            if (dist < minDistance) {
              minDistance = dist;
              bestColor = name;
            }
          }

          scoredPalette.sort((a, b) => a.dist - b.dist);
          // Top 3 closest palette names
          const topColorNames = scoredPalette.slice(0, 3).map(p => p.name.toLowerCase());
          const topAliases = scoredPalette.slice(0, 3).flatMap(p => p.aliases);

          const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;

          this.visualSearch = {
            previewUrl: imgUrl,
            colorName: bestColor,
            topColors: topColorNames,
            topAliases: topAliases,
            rgb: { r, g, b },
            hex: hex
          };

          // Update Visual Indicator Banner
          const indicator = document.getElementById('pos-visual-search-indicator');
          const previewImg = document.getElementById('pos-visual-search-preview');
          const metaText = document.getElementById('pos-visual-search-meta');

          if (indicator && previewImg && metaText) {
            previewImg.src = imgUrl;
            metaText.innerHTML = `Matched Tone: <strong class="text-amber-400 font-bold">${bestColor}</strong> <span class="text-slate-400">(${scoredPalette[1].name} &amp; ${scoredPalette[2].name} similar)</span>`;
            indicator.classList.remove('hidden');
            indicator.classList.add('flex');
          }

          window.III_State.showToast(`Visual Match: Filtered garments by ${bestColor} spectrum`, 'success', 3000);
          this.renderStockGrid();
        };
        img.src = imgUrl;
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error('Visual Search Error:', err);
    }
  }

  clearVisualSearch() {
    this.visualSearch = null;
    const fileInput = document.getElementById('pos-camera-search-file');
    if (fileInput) fileInput.value = '';
    const fileDirect = document.getElementById('pos-camera-direct-file');
    if (fileDirect) fileDirect.value = '';
    const indicator = document.getElementById('pos-visual-search-indicator');
    if (indicator) {
      indicator.classList.add('hidden');
      indicator.classList.remove('flex');
    }
    window.III_State.showToast('Cleared visual photo search', 'info', 1500);
    this.renderStockGrid();
  }

  async loadStock() {
    const db = window.III_DB;
    this.stockList = await db.getStock();
    this.renderStockGrid();
  }

  renderStockGrid() {
    const container = document.getElementById('pos-stock-grid');
    const searchInput = document.getElementById('pos-search-input');
    const rawQuery = searchInput ? searchInput.value.toLowerCase().trim() : '';

    if (!container) return;

    let filtered = [...this.stockList];

    // 1. Filter Category
    if (this.selectedCategory !== 'all') {
      filtered = filtered.filter(item => (item.category || '').toLowerCase() === this.selectedCategory.toLowerCase());
    }

    // 2. Filter Visual Color Swatch
    if (this.selectedColorFilter !== 'all') {
      filtered = filtered.filter(item => (item.colorName || '').toLowerCase().includes(this.selectedColorFilter.toLowerCase()));
    }

    // 3. Filter Query (supports smallest substring tokens and multi-term match)
    if (rawQuery) {
      const tokens = rawQuery.split(/\s+/).filter(Boolean);
      filtered = filtered.filter(item => {
        const name = (item.name || '').toLowerCase();
        const brand = (item.brand || '').toLowerCase();
        const color = (item.colorName || '').toLowerCase();
        const category = (item.category || '').toLowerCase();
        const sizeL = (item.sizeLetter || '').toLowerCase();
        const sizeN = (item.sizeNumeric ? String(item.sizeNumeric) : '').toLowerCase();
        const sku = (item.sku || '').toLowerCase();
        const batchNum = (item.batchNumber ? String(item.batchNumber) : '').toLowerCase();
        const combined = `${name} ${brand} ${color} ${category} ${sizeL} ${sizeN} ${sku} ${batchNum}`;

        return tokens.every(token => combined.includes(token));
      });
    }

    // 4. Filter Visual Search (High accuracy with smallest match fallback)
    if (this.visualSearch && this.visualSearch.topColors) {
      const topColors = this.visualSearch.topColors;
      const topAliases = this.visualSearch.topAliases || [];

      // Rank items by match quality
      const scoredItems = filtered.map(item => {
        const itemColor = (item.colorName || '').toLowerCase();
        const itemName = (item.name || '').toLowerCase();
        let score = 0;

        if (itemColor.includes(topColors[0])) score += 100;
        else if (topColors.some(c => itemColor.includes(c))) score += 70;
        else if (topAliases.some(a => itemColor.includes(a) || itemName.includes(a))) score += 40;

        return { item, score };
      });

      const matchedItems = scoredItems.filter(s => s.score > 0);
      if (matchedItems.length > 0) {
        matchedItems.sort((a, b) => b.score - a.score);
        filtered = matchedItems.map(s => s.item);
      } else {
        // Fallback to top items so user always sees the closest available products
        filtered = this.stockList.slice(0, 6);
      }
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="col-span-full py-16 text-center text-slate-500 text-sm">
          <div class="w-16 h-16 mx-auto mb-3 rounded-2xl bg-slate-900 flex items-center justify-center text-slate-400">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/></svg>
          </div>
          No garments found matching the selected criteria.
        </div>
      `;
      return;
    }

    const state = window.III_State;
    const mode = state.salesMode;

    container.innerHTML = filtered.map(item => {
      const isWholesale = mode === 'wholesale';
      const activePrice = isWholesale ? (item.minWholesalePrice || item.buyingPrice * 1.3) : item.minRetailPrice;
      const isOutOfStock = item.quantity <= 0;
      const initial = Number(item.initialQuantity || item.initialStock || (item.quantity > 0 ? item.quantity : 10));
      const lowThreshold = Math.max(3, Math.ceil(initial * 0.20));
      const isLowStock = item.quantity > 0 && item.quantity <= lowThreshold;
      const sizeDisplay = `${item.sizeLetter || ''} ${item.sizeNumeric ? '(' + item.sizeNumeric + ')' : ''}`.trim();
      const hasMultiImages = Array.isArray(item.images) && item.images.length > 1;

      return `
        <div onclick="${isOutOfStock ? '' : `window.III_Sales.openCheckout('${item.id}')`}" class="glass-panel rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between cursor-pointer group hover:border-blue-500/50 transition-all ${isOutOfStock ? 'opacity-50 cursor-not-allowed' : ''}">
          <div>
            <!-- Image / Monogram Thumbnail -->
            <div class="relative w-full aspect-square rounded-xl bg-slate-900 border border-slate-800 overflow-hidden mb-3 flex items-center justify-center">
              ${item.image ? `<img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">` : `
                <div class="font-serif font-bold text-2xl text-amber-400 group-hover:scale-110 transition duration-300">
                  ${item.brand ? item.brand.charAt(0) : 'III'}
                </div>
              `}
              
              <!-- Multi-angle badge -->
              ${hasMultiImages ? `
                <span class="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-black/75 text-amber-300 border border-amber-500/40 text-[9px] font-bold flex items-center gap-1">
                  <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                  ${item.images.length}
                </span>
              ` : ''}

              <!-- High Contrast Stock Badges (Highly readable in both Dark and Light modes) -->
              ${isOutOfStock ? `
                <span class="pos-stock-badge pos-stock-badge-out">${window.III_I18n?.formatStockStatus(0) || 'Sold Out'}</span>
              ` : isLowStock ? `
                <span class="pos-stock-badge pos-stock-badge-low">${window.III_I18n?.formatStockStatus(item.quantity, lowThreshold) || `⚠️ ${item.quantity} left`}</span>
              ` : `
                <span class="pos-stock-badge pos-stock-badge-normal">${window.III_I18n?.formatStockStatus(item.quantity, lowThreshold) || `${item.quantity} in stock`}</span>
              `}

              <!-- Color Dot -->
              ${item.colorHex ? `
                <span class="absolute bottom-2 left-2 w-3.5 h-3.5 rounded-full border border-white/30 shadow-md" style="background-color: ${item.colorHex}" title="${item.colorName || ''}"></span>
              ` : ''}
            </div>

            <!-- Brand & Title -->
            <div class="text-[10px] font-bold uppercase tracking-wider text-amber-400 truncate">${item.brand || 'Boutique'}</div>
            <div class="font-bold text-slate-100 text-sm mt-0.5 line-clamp-2 leading-tight group-hover:text-blue-300 transition">${item.name}</div>
            
            <!-- Specs Pill -->
            <div class="flex items-center gap-1.5 mt-2 flex-wrap text-[11px] text-slate-400">
              <span class="bg-slate-900 px-2 py-0.5 rounded-md border border-slate-800 font-medium">${window.III_I18n ? window.III_I18n.formatCategory(item.category) : item.category}</span>
              <span class="bg-slate-900 px-2 py-0.5 rounded-md border border-slate-800 font-medium">${sizeDisplay}</span>
            </div>
          </div>

          <!-- Price & Action -->
          <div class="mt-3.5 pt-2.5 border-t border-slate-800 flex items-center justify-between">
            <div>
              <div class="text-[10px] text-slate-400 uppercase font-semibold">${isWholesale ? (window.III_I18n?.t('stock_wholesale_price') || 'Wholesale Price') : (window.III_I18n?.t('stock_retail_price') || 'Retail Price')}</div>
              <div class="text-sm sm:text-base font-black text-slate-100 privacy-sensitive">
                ${state.formatMoney(activePrice)}
              </div>
            </div>
            <button class="w-8 h-8 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/40 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"/></svg>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  async openCheckout(itemId) {
    const item = this.stockList.find(i => i.id === itemId);
    if (!item) return;

    this.selectedItem = item;
    const isWholesale = window.III_State.salesMode === 'wholesale';
    const minPrice = isWholesale ? (item.minWholesalePrice || item.buyingPrice * 1.3) : item.minRetailPrice;

    // Populate Modal Elements
    document.getElementById('checkout-item-name').textContent = item.name;
    document.getElementById('checkout-item-brand').textContent = item.brand || 'Boutique Atelier';
    document.getElementById('checkout-item-size').textContent = `${item.sizeLetter || ''} ${item.sizeNumeric || ''}`.trim();
    document.getElementById('checkout-item-color').textContent = item.colorName || 'Default Tone';
    document.getElementById('checkout-item-stock-count').textContent = `${item.quantity} available`;
    document.getElementById('checkout-min-price-info').textContent = `Min ${isWholesale ? 'Wholesale' : 'Retail'}: ${window.III_State.formatMoney(minPrice)}`;

    document.getElementById('checkout-qty-input').value = 1;
    document.getElementById('checkout-price-input').value = minPrice;

    // Multi-image gallery carousel in checkout
    const galleryContainer = document.getElementById('checkout-image-gallery');
    const thumbnailsContainer = document.getElementById('checkout-gallery-thumbnails');
    const allImages = (item.images && item.images.length > 0) ? item.images : (item.image ? [item.image] : []);

    if (galleryContainer && thumbnailsContainer) {
      if (allImages.length > 1) {
        galleryContainer.classList.remove('hidden');
        thumbnailsContainer.innerHTML = allImages.map((imgSrc, idx) => `
          <div class="cursor-pointer shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 ${idx === 0 ? 'border-amber-400' : 'border-slate-800'} hover:border-blue-400 transition" onclick="
            document.querySelectorAll('#checkout-gallery-thumbnails > div').forEach(d => d.classList.replace('border-amber-400', 'border-slate-800'));
            this.classList.replace('border-slate-800', 'border-amber-400');
          ">
            <img src="${imgSrc}" class="w-full h-full object-cover" alt="Angle ${idx + 1}">
          </div>
        `).join('');
      } else {
        galleryContainer.classList.add('hidden');
      }
    }

    // Reset Debt Toggle
    const debtToggle = document.getElementById('checkout-debt-toggle');
    const debtFields = document.getElementById('checkout-debt-fields');
    if (debtToggle) debtToggle.checked = false;
    if (debtFields) debtFields.classList.add('hidden');

    this.recalculateCheckout();

    const modal = document.getElementById('checkout-modal');
    modal.classList.remove('modal-hidden');
  }

  recalculateCheckout() {
    if (!this.selectedItem) return;

    const qty = parseInt(document.getElementById('checkout-qty-input').value, 10) || 1;
    const unitPrice = parseFloat(document.getElementById('checkout-price-input').value) || 0;
    const isWholesale = window.III_State.salesMode === 'wholesale';
    const minRequiredPrice = isWholesale ? (this.selectedItem.minWholesalePrice || this.selectedItem.buyingPrice * 1.3) : this.selectedItem.minRetailPrice;

    const warningEl = document.getElementById('checkout-price-warning');
    if (unitPrice < minRequiredPrice) {
      warningEl.textContent = `⚠️ Below minimum authorized price (${window.III_State.formatMoney(minRequiredPrice)})`;
      warningEl.classList.remove('hidden');
    } else {
      warningEl.classList.add('hidden');
    }

    const total = qty * unitPrice;
    const totalCost = qty * (this.selectedItem.buyingPrice || 0);
    const profit = total - totalCost;

    const totalDisplay = document.getElementById('checkout-summary-total');
    const profitDisplay = document.getElementById('checkout-summary-profit');

    if (totalDisplay) totalDisplay.textContent = window.III_State.formatMoney(total);
    if (profitDisplay) {
      profitDisplay.textContent = `+${window.III_State.formatMoney(profit)} Projected Margin`;
      profitDisplay.className = `text-xs font-bold ${profit >= 0 ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-rose-400 bg-rose-500/10 border-rose-500/20'} px-3 py-1.5 rounded-xl border`;
    }

    // Debt Remaining calculation
    const isDebt = document.getElementById('checkout-debt-toggle')?.checked;
    if (isDebt) {
      const advance = parseFloat(document.getElementById('checkout-debt-advance').value) || 0;
      const remaining = Math.max(0, total - advance);
      const balanceEl = document.getElementById('checkout-debt-balance-display');
      if (balanceEl) balanceEl.textContent = window.III_State.formatMoney(remaining);
    }
  }

  closeCheckoutModal() {
    const modal = document.getElementById('checkout-modal');
    if (modal) modal.classList.add('modal-hidden');
    this.selectedItem = null;
  }

  async handleCompleteSale() {
    if (!this.selectedItem) return;

    const qty = parseInt(document.getElementById('checkout-qty-input').value, 10) || 1;
    const unitPrice = parseFloat(document.getElementById('checkout-price-input').value) || 0;
    const isWholesale = window.III_State.salesMode === 'wholesale';
    const minRequiredPrice = isWholesale ? (this.selectedItem.minWholesalePrice || this.selectedItem.buyingPrice * 1.3) : this.selectedItem.minRetailPrice;

    if (qty > this.selectedItem.quantity) {
      window.III_State.showToast(`Insufficient stock (${this.selectedItem.quantity} available)`, 'error');
      return;
    }

    // Strict minimum price check
    if (unitPrice < minRequiredPrice) {
      const override = await window.III_Auth.promptPinModal({
        title: 'Price Override Authorization',
        subtitle: `Price is below minimum ${window.III_State.formatMoney(minRequiredPrice)}. Master Admin PIN required.`,
        requireAdmin: true
      });

      if (!override) {
        window.III_State.showToast('Transaction cancelled: Price below minimum threshold', 'warning');
        return;
      }
    }

    const isDebt = document.getElementById('checkout-debt-toggle')?.checked;
    let debtDetails = null;

    if (isDebt) {
      const clientName = document.getElementById('checkout-client-name').value.trim();
      const clientPhone = document.getElementById('checkout-client-phone').value.trim();
      const dueDate = document.getElementById('checkout-debt-duedate').value;
      const advance = parseFloat(document.getElementById('checkout-debt-advance').value) || 0;

      if (!clientName || !clientPhone) {
        window.III_State.showToast('Please enter Client Name and Phone number for credit sale', 'warning');
        return;
      }

      const total = qty * unitPrice;
      debtDetails = {
        clientName,
        phone: clientPhone,
        dueDate: dueDate || '',
        amountPaid: advance,
        remainingBalance: Math.max(0, total - advance),
        payments: advance > 0 ? [{
          amount: advance,
          date: new Date().toISOString(),
          paymentMethod: this.activePaymentMethod,
          note: 'Initial deposit'
        }] : []
      };
    }

    const operator = window.III_DB.getCurrentOperator();
    const trueLandedCost = window.III_DB.calculateTrueLandedCost(this.selectedItem);
    const totalAmount = qty * unitPrice;
    const totalCost = qty * trueLandedCost;
    const totalProfit = totalAmount - totalCost;

    const receiptNo = `III-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`;

    const newSale = {
      receiptNo,
      itemId: this.selectedItem.id,
      itemName: this.selectedItem.name,
      brand: this.selectedItem.brand,
      category: this.selectedItem.category,
      size: `${this.selectedItem.sizeLetter || ''} ${this.selectedItem.sizeNumeric || ''}`.trim(),
      color: this.selectedItem.colorName || '',
      quantity: qty,
      mode: isWholesale ? 'wholesale' : 'retail',
      unitPrice,
      totalAmount,
      unitCost: trueLandedCost,
      trueLandedCost: trueLandedCost,
      totalCost,
      totalProfit,
      paymentMethod: this.activePaymentMethod,
      isDebt: !!isDebt,
      debtDetails,
      createdByStaffName: operator.name,
      createdById: operator.id,
      role: operator.role,
      timestamp: Date.now(),
      createdAt: new Date().toISOString()
    };

    const db = window.III_DB;
    await db.saveSale(newSale);

    // Deduct stock
    this.selectedItem.quantity -= qty;
    await db.saveStockItem(this.selectedItem);

    // Audit log with full accountability
    await db.logAudit('Sale Completed', { 
      receiptNo, 
      itemName: newSale.itemName, 
      totalAmount, 
      operator: operator.name, 
      role: operator.role 
    });

    // Close checkout modal
    this.closeCheckoutModal();

    // Trigger Animated Success Overlay
    this.showSaleSuccessAnimation(newSale);
  }

  showSaleSuccessAnimation(sale) {
    const overlay = document.getElementById('checkout-success-overlay');
    if (overlay) {
      overlay.classList.remove('hidden');
      overlay.classList.add('flex');

      setTimeout(() => {
        overlay.classList.add('hidden');
        overlay.classList.remove('flex');
        // Open receipt modal
        this.openReceiptModal(sale);
        window.III_State.emit('saleCompleted', sale);
        window.III_State.emit('stockUpdated');
        window.III_State.showToast(`Sale #${sale.receiptNo} recorded in RWF!`, 'success');
      }, 1100);
    } else {
      this.openReceiptModal(sale);
      window.III_State.emit('saleCompleted', sale);
      window.III_State.emit('stockUpdated');
    }
  }

  openReceiptModal(sale) {
    const container = document.getElementById('receipt-printable');
    const modal = document.getElementById('receipt-modal');
    const state = window.III_State;

    if (!container || !modal) return;

    const config = state.storeConfig || {
      storeName: 'III INVENTORY KIGALI',
      phone: '+250 788 000 111'
    };

    const staffName = sale.createdByStaffName || sale.createdByName || 'Master Admin';
    const isRw = window.III_I18n?.currentLang === 'rw';

    container.innerHTML = `
      <!-- Receipt Header -->
      <div class="text-center pb-3 border-b border-slate-800">
        <div class="font-serif font-black text-xl text-amber-400 tracking-widest uppercase">${config.storeName || 'III INVENTORY KIGALI'}</div>
        <div class="text-[11px] text-slate-400 mt-0.5">${isRw ? "Ububiko bw'Imyenda n'Ubudozi Mpuzamahanga" : "Haute Retail & Satorial Suite"}</div>
        <div class="text-[10px] text-slate-500">Tel: ${config.phone || '+250 788 000 111'} &bull; Kigali, Rwanda</div>
      </div>

      <div class="py-3 border-b border-slate-800 text-xs space-y-1">
        <div class="flex justify-between">
          <span class="text-slate-400">${isRw ? 'Inyemezabwishyu No:' : 'Receipt No:'}</span>
          <span class="font-mono font-bold text-slate-100">${sale.receiptNo}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-slate-400">${isRw ? "Itariki n'Isaha:" : 'Date:'}</span>
          <span class="text-slate-200">${new Date(sale.timestamp).toLocaleString()}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-slate-400">${isRw ? 'Uburyo bwo Kwishyura:' : 'Mode / Channel:'}</span>
          <span class="text-slate-200 uppercase font-semibold">${sale.mode} &bull; ${window.III_I18n ? window.III_I18n.formatPaymentMethod(sale.paymentMethod) : sale.paymentMethod}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-slate-400">${isRw ? 'Yakirijwe na:' : 'Served By:'}</span>
          <span class="text-amber-300 font-bold">${staffName}</span>
        </div>
        ${sale.isDebt ? `
          <div class="flex justify-between text-amber-400 font-semibold">
            <span>${isRw ? 'Umukiriya (Umwenda):' : 'Client (Credit):'}</span>
            <span>${sale.debtDetails.clientName}</span>
          </div>
        ` : ''}
      </div>

      <!-- Itemized Line -->
      <div class="py-3 border-b border-slate-800">
        <div class="text-xs font-bold text-slate-100">${sale.itemName}</div>
        <div class="text-[11px] text-slate-400">${sale.brand} &bull; ${sale.size || 'Standard'} &bull; ${sale.color || ''}</div>
        <div class="flex justify-between text-xs mt-1">
          <span class="text-slate-400">${sale.quantity}x @ ${state.formatMoney(sale.unitPrice)}</span>
          <span class="font-bold text-slate-100">${state.formatMoney(sale.totalAmount)}</span>
        </div>
      </div>

      <!-- Totals -->
      <div class="py-3 text-xs space-y-1.5">
        <div class="flex justify-between text-sm font-black text-slate-100">
          <span>${isRw ? 'AYISHYUWE YOSE:' : 'GRAND TOTAL:'}</span>
          <span class="text-amber-400">${state.formatMoney(sale.totalAmount)}</span>
        </div>

        ${sale.isDebt ? `
          <div class="flex justify-between text-slate-300">
            <span>${isRw ? 'Ayatanzwe Mbere:' : 'Amount Paid:'}</span>
            <span>${state.formatMoney(sale.debtDetails.amountPaid)}</span>
          </div>
          <div class="flex justify-between font-bold text-rose-400">
            <span>${isRw ? 'Asigaye Kwishyurwa:' : 'Balance Due:'}</span>
            <span>${state.formatMoney(sale.debtDetails.remainingBalance)}</span>
          </div>
          <div class="flex justify-between text-[11px] text-slate-400">
            <span>${isRw ? 'Itariki yo Kwishyura:' : 'Due Date:'}</span>
            <span>${sale.debtDetails.dueDate || (isRw ? 'Igihe cyose' : 'Flexible')}</span>
          </div>
        ` : `
          <div class="flex justify-between text-slate-400">
            <span>${isRw ? 'Imiterere:' : 'Status:'}</span>
            <span class="text-emerald-400 font-bold">${isRw ? 'YISHYUWE YOSE' : 'PAID IN FULL'}</span>
          </div>
        `}
      </div>

      <div class="text-center pt-2 text-[10px] text-slate-500 font-serif">
        ${isRw ? 'MURAKOZE GUHITAMO III INVENTORY KIGALI &bull; TWISHIMIYE KUBAKORERA' : 'THANK YOU FOR YOUR PATRONAGE &bull; III INVENTORY'}
      </div>
    `;

    // WhatsApp Receipt Link
    const waBtn = document.getElementById('btn-share-receipt-whatsapp');
    if (waBtn) {
      const phone = (sale.isDebt && sale.debtDetails?.phone) ? sale.debtDetails.phone.replace(/[^0-9]/g, '') : '';
      const text = isRw ? encodeURIComponent(
        `*${config.storeName} - INYEMEZABWISHYU Y'ICURUZA*\n` +
        `Inyemezabwishyu #: ${sale.receiptNo}\n` +
        `Igicuruzwa: ${sale.itemName} (${sale.quantity}x)\n` +
        `Yose Hamwe: ${state.formatMoney(sale.totalAmount)}\n` +
        `Yakirijwe na: ${staffName}\n` +
        `${sale.isDebt ? `Ayishyuweho: ${state.formatMoney(sale.debtDetails.amountPaid)}\nAsigaye: ${state.formatMoney(sale.debtDetails.remainingBalance)}\n` : 'Imiterere: YISHYUWE YOSE\n'}` +
        `Itariki: ${new Date(sale.timestamp).toLocaleDateString()}\nMurakoze cyane kubana natwe!`
      ) : encodeURIComponent(
        `*${config.storeName} - DIGITAL RECEIPT*\n` +
        `Receipt #: ${sale.receiptNo}\n` +
        `Item: ${sale.itemName} (${sale.quantity}x)\n` +
        `Total: ${state.formatMoney(sale.totalAmount)}\n` +
        `Served by: ${staffName}\n` +
        `${sale.isDebt ? `Paid: ${state.formatMoney(sale.debtDetails.amountPaid)}\nBalance: ${state.formatMoney(sale.debtDetails.remainingBalance)}\n` : 'Status: PAID IN FULL\n'}` +
        `Date: ${new Date(sale.timestamp).toLocaleDateString()}\nThank you!`
      );
      waBtn.href = phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
    }

    modal.classList.remove('modal-hidden');
  }

  async showRecentSales() {
    const modal = document.getElementById('recent-sales-modal');
    const container = document.getElementById('recent-sales-list-container');
    if (!modal || !container) return;

    const db = window.III_DB;
    const sales = await db.getSales();
    const state = window.III_State;

    // Sort descending by timestamp / createdAt
    const sorted = (sales || []).sort((a, b) => {
      const timeA = new Date(a.timestamp || a.createdAt || 0).getTime();
      const timeB = new Date(b.timestamp || b.createdAt || 0).getTime();
      return timeB - timeA;
    });

    const recent5 = sorted.slice(0, 5);

    if (recent5.length === 0) {
      container.innerHTML = `
        <div class="py-10 text-center text-slate-500 text-xs">
          <div class="w-12 h-12 mx-auto mb-2 rounded-xl bg-slate-900 flex items-center justify-center text-slate-400">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          No sales recorded yet. Completed sales will appear here for audit and receipt re-issuance.
        </div>
      `;
    } else {
      container.innerHTML = recent5.map(sale => {
        const staffName = sale.createdByStaffName || sale.createdByName || (sale.createdById ? (sale.createdById === 'admin_master' ? 'Master Admin' : sale.createdById) : 'Floor Staff');
        const formattedDate = new Date(sale.timestamp || sale.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' });
        const isDebt = Boolean(sale.isDebt);
        const saleJson = JSON.stringify(sale).replace(/"/g, '&quot;');

        return `
          <div class="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-slate-700 transition">
            <div class="space-y-1 flex-1">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-mono text-xs font-bold text-amber-400">#${sale.receiptNo || 'REC'}</span>
                <span class="px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider ${isDebt ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'}">
                  ${isDebt ? 'Credit / Debt' : 'Paid in Full'}
                </span>
                <span class="text-[10px] text-slate-400 bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800">
                  ${sale.paymentMethod || 'Cash'}
                </span>
              </div>
              <div class="text-xs font-bold text-slate-100">${sale.itemName} (${sale.quantity}x)</div>
              <div class="text-[11px] text-slate-400 flex items-center gap-2 flex-wrap">
                <span>By: <strong class="text-amber-300 font-semibold">${staffName}</strong></span>
                <span>&bull;</span>
                <span>${formattedDate}</span>
              </div>
            </div>

            <div class="flex items-center sm:flex-col items-end justify-between w-full sm:w-auto gap-2">
              <div class="text-right">
                <div class="text-xs font-black text-slate-100 font-mono">${state.formatMoney(sale.totalAmount)}</div>
                ${isDebt ? `<div class="text-[10px] text-rose-400 font-semibold">Bal: ${state.formatMoney(sale.debtDetails?.remainingBalance || 0)}</div>` : ''}
              </div>
              <button onclick='window.III_Sales.openReceiptModal(${saleJson})' class="px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/40 text-xs font-bold transition flex items-center gap-1">
                <span>View Receipt</span>
              </button>
            </div>
          </div>
        `;
      }).join('');
    }

    modal.classList.remove('modal-hidden');
  }
}

window.III_Sales = new IIISales();
