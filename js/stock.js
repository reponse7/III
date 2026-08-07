/**
 * III Inventory - Stock & Apparel Catalog Module with Batches, Consignment Tracking & Financial Realization
 */
class IIIStock {
  constructor() {
    this.stockList = [];
    this.batchesList = [];
    this.salesList = [];
    this.activeStockView = 'catalog'; // 'catalog' | 'batches'
    this.selectedCategory = 'Jackets';
    this.selectedLetterSize = 'M';
    this.selectedNumericSize = '';
    this.selectedColorName = 'Noir Black';
    this.selectedColorHex = '#0B0D12';
    this.uploadedImages = ['', '', '']; // 3-angle photo slots (Front, Back, Fabric Detail)
    this.uploadedImageData = '';
    this.editingItemId = null;
    this.selectedBatchId = null;

    // Consignment Batch Multi-Item & Expense Intake State
    this.batchStagedItems = [];
    this.batchStagedExpenses = [];
    this.batchItemPhoto = '';
    this.batchSelectedCategory = 'Jackets';
    this.batchSelectedLetterSize = 'M';
    this.batchSelectedNumericSize = '';
    this.batchSelectedColorName = 'Noir Black';
    this.batchSelectedColorHex = '#0B0D12';
    this.batchUploadedImages = ['', '', ''];
    this.batchEditingId = null;
    this.batchEditingItemIndex = null;
  }

  async init() {
    this.bindEvents();
    await this.loadData();
  }

  bindEvents() {
    // 1. Stock Sub-view Switcher (Catalog vs Batches)
    const btnViewCatalog = document.getElementById('btn-stock-view-catalog');
    const btnViewBatches = document.getElementById('btn-stock-view-batches');
    const catalogContainer = document.getElementById('stock-catalog-section');
    const batchesContainer = document.getElementById('stock-batches-section');

    if (btnViewCatalog && btnViewBatches) {
      btnViewCatalog.addEventListener('click', () => {
        this.activeStockView = 'catalog';
        btnViewCatalog.classList.add('bg-blue-600', 'text-white', 'font-bold');
        btnViewCatalog.classList.remove('bg-slate-900', 'text-slate-400');
        btnViewBatches.classList.remove('bg-blue-600', 'text-white', 'font-bold');
        btnViewBatches.classList.add('bg-slate-900', 'text-slate-400');
        if (catalogContainer) catalogContainer.classList.remove('hidden');
        if (batchesContainer) batchesContainer.classList.add('hidden');
        this.renderCatalog();
      });

      btnViewBatches.addEventListener('click', () => {
        this.activeStockView = 'batches';
        btnViewBatches.classList.add('bg-blue-600', 'text-white', 'font-bold');
        btnViewBatches.classList.remove('bg-slate-900', 'text-slate-400');
        btnViewCatalog.classList.remove('bg-blue-600', 'text-white', 'font-bold');
        btnViewCatalog.classList.add('bg-slate-900', 'text-slate-400');
        if (catalogContainer) catalogContainer.classList.add('hidden');
        if (batchesContainer) batchesContainer.classList.remove('hidden');
        this.renderBatches();
      });
    }

    // 2. Batch Modal Handlers
    const btnCreateBatch = document.getElementById('btn-create-batch') || document.getElementById('btn-open-create-batch');
    if (btnCreateBatch) {
      btnCreateBatch.addEventListener('click', () => this.openCreateBatchModal());
    }

    const btnCloseBatchModal = document.getElementById('btn-close-batch-create-modal') || document.getElementById('btn-close-batch-modal');
    if (btnCloseBatchModal) {
      btnCloseBatchModal.addEventListener('click', () => {
        document.getElementById('batch-create-modal')?.classList.add('modal-hidden');
      });
    }

    const btnCancelBatch = document.getElementById('btn-cancel-batch-create');
    if (btnCancelBatch) {
      btnCancelBatch.addEventListener('click', () => {
        document.getElementById('batch-create-modal')?.classList.add('modal-hidden');
      });
    }

    const formBatch = document.getElementById('form-create-batch');
    if (formBatch) {
      formBatch.addEventListener('submit', (e) => this.handleSaveBatch(e));
    }

    const btnCloseBatchDetail = document.getElementById('btn-close-batch-detail-modal');
    if (btnCloseBatchDetail) {
      btnCloseBatchDetail.addEventListener('click', () => {
        document.getElementById('batch-detail-modal')?.classList.add('modal-hidden');
        this.selectedBatchId = null;
      });
    }

    const btnSubmitBatchExp = document.getElementById('btn-submit-batch-expense');
    if (btnSubmitBatchExp) {
      btnSubmitBatchExp.addEventListener('click', () => this.handleAddBatchExpense());
    }

    const btnEditBatchFromDetail = document.getElementById('btn-edit-batch-from-detail');
    if (btnEditBatchFromDetail) {
      btnEditBatchFromDetail.addEventListener('click', () => {
        if (this.selectedBatchId) {
          document.getElementById('batch-detail-modal')?.classList.add('modal-hidden');
          this.openEditBatchModal(this.selectedBatchId);
        }
      });
    }

    // Dynamic Consignment Intake Hub Buttons
    const btnAddBatchExp = document.getElementById('btn-batch-add-expense-item');
    if (btnAddBatchExp) {
      btnAddBatchExp.addEventListener('click', () => this.addStagedExpense());
    }

    const btnAddBatchGarmentRow = document.getElementById('btn-batch-add-garment-row');
    if (btnAddBatchGarmentRow) {
      btnAddBatchGarmentRow.addEventListener('click', () => this.addStagedGarment());
    }

    // Unified Batch Category Chips
    document.querySelectorAll('.batch-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.batch-cat-btn').forEach(b => {
          b.classList.remove('active-category-chip', 'border-blue-500', 'bg-blue-600/20', 'text-blue-300', 'font-bold');
          b.classList.add('border-slate-800', 'bg-slate-900/60', 'text-slate-400');
        });
        btn.classList.add('active-category-chip');
        btn.classList.remove('border-slate-800', 'bg-slate-900/60', 'text-slate-400');
        this.batchSelectedCategory = btn.dataset.category || 'Jackets';
      });
    });

    // Unified Batch Brand Chips
    document.querySelectorAll('.batch-brand-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const brandInput = document.getElementById('batch-item-brand');
        if (brandInput) {
          brandInput.value = chip.dataset.brand;
        }
      });
    });

    // Unified Batch Letter Sizing (Mutually Exclusive from Numeric Sizing)
    const batchCustomNumInput = document.getElementById('batch-item-custom-size-num');
    document.querySelectorAll('.batch-size-letter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        // Clear numeric sizing
        document.querySelectorAll('.batch-size-num-btn').forEach(b => {
          b.classList.remove('active-size-chip', 'bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
          b.classList.add('bg-slate-900', 'text-slate-400', 'border-slate-800');
        });
        if (batchCustomNumInput) batchCustomNumInput.value = '';
        this.batchSelectedNumericSize = '';

        document.querySelectorAll('.batch-size-letter-btn').forEach(b => {
          b.classList.remove('active-size-chip', 'bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
          b.classList.add('bg-slate-900', 'text-slate-400', 'border-slate-800');
        });
        btn.classList.add('active-size-chip');
        btn.classList.remove('bg-slate-900', 'text-slate-400', 'border-slate-800');
        this.batchSelectedLetterSize = btn.dataset.size || 'M';
      });
    });

    // Unified Batch Numeric Sizing (Mutually Exclusive from Letter Sizing)
    document.querySelectorAll('.batch-size-num-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        // Clear letter sizing
        document.querySelectorAll('.batch-size-letter-btn').forEach(b => {
          b.classList.remove('active-size-chip', 'bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
          b.classList.add('bg-slate-900', 'text-slate-400', 'border-slate-800');
        });
        this.batchSelectedLetterSize = '';

        if (batchCustomNumInput) batchCustomNumInput.value = '';
        if (this.batchSelectedNumericSize === btn.dataset.size) {
          this.batchSelectedNumericSize = '';
          btn.classList.remove('active-size-chip', 'bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
          btn.classList.add('bg-slate-900', 'text-slate-400', 'border-slate-800');
        } else {
          document.querySelectorAll('.batch-size-num-btn').forEach(b => {
            b.classList.remove('active-size-chip', 'bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
            b.classList.add('bg-slate-900', 'text-slate-400', 'border-slate-800');
          });
          btn.classList.add('active-size-chip');
          btn.classList.remove('bg-slate-900', 'text-slate-400', 'border-slate-800');
          this.batchSelectedNumericSize = btn.dataset.size || '';
        }
      });
    });

    if (batchCustomNumInput) {
      batchCustomNumInput.addEventListener('input', () => {
        const val = batchCustomNumInput.value.trim();
        if (val) {
          // Clear letter sizing
          document.querySelectorAll('.batch-size-letter-btn').forEach(b => {
            b.classList.remove('bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
            b.classList.add('bg-slate-900', 'text-slate-400', 'border-slate-800');
          });
          this.batchSelectedLetterSize = '';

          document.querySelectorAll('.batch-size-num-btn').forEach(b => {
            b.classList.remove('bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
            b.classList.add('bg-slate-900', 'text-slate-400', 'border-slate-800');
          });
          this.batchSelectedNumericSize = val;
        }
      });
    }

    // Unified Batch 16 Swatch Color Palette
    document.querySelectorAll('.batch-color-palette-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.batch-color-palette-btn').forEach(b => b.classList.remove('ring-2', 'ring-blue-500', 'scale-110'));
        btn.classList.add('ring-2', 'ring-blue-500', 'scale-110');

        this.batchSelectedColorName = btn.dataset.colorName || 'Noir Black';
        this.batchSelectedColorHex = btn.dataset.colorHex || '#0B0D12';

        const label = document.getElementById('batch-selected-color-label');
        if (label) label.textContent = this.batchSelectedColorName;
      });
    });

    // Unified Batch Multi-Angle 3-Slot Photo Uploaders (Gallery & Camera)
    [0, 1, 2].forEach(slotIdx => {
      const fileInput = document.getElementById(`batch-img-file-${slotIdx}`);
      const cameraInput = document.getElementById(`batch-camera-file-${slotIdx}`);
      const preview = document.getElementById(`batch-img-preview-${slotIdx}`);
      const placeholder = document.getElementById(`batch-img-placeholder-${slotIdx}`);
      const removeBtn = document.getElementById(`batch-img-remove-${slotIdx}`);

      const handleBatchImage = (file) => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const maxDim = 800;
            let width = img.width;
            let height = img.height;

            if (width > height && width > maxDim) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else if (height > maxDim) {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            const compressedData = canvas.toDataURL('image/jpeg', 0.82);
            this.batchUploadedImages[slotIdx] = compressedData;

            if (preview) {
              preview.src = compressedData;
              preview.classList.remove('hidden');
            }
            if (placeholder) placeholder.classList.add('hidden');
            if (removeBtn) {
              removeBtn.classList.remove('hidden');
              removeBtn.classList.add('flex');
            }
          };
          img.src = event.target.result;
        };
        reader.readAsDataURL(file);
      };

      if (fileInput) fileInput.addEventListener('change', (e) => handleBatchImage(e.target.files && e.target.files[0]));
      if (cameraInput) cameraInput.addEventListener('change', (e) => handleBatchImage(e.target.files && e.target.files[0]));

      if (removeBtn) {
        removeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.batchUploadedImages[slotIdx] = '';
          if (fileInput) fileInput.value = '';
          if (cameraInput) cameraInput.value = '';
          if (preview) {
            preview.src = '';
            preview.classList.add('hidden');
          }
          if (placeholder) placeholder.classList.remove('hidden');
          removeBtn.classList.add('hidden');
          removeBtn.classList.remove('flex');
        });
      }
    });

    // 1-Click Apply AI Pricing Recommendations for Batch Staging
    const btnBatchRecRetail = document.getElementById('btn-batch-apply-rec-retail');
    if (btnBatchRecRetail) {
      btnBatchRecRetail.addEventListener('click', () => {
        const cost = parseFloat(document.getElementById('batch-item-cost')?.value) || 0;
        const totalExp = this.batchStagedExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
        const totalStagedUnits = this.batchStagedItems.reduce((sum, i) => sum + Number(i.quantity || 0), 0);
        const qty = parseInt(document.getElementById('batch-item-qty')?.value, 10) || 1;
        const allUnits = Math.max(1, totalStagedUnits + (cost > 0 ? qty : 0));
        const overheadPerUnit = totalExp > 0 ? Math.round(totalExp / allUnits) : 0;
        const trueCost = cost + overheadPerUnit;
        const recRetail = Math.round(trueCost * 1.5);
        const retailInput = document.getElementById('batch-item-retail');
        if (retailInput) {
          retailInput.value = recRetail;
          this.updateBatchItemCalculations();
          window.III_State.showToast(`Applied optimal retail price: ${window.III_State.formatMoney(recRetail)}`, 'success', 2000);
        }
      });
    }

    const btnBatchRecWs = document.getElementById('btn-batch-apply-rec-ws');
    if (btnBatchRecWs) {
      btnBatchRecWs.addEventListener('click', () => {
        const cost = parseFloat(document.getElementById('batch-item-cost')?.value) || 0;
        const totalExp = this.batchStagedExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
        const totalStagedUnits = this.batchStagedItems.reduce((sum, i) => sum + Number(i.quantity || 0), 0);
        const qty = parseInt(document.getElementById('batch-item-qty')?.value, 10) || 1;
        const allUnits = Math.max(1, totalStagedUnits + (cost > 0 ? qty : 0));
        const overheadPerUnit = totalExp > 0 ? Math.round(totalExp / allUnits) : 0;
        const trueCost = cost + overheadPerUnit;
        const recWs = Math.round(trueCost * 1.25);
        const wsInput = document.getElementById('batch-item-wholesale');
        if (wsInput) {
          wsInput.value = recWs;
          this.updateBatchItemCalculations();
          window.III_State.showToast(`Applied optimal wholesale price: ${window.III_State.formatMoney(recWs)}`, 'success', 2000);
        }
      });
    }

    // Real-Time Dynamic Pricing & Loss Prevention Listeners
    ['batch-item-cost', 'batch-item-wholesale', 'batch-item-retail', 'batch-item-qty'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => this.updateBatchItemCalculations());
      }
    });

    const btnAddGarmentToBatch = document.getElementById('btn-batch-add-garment');
    if (btnAddGarmentToBatch) {
      btnAddGarmentToBatch.addEventListener('click', () => {
        document.getElementById('batch-detail-modal')?.classList.add('modal-hidden');
        window.III_App.switchTab('stock');
        document.getElementById('btn-stock-view-catalog')?.click();
        const batchSelect = document.getElementById('stock-batch-id');
        if (batchSelect && this.selectedBatchId) {
          batchSelect.value = this.selectedBatchId;
        }
      });
    }

    // 3. Batch Filter Dropdown in Catalog
    const batchFilterSelect = document.getElementById('stock-batch-filter');
    if (batchFilterSelect) {
      batchFilterSelect.addEventListener('change', (e) => {
        window.III_State.activeBatchFilter = e.target.value;
        this.renderCatalog();
      });
    }

    // 4. Fashion Category Selector Chips
    document.querySelectorAll('.apparel-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.apparel-cat-btn').forEach(b => {
          b.classList.remove('active-category-chip', 'border-blue-500', 'bg-blue-600/20', 'text-blue-300', 'font-bold');
          b.classList.add('border-slate-800', 'bg-slate-900/60', 'text-slate-400');
        });
        btn.classList.add('active-category-chip');
        btn.classList.remove('border-slate-800', 'bg-slate-900/60', 'text-slate-400');

        this.selectedCategory = btn.dataset.category || 'Jackets';
      });
    });

    // 5. Atelier Brand Suggestion Chips
    document.querySelectorAll('.brand-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const brandInput = document.getElementById('stock-brand');
        if (brandInput) {
          brandInput.value = chip.dataset.brand;
        }
      });
    });

    // 6. Letter Sizing Chips (XS to 4XL & Free Size - Mutually Exclusive from Numeric Sizing)
    const customNumInput = document.getElementById('stock-custom-size-num');
    document.querySelectorAll('.size-letter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        // Clear numeric sizing
        document.querySelectorAll('.size-num-btn').forEach(b => {
          b.classList.remove('active-size-chip', 'bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
          b.classList.add('bg-slate-900/80', 'text-slate-400', 'border-slate-800');
        });
        if (customNumInput) customNumInput.value = '';
        this.selectedNumericSize = '';

        document.querySelectorAll('.size-letter-btn').forEach(b => {
          b.classList.remove('active-size-chip', 'bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
          b.classList.add('bg-slate-900/80', 'text-slate-400', 'border-slate-800');
        });
        btn.classList.add('active-size-chip');
        btn.classList.remove('bg-slate-900/80', 'text-slate-400', 'border-slate-800');

        this.selectedLetterSize = btn.dataset.size || 'M';
      });
    });

    // 7. Numeric Sizing Chips (28 to 64 - Mutually Exclusive from Letter Sizing)
    document.querySelectorAll('.size-num-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        // Clear letter sizing
        document.querySelectorAll('.size-letter-btn').forEach(b => {
          b.classList.remove('active-size-chip', 'bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
          b.classList.add('bg-slate-900/80', 'text-slate-400', 'border-slate-800');
        });
        this.selectedLetterSize = '';

        if (customNumInput) customNumInput.value = '';
        if (this.selectedNumericSize === btn.dataset.size) {
          this.selectedNumericSize = '';
          btn.classList.remove('active-size-chip', 'bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
          btn.classList.add('bg-slate-900/80', 'text-slate-400', 'border-slate-800');
        } else {
          document.querySelectorAll('.size-num-btn').forEach(b => {
            b.classList.remove('active-size-chip', 'bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
            b.classList.add('bg-slate-900/80', 'text-slate-400', 'border-slate-800');
          });
          btn.classList.add('active-size-chip');
          btn.classList.remove('bg-slate-900/80', 'text-slate-400', 'border-slate-800');
          this.selectedNumericSize = btn.dataset.size || '';
        }
      });
    });

    if (customNumInput) {
      customNumInput.addEventListener('input', () => {
        const val = customNumInput.value.trim();
        if (val) {
          // Clear letter sizing
          document.querySelectorAll('.size-letter-btn').forEach(b => {
            b.classList.remove('bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
            b.classList.add('bg-slate-900/80', 'text-slate-400', 'border-slate-800');
          });
          this.selectedLetterSize = '';

          document.querySelectorAll('.size-num-btn').forEach(b => {
            b.classList.remove('bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
            b.classList.add('bg-slate-900/80', 'text-slate-400', 'border-slate-800');
          });
          this.selectedNumericSize = val;
        }
      });
    }

    // 8. Luxury Color Swatch Palette
    document.querySelectorAll('.color-palette-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.color-palette-btn').forEach(b => b.classList.remove('ring-2', 'ring-blue-500', 'scale-110'));
        btn.classList.add('ring-2', 'ring-blue-500', 'scale-110');

        this.selectedColorName = btn.dataset.colorName || 'Tone';
        this.selectedColorHex = btn.dataset.colorHex || '#ffffff';

        const label = document.getElementById('selected-color-label');
        if (label) label.textContent = this.selectedColorName;
      });
    });

    // 9. Multi-Angle 3-Slot Photo Uploaders (Gallery & Camera) with Compression
    [0, 1, 2].forEach(slotIdx => {
      const fileInput = document.getElementById(`stock-img-file-${slotIdx}`);
      const cameraInput = document.getElementById(`stock-camera-file-${slotIdx}`);
      const preview = document.getElementById(`stock-img-preview-${slotIdx}`);
      const placeholder = document.getElementById(`stock-img-placeholder-${slotIdx}`);
      const removeBtn = document.getElementById(`stock-img-remove-${slotIdx}`);

      const handleStockImage = (file) => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const maxDim = 800;
            let width = img.width;
            let height = img.height;

            if (width > height && width > maxDim) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else if (height > maxDim) {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            const compressedData = canvas.toDataURL('image/jpeg', 0.82);
            this.uploadedImages[slotIdx] = compressedData;

            if (preview) {
              preview.src = compressedData;
              preview.classList.remove('hidden');
            }
            if (placeholder) placeholder.classList.add('hidden');
            if (removeBtn) {
              removeBtn.classList.remove('hidden');
              removeBtn.classList.add('flex');
            }
          };
          img.src = event.target.result;
        };
        reader.readAsDataURL(file);
      };

      if (fileInput) fileInput.addEventListener('change', (e) => handleStockImage(e.target.files && e.target.files[0]));
      if (cameraInput) cameraInput.addEventListener('change', (e) => handleStockImage(e.target.files && e.target.files[0]));

      if (removeBtn) {
        removeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.uploadedImages[slotIdx] = '';
          if (fileInput) fileInput.value = '';
          if (cameraInput) cameraInput.value = '';
          if (preview) {
            preview.src = '';
            preview.classList.add('hidden');
          }
          if (placeholder) placeholder.classList.remove('hidden');
          removeBtn.classList.add('hidden');
          removeBtn.classList.remove('flex');
        });
      }
    });

    // 10. Margin Projection Auto-Calculator
    const costInput = document.getElementById('stock-cost-price');
    const wholesaleInput = document.getElementById('stock-wholesale-price');
    const retailInput = document.getElementById('stock-retail-price');

    const updateMargins = () => {
      const cost = parseFloat(costInput?.value) || 0;
      const wholesale = parseFloat(wholesaleInput?.value) || 0;
      const retail = parseFloat(retailInput?.value) || 0;

      const wsMarginEl = document.getElementById('margin-calc-wholesale');
      const rtMarginEl = document.getElementById('margin-calc-retail');

      if (wsMarginEl) {
        if (cost > 0 && wholesale > 0) {
          const margin = Math.round(((wholesale - cost) / wholesale) * 100);
          wsMarginEl.textContent = `${margin}% margin`;
          wsMarginEl.className = `text-[10px] font-bold ${margin >= 15 ? 'text-emerald-400' : 'text-rose-400'}`;
        } else {
          wsMarginEl.textContent = 'Wholesale (Tier 2)';
          wsMarginEl.className = 'text-[10px] text-slate-400';
        }
      }

      if (rtMarginEl) {
        if (cost > 0 && retail > 0) {
          const margin = Math.round(((retail - cost) / retail) * 100);
          rtMarginEl.textContent = `${margin}% margin`;
          rtMarginEl.className = `text-[10px] font-bold ${margin >= 25 ? 'text-emerald-400' : 'text-rose-400'}`;
        } else {
          rtMarginEl.textContent = 'Retail (Standard)';
          rtMarginEl.className = 'text-[10px] text-slate-400';
        }
      }
    };

    if (costInput) costInput.addEventListener('input', updateMargins);
    if (wholesaleInput) wholesaleInput.addEventListener('input', updateMargins);
    if (retailInput) retailInput.addEventListener('input', updateMargins);

    // 11. Form Submission & Search
    const form = document.getElementById('form-add-stock');
    if (form) {
      form.addEventListener('submit', (e) => this.handleSaveStock(e));
    }

    const cancelEditBtn = document.getElementById('btn-cancel-stock-edit');
    if (cancelEditBtn) {
      cancelEditBtn.addEventListener('click', () => this.resetForm());
    }

    const searchInput = document.getElementById('stock-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', () => this.renderCatalog());
    }

    // 12. State Events
    window.III_State.on('stockUpdated', () => this.loadData());
    window.III_State.on('refreshAll', () => this.loadData());
  }

  async loadData() {
    const db = window.III_DB;
    this.stockList = await db.getStock();
    this.batchesList = await db.getBatches();
    this.salesList = await db.getSales();

    this.populateBatchDropdowns();
    this.renderCatalog();
    this.renderBatches();
  }

  populateBatchDropdowns() {
    const stockBatchSelect = document.getElementById('stock-batch-id');
    const filterBatchSelect = document.getElementById('stock-batch-filter');

    const optionsHtml = `
      <option value="">General Boutique Stock (No Batch)</option>
      ${this.batchesList.map(b => `
        <option value="${b.id}">${b.batchNumber} - ${b.supplierName} (${b.status || 'Active'})</option>
      `).join('')}
    `;

    if (stockBatchSelect) stockBatchSelect.innerHTML = optionsHtml;

    if (filterBatchSelect) {
      filterBatchSelect.innerHTML = `
        <option value="all">All Inventory Batches</option>
        <option value="none">Unassigned General Stock</option>
        ${this.batchesList.map(b => `
          <option value="${b.id}">${b.batchNumber} &bull; ${b.supplierName}</option>
        `).join('')}
      `;
      filterBatchSelect.value = window.III_State.activeBatchFilter || 'all';
    }
  }

  // =========================================================================
  // BATCH FINANCIAL ENGINE & DEEP LOSS-PREVENTION ANALYTICS
  // Per-Item True Landed Cost: TLC_i = buyingPrice_i + overhead_i
  // Overhead is proportional to item buying price, minimum 1 RWF so TLC > buyingPrice always.
  // =========================================================================
  calculateBatchFinancials(batch) {
    const batchItems = this.stockList.filter(item => item.batchId === batch.id);

    // Sum Batch Expenses (Freight, Customs, Shipping, Tailoring)
    let batchExpensesTotal = 0;
    (batch.expenses || []).forEach(exp => {
      batchExpensesTotal += Number(exp.amount || 0);
    });

    // Compute aggregate metrics and weighted cost base for proportional overhead
    let totalUnits = 0;
    let remainingUnits = 0;
    let garmentsProcurementCost = 0;
    let estimatedRetailRealization = 0;
    let estimatedWholesaleRealization = 0;
    let totalWeightedCostUnits = 0;

    batchItems.forEach(item => {
      const initial = Number(item.initialStock || item.initialQuantity || item.quantity || 0);
      const cost = Number(item.buyingPrice || 0);
      const retail = Number(item.minRetailPrice || 0);
      const wholesale = Number(item.minWholesalePrice || cost * 1.3);

      totalUnits += initial;
      remainingUnits += Number(item.quantity || 0);
      garmentsProcurementCost += (initial * cost);
      estimatedRetailRealization += (initial * retail);
      estimatedWholesaleRealization += (initial * wholesale);
      totalWeightedCostUnits += (initial * cost);
    });

    const unitsSold = Math.max(0, totalUnits - remainingUnits);
    const totalBatchInvestment = garmentsProcurementCost + batchExpensesTotal;

    // Per-item true landed cost: overhead distributed proportionally by item buying price.
    // If no weighted cost base, falls back to equal distribution.
    // TLC is ALWAYS STRICTLY GREATER than buyingPrice (minimum overhead: 1 RWF).
    const computeItemTrueCost = (item) => {
      const cost = Number(item.buyingPrice || 0);
      const initial = Number(item.initialStock || item.initialQuantity || item.quantity || 0);
      let overheadForItem = 0;
      if (batchExpensesTotal > 0 && totalWeightedCostUnits > 0 && initial > 0) {
        // Proportional: items with higher buying prices absorb more overhead
        const itemWeight = (cost * initial) / totalWeightedCostUnits;
        overheadForItem = (batchExpensesTotal * itemWeight) / initial;
      } else if (batchExpensesTotal > 0 && totalUnits > 0 && initial > 0) {
        // Fallback: equal distribution
        overheadForItem = batchExpensesTotal / totalUnits;
      }
      // Guarantee TLC is STRICTLY GREATER than buying price (minimum overhead = 1 RWF)
      overheadForItem = Math.max(1, Math.ceil(overheadForItem));
      return cost + overheadForItem;
    };

    // Aggregate overhead display (average overhead per unit)
    const overheadPerUnit = totalUnits > 0 ? Math.max(1, Math.round(batchExpensesTotal / totalUnits)) : 1;
    const safetyFloorPrice = totalUnits > 0 ? Math.round(totalBatchInvestment / totalUnits) : 0;

    // Actual revenue: only count collected money (exclude uncollected debt)
    let actualCollectedSales = 0;
    if (this.salesList && this.salesList.length > 0) {
      const batchItemIds = new Set(batchItems.map(i => i.id));
      this.salesList.forEach(sale => {
        const isDebt = sale.isDebt === true;
        const saleTotal = Number(sale.totalAmount || sale.total || 0);
        const collectedAmount = isDebt
          ? Number(sale.debtDetails?.collectedAmount || sale.debtDetails?.amountPaid || 0)
          : saleTotal;

        if (collectedAmount <= 0) return;
        const collectionRatio = saleTotal > 0 ? Math.min(1, collectedAmount / saleTotal) : (isDebt ? 0 : 1);

        (sale.items || []).forEach(si => {
          if (batchItemIds.has(si.id) || batchItemIds.has(si.stockId)) {
            const lineValue = Number(si.subtotal || (si.price * (si.quantity || 1)) || 0);
            actualCollectedSales += lineValue * collectionRatio;
          }
        });
      });
    }

    const realizedSalesRevenue = actualCollectedSales > 0
      ? actualCollectedSales
      : (totalUnits > 0 ? (unitsSold * (estimatedRetailRealization / totalUnits)) : 0);

    // Net realized profit uses per-item true cost for sold items
    let allocatedSoldCost = 0;
    batchItems.forEach(item => {
      const initial = Number(item.initialStock || item.initialQuantity || item.quantity || 0);
      const current = Number(item.quantity || 0);
      const itemSold = Math.max(0, initial - current);
      if (itemSold > 0) {
        allocatedSoldCost += itemSold * computeItemTrueCost(item);
      }
    });
    const netRealizedProfit = Math.round(realizedSalesRevenue - allocatedSoldCost);

    const avgRetailPerUnit = totalUnits > 0 ? (estimatedRetailRealization / totalUnits) : 0;
    const unsoldStockValuation = remainingUnits * avgRetailPerUnit;

    const projectedRetailProfit = Math.max(0, estimatedRetailRealization - totalBatchInvestment);
    const projectedRetailMargin = estimatedRetailRealization > 0
      ? ((projectedRetailProfit / estimatedRetailRealization) * 100)
      : 0;

    const projectedWholesaleProfit = Math.max(0, estimatedWholesaleRealization - totalBatchInvestment);
    const minGuaranteedProfit = projectedWholesaleProfit > 0
      ? Math.min(projectedRetailProfit, projectedWholesaleProfit)
      : projectedRetailProfit;

    const avgRetailPrice = totalUnits > 0 ? (estimatedRetailRealization / totalUnits) : 0;
    const breakevenUnits = avgRetailPrice > 0 ? Math.ceil(totalBatchInvestment / avgRetailPrice) : 0;
    const percentSold = totalUnits > 0 ? Math.round((unitsSold / totalUnits) * 100) : 0;

    const isRw = window.III_I18n?.currentLang === 'rw';
    let healthStatus = isRw
      ? `Inyungu: Ntabwo iri munsi ya +${window.III_State?.formatMoney(minGuaranteedProfit)}`
      : `Profit: Not less than +${window.III_State?.formatMoney(minGuaranteedProfit)}`;
    let healthColor = 'text-emerald-400 bg-emerald-500/20 border-emerald-500/30';

    if (percentSold >= 100 && totalUnits > 0) {
      healthStatus = isRw ? 'Byarangiye (Sold Out)' : 'Sold Out';
      healthColor = 'text-blue-400 bg-blue-500/20 border-blue-500/30';
    }

    return {
      batchItems,
      totalUnits,
      remainingUnits,
      unitsSold,
      garmentsProcurementCost,
      batchExpensesTotal,
      totalBatchInvestment,
      overheadPerUnit,
      safetyFloorPrice,
      realizedSalesRevenue: Math.round(realizedSalesRevenue),
      netRealizedProfit,
      unsoldStockValuation: Math.round(unsoldStockValuation),
      estimatedRetailRealization,
      estimatedWholesaleRealization,
      projectedRetailProfit,
      projectedWholesaleProfit,
      minGuaranteedProfit,
      projectedRetailMargin: Math.round(projectedRetailMargin),
      breakevenUnits,
      percentSold,
      healthStatus,
      healthColor,
      computeItemTrueCost  // expose for Deep Analysis rendering
    };
  }

  // =========================================================================
  // BATCH MANAGEMENT UI & CRUD
  // =========================================================================
  renderBatches() {
    const container = document.getElementById('stock-batches-container') || document.getElementById('batches-grid-container');
    const state = window.III_State;

    // Calculate Overall Batch KPIs across all batches
    let grandBatchCost = 0;
    let grandRealizedRev = 0;
    let grandRealizedProfit = 0;

    this.batchesList.forEach(batch => {
      const fin = this.calculateBatchFinancials(batch);
      grandBatchCost += fin.totalBatchInvestment;
      grandRealizedRev += fin.realizedSalesRevenue;
      grandRealizedProfit += fin.netRealizedProfit;
    });

    const kpiCostEl = document.getElementById('batch-kpi-total-cost');
    const kpiRevEl = document.getElementById('batch-kpi-realized-rev');
    const kpiProfitEl = document.getElementById('batch-kpi-net-profit');

    if (kpiCostEl) kpiCostEl.textContent = state.formatMoney(grandBatchCost);
    if (kpiRevEl) kpiRevEl.textContent = state.formatMoney(grandRealizedRev);
    if (kpiProfitEl) kpiProfitEl.textContent = `${grandRealizedProfit >= 0 ? '+' : ''}${state.formatMoney(grandRealizedProfit)}`;

    if (!container) return;

    if (this.batchesList.length === 0) {
      container.innerHTML = `
        <div class="col-span-full py-16 text-center glass-panel rounded-3xl p-8 border border-slate-800">
          <div class="w-16 h-16 mx-auto mb-3 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-3xl">
            📦
          </div>
          <h3 class="font-serif font-black text-lg text-slate-100 mb-1">No Consignment Batches Created Yet</h3>
          <p class="text-xs text-slate-400 max-w-md mx-auto mb-4">
            Organize imported lots, supplier shipments, and direct logistics costs to track exact realization margins and breakeven per batch in RWF.
          </p>
          <button onclick="window.III_Stock.openCreateBatchModal()" class="px-5 py-2.5 rounded-xl btn-gold text-xs font-bold shadow-lg">
            + Create First Consignment Batch
          </button>
        </div>
      `;
      return;
    }

    container.innerHTML = this.batchesList.map(batch => {
      const fin = this.calculateBatchFinancials(batch);
      const isComplete = fin.remainingUnits === 0 && fin.totalUnits > 0;

      return `
        <div class="glass-panel p-5 rounded-3xl flex flex-col justify-between border border-slate-800/80 hover:border-amber-500/50 transition shadow-xl group">
          <div>
            <!-- Batch Header -->
            <div class="flex items-center justify-between mb-3">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                ${batch.batchNumber}
              </span>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${fin.healthColor}">
                ${isComplete ? 'Sold Out' : fin.healthStatus}
              </span>
            </div>

            <h3 class="font-bold text-slate-100 text-base truncate group-hover:text-amber-300 transition mb-1">${batch.supplierName || 'Import Consignment'}</h3>
            <div class="text-xs text-slate-400 flex items-center justify-between mb-4">
              <span>Arrival: <strong class="text-slate-200">${batch.arrivalDate || 'Recently'}</strong></span>
              <span>Operator: <strong class="text-blue-400">${batch.createdByStaffName || 'Admin'}</strong></span>
            </div>

            <!-- Financial Realization Summary Box -->
            <div class="p-3 rounded-2xl bg-slate-900/90 border border-slate-800/80 space-y-2 mb-4">
              <div class="flex items-center justify-between text-xs">
                <span class="text-slate-400 font-medium">Total Lot Investment:</span>
                <span class="font-black text-rose-300 privacy-sensitive">${state.formatMoney(fin.totalBatchInvestment)}</span>
              </div>
              <div class="flex items-center justify-between text-xs">
                <span class="text-slate-400 font-medium">Overhead / Unit:</span>
                <span class="font-bold text-rose-400 font-mono">${state.formatMoney(fin.overheadPerUnit)}/pc</span>
              </div>
              <div class="flex items-center justify-between text-xs">
                <span class="text-slate-400 font-medium">Est. Retail Profit:</span>
                <span class="font-black text-emerald-400 privacy-sensitive">+${state.formatMoney(fin.projectedRetailProfit)} (${fin.projectedRetailMargin}%)</span>
              </div>
              <div class="flex items-center justify-between text-xs pt-1 border-t border-slate-800/60">
                <span class="text-slate-400">Breakeven Target:</span>
                <span class="font-bold text-amber-400">${fin.breakevenUnits} of ${fin.totalUnits} units</span>
              </div>
            </div>

            <!-- Progress & Depletion -->
            <div>
              <div class="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                <span>Realization Depletion</span>
                <span class="font-bold text-slate-200">${fin.unitsSold} / ${fin.totalUnits} Units (${fin.percentSold}%)</span>
              </div>
              <div class="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div class="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 rounded-full transition-all duration-500" style="width: ${fin.percentSold}%"></div>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
            <button onclick="window.III_Stock.openBatchDetailModal('${batch.id}')" class="flex-1 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs font-bold text-slate-200 transition text-center">
              Deep Analytics
            </button>
            <button onclick="window.III_Stock.openEditBatchModal('${batch.id}')" class="p-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 transition" title="Edit Batch">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
            </button>
            <button onclick="window.III_Stock.deleteBatch('${batch.id}')" class="p-2 rounded-xl bg-rose-950/40 hover:bg-rose-600 text-rose-300 hover:text-white transition" title="Delete Batch">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  openCreateBatchModal() {
    const modal = document.getElementById('batch-create-modal');
    if (!modal) return;

    this.batchEditingId = null;
    this.batchStagedItems = [];
    this.batchStagedExpenses = [];
    this.batchUploadedImages = ['', '', ''];

    const editIdInput = document.getElementById('batch-edit-id');
    const titleEl = document.getElementById('batch-modal-title');
    const badgeEl = document.getElementById('batch-modal-mode-badge');
    const numInput = document.getElementById('batch-form-name');
    const dateInput = document.getElementById('batch-form-date');
    const supplierInput = document.getElementById('batch-form-supplier');
    const notesInput = document.getElementById('batch-form-notes');

    if (editIdInput) editIdInput.value = '';
    if (titleEl) titleEl.textContent = 'Consignment Batch Intake Hub';
    if (badgeEl) {
      badgeEl.textContent = 'Multi-Item Intake';
      badgeEl.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30';
    }

    if (numInput) numInput.value = `LOT-${new Date().getFullYear()}-${String(this.batchesList.length + 1).padStart(3, '0')}`;
    if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];
    if (supplierInput) supplierInput.value = '';
    if (notesInput) notesInput.value = '';

    this.resetBatchItemBuilder();
    this.renderBatchStagedItems();
    this.renderBatchStagedExpenses();
    this.updateBatchSummary();

    modal.classList.remove('modal-hidden');
    window.III_App?.pushModalHistory('batch-create-modal');
  }

  openEditBatchModal(batchId) {
    const batch = this.batchesList.find(b => b.id === batchId);
    if (!batch) return;

    const modal = document.getElementById('batch-create-modal');
    if (!modal) return;

    this.batchEditingId = batch.id;
    this.batchStagedExpenses = JSON.parse(JSON.stringify(batch.expenses || []));
    
    // Load existing items belonging to this batch
    const existingItems = this.stockList.filter(item => item.batchId === batch.id);
    this.batchStagedItems = JSON.parse(JSON.stringify(existingItems));
    this.batchUploadedImages = ['', '', ''];

    const editIdInput = document.getElementById('batch-edit-id');
    const titleEl = document.getElementById('batch-modal-title');
    const badgeEl = document.getElementById('batch-modal-mode-badge');
    const numInput = document.getElementById('batch-form-name');
    const dateInput = document.getElementById('batch-form-date');
    const supplierInput = document.getElementById('batch-form-supplier');
    const notesInput = document.getElementById('batch-form-notes');

    if (editIdInput) editIdInput.value = batch.id;
    if (titleEl) titleEl.textContent = `Edit Batch: ${batch.batchNumber}`;
    if (badgeEl) {
      badgeEl.textContent = 'Editing Mode';
      badgeEl.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-500/20 text-blue-300 border border-blue-500/30';
    }

    if (numInput) numInput.value = batch.batchNumber || '';
    if (dateInput) dateInput.value = batch.arrivalDate || '';
    if (supplierInput) supplierInput.value = batch.supplierName || '';
    if (notesInput) notesInput.value = batch.notes || '';

    this.resetBatchItemBuilder();
    this.renderBatchStagedItems();
    this.renderBatchStagedExpenses();
    this.updateBatchSummary();

    modal.classList.remove('modal-hidden');
    window.III_App?.pushModalHistory('batch-create-modal');
  }

  updateBatchItemCalculations() {
    const costInput = document.getElementById('batch-item-cost');
    const wsInput = document.getElementById('batch-item-wholesale');
    const rtInput = document.getElementById('batch-item-retail');
    const qtyInput = document.getElementById('batch-item-qty');

    const cost = parseFloat(costInput?.value) || 0;
    const wholesale = parseFloat(wsInput?.value) || 0;
    const retail = parseFloat(rtInput?.value) || 0;
    const qty = parseInt(qtyInput?.value, 10) || 1;

    // Total staged expenses and total staged units
    const totalExp = this.batchStagedExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const totalStagedUnits = this.batchStagedItems.reduce((sum, i) => sum + Number(i.quantity || 0), 0);
    const allUnits = Math.max(1, totalStagedUnits + (cost > 0 ? qty : 0));
    const rawOverhead = totalExp > 0 ? Math.round(totalExp / allUnits) : 0;
    const overheadPerUnit = Math.max(1, rawOverhead);
    const trueCost = cost + overheadPerUnit;

    const recRetail = Math.round(trueCost * 1.5);
    const recWs = Math.round(trueCost * 1.25);

    const wsProfit = wholesale > 0 ? Math.round(wholesale - trueCost) : 0;
    const wsMargin = wholesale > 0 ? Math.round(((wholesale - trueCost) / wholesale) * 100) : 0;

    const rtProfit = retail > 0 ? Math.round(retail - trueCost) : 0;
    const rtMargin = retail > 0 ? Math.round(((retail - trueCost) / retail) * 100) : 0;

    const state = window.III_State;
    const overheadEl = document.getElementById('batch-calc-overhead-unit');
    const buyingCostEl = document.getElementById('batch-calc-buying-cost');
    const overheadShareEl = document.getElementById('batch-calc-overhead-share');
    const trueCostEl = document.getElementById('batch-calc-true-cost');
    const recRetailEl = document.getElementById('batch-calc-rec-retail');
    const recWsEl = document.getElementById('batch-calc-rec-ws');
    const wsProfitEl = document.getElementById('batch-calc-ws-profit');
    const rtProfitEl = document.getElementById('batch-calc-rt-profit');
    const wsMarginBadge = document.getElementById('batch-wholesale-margin-badge');
    const rtMarginBadge = document.getElementById('batch-retail-margin-badge');
    const warningBox = document.getElementById('batch-loss-warning-box');

    if (overheadEl) overheadEl.textContent = `${state.formatMoney(overheadPerUnit)} / unit`;
    if (buyingCostEl) buyingCostEl.textContent = state.formatMoney(cost);
    if (overheadShareEl) overheadShareEl.textContent = `+${state.formatMoney(overheadPerUnit)}`;
    if (trueCostEl) trueCostEl.textContent = state.formatMoney(trueCost);
    if (recRetailEl) recRetailEl.textContent = `${state.formatMoney(recRetail)} (+50%)`;
    if (recWsEl) recWsEl.textContent = `${state.formatMoney(recWs)} (+25%)`;

    if (wsProfitEl) wsProfitEl.textContent = `${wsProfit >= 0 ? '+' : ''}${state.formatMoney(wsProfit)} (${wsMargin}%)`;
    if (rtProfitEl) rtProfitEl.textContent = `${rtProfit >= 0 ? '+' : ''}${state.formatMoney(rtProfit)} (${rtMargin}%)`;
    if (wsMarginBadge) wsMarginBadge.textContent = `${wsMargin >= 0 ? '+' : ''}${wsMargin}%`;
    if (rtMarginBadge) rtMarginBadge.textContent = `${rtMargin >= 0 ? '+' : ''}${rtMargin}%`;

    if (warningBox) {
      const lowestSetPrice = Math.min(
        retail > 0 ? retail : Infinity,
        wholesale > 0 ? wholesale : Infinity
      );
      if (lowestSetPrice < Infinity && lowestSetPrice <= trueCost) {
        const loss = trueCost - lowestSetPrice;
        warningBox.classList.remove('hidden');
        warningBox.innerHTML = `⚠️ Danger of Loss: Price is at or below true landed cost (${state.formatMoney(trueCost)}) by ${state.formatMoney(loss)} / unit!`;
      } else {
        warningBox.classList.add('hidden');
      }
    }
  }

  addStagedExpense() {
    const titleInput = document.getElementById('batch-exp-input-title');
    const catSelect = document.getElementById('batch-exp-input-category');
    const amountInput = document.getElementById('batch-exp-input-amount');

    const title = titleInput?.value.trim();
    const category = catSelect?.value || 'Logistics';
    const amount = parseFloat(amountInput?.value) || 0;

    if (!title || amount <= 0) {
      window.III_State.showToast('Please enter expense description and valid amount in RWF', 'warning');
      return;
    }

    this.batchStagedExpenses.push({
      id: `bexp_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      title,
      category,
      amount,
      date: document.getElementById('batch-form-date')?.value || new Date().toISOString().split('T')[0]
    });

    if (titleInput) titleInput.value = '';
    if (amountInput) amountInput.value = '';

    this.renderBatchStagedExpenses();
    this.updateBatchItemCalculations();
    this.updateBatchSummary();
    window.III_State.showToast(`Added "${title}" (${window.III_State.formatMoney(amount)})`, 'info');
  }

  removeStagedExpense(idx) {
    if (idx >= 0 && idx < this.batchStagedExpenses.length) {
      this.batchStagedExpenses.splice(idx, 1);
      this.renderBatchStagedExpenses();
      this.updateBatchItemCalculations();
      this.updateBatchSummary();
    }
  }

  renderBatchStagedExpenses() {
    const container = document.getElementById('batch-staged-expenses-container');
    const totalLabel = document.getElementById('batch-staged-expenses-total-label');
    if (!container) return;

    const total = this.batchStagedExpenses.reduce((sum, exp) => sum + Number(exp.amount || 0), 0);
    if (totalLabel) totalLabel.textContent = `Total: ${window.III_State.formatMoney(total)}`;

    if (this.batchStagedExpenses.length === 0) {
      container.innerHTML = `
        <div class="text-[11px] text-slate-500 py-2 text-center">No shipping, customs, or direct expenses added to this lot yet.</div>
      `;
      return;
    }

    container.innerHTML = this.batchStagedExpenses.map((exp, idx) => `
      <div class="flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800 text-xs">
        <div class="flex items-center gap-2">
          <span class="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-rose-500/20 text-rose-300 border border-rose-500/30">${exp.category}</span>
          <span class="font-bold text-slate-200">${exp.title}</span>
        </div>
        <div class="flex items-center gap-3">
          <span class="font-bold text-rose-400 font-mono">${window.III_State.formatMoney(exp.amount)}</span>
          <button type="button" onclick="window.III_Stock.removeStagedExpense(${idx})" class="p-1 rounded-lg text-slate-400 hover:text-rose-400 transition" title="Remove Expense">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
          </button>
        </div>
      </div>
    `).join('');
  }

  addStagedGarment() {
    const nameInput = document.getElementById('batch-item-name');
    const brandInput = document.getElementById('batch-item-brand');
    const qtyInput = document.getElementById('batch-item-qty');
    const costInput = document.getElementById('batch-item-cost');
    const wholesaleInput = document.getElementById('batch-item-wholesale');
    const retailInput = document.getElementById('batch-item-retail');

    const name = nameInput?.value.trim();
    const brand = brandInput?.value.trim() || 'Loro Piana';
    const category = this.batchSelectedCategory || 'Jackets';
    const sizeLetter = this.batchSelectedLetterSize || '';
    const sizeNumeric = this.batchSelectedNumericSize || '';
    const colorName = this.batchSelectedColorName || 'Noir Black';
    const colorHex = this.batchSelectedColorHex || '#0B0D12';
    const quantity = parseInt(qtyInput?.value, 10) || 0;
    const buyingPrice = parseFloat(costInput?.value) || 0;
    const minWholesalePrice = parseFloat(wholesaleInput?.value) || (buyingPrice * 1.3);
    const minRetailPrice = parseFloat(retailInput?.value) || 0;

    if (!name) {
      window.III_State.showToast('Please enter garment name', 'warning');
      return;
    }

    if (quantity <= 0) {
      window.III_State.showToast('Quantity must be at least 1 unit', 'warning');
      return;
    }

    if (buyingPrice <= 0 || minRetailPrice <= 0) {
      window.III_State.showToast('Please provide valid Cost and Retail prices in RWF', 'warning');
      return;
    }
    if (minRetailPrice <= buyingPrice) {
      window.III_State.showToast('Retail price must be ABOVE the buying price to ensure profit', 'warning');
      return;
    }

    // Pack images
    const validImages = this.batchUploadedImages.filter(img => img && img.length > 0);
    const primaryImage = validImages[0] || '';

    const existingItem = (this.batchEditingItemIndex !== null && this.batchStagedItems[this.batchEditingItemIndex]) ? this.batchStagedItems[this.batchEditingItemIndex] : null;

    // Enforce either letter size or numeric size, never both
    const finalLetter = sizeNumeric ? '' : sizeLetter;
    const finalNumeric = sizeLetter ? '' : sizeNumeric;

    const item = {
      id: existingItem ? existingItem.id : `stk_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      name,
      brand,
      category,
      icon: category.toLowerCase(),
      sizeLetter: finalLetter,
      sizeNumeric: finalNumeric,
      colorName,
      colorHex,
      quantity,
      initialStock: existingItem ? (existingItem.initialStock || quantity) : quantity,
      buyingPrice,
      minWholesalePrice,
      minRetailPrice,
      image: primaryImage || (existingItem?.image || ''),
      images: validImages.length > 0 ? validImages : (existingItem?.images || []),
      createdAt: existingItem ? existingItem.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (this.batchEditingItemIndex !== null) {
      this.batchStagedItems[this.batchEditingItemIndex] = item;
      this.batchEditingItemIndex = null;
      window.III_State.showToast(`Updated "${name}" in batch lot!`, 'success');
    } else {
      this.batchStagedItems.push(item);
      window.III_State.showToast(`Added "${name}" (${quantity} PCS) to batch!`, 'success');
    }

    this.resetBatchItemBuilder();
    this.renderBatchStagedItems();
    this.updateBatchItemCalculations();
    this.updateBatchSummary();
  }

  editStagedGarment(idx) {
    const item = this.batchStagedItems[idx];
    if (!item) return;

    this.batchEditingItemIndex = idx;

    const nameInput = document.getElementById('batch-item-name');
    const brandInput = document.getElementById('batch-item-brand');
    const qtyInput = document.getElementById('batch-item-qty');
    const costInput = document.getElementById('batch-item-cost');
    const wholesaleInput = document.getElementById('batch-item-wholesale');
    const retailInput = document.getElementById('batch-item-retail');
    const stageBtnText = document.getElementById('batch-stage-btn-text');

    if (nameInput) nameInput.value = item.name || '';
    if (brandInput) brandInput.value = item.brand || '';
    if (qtyInput) qtyInput.value = item.quantity || 1;
    if (costInput) costInput.value = item.buyingPrice || '';
    if (wholesaleInput) wholesaleInput.value = item.minWholesalePrice || '';
    if (retailInput) retailInput.value = item.minRetailPrice || '';
    if (stageBtnText) stageBtnText.textContent = `✓ Update Garment Line #${idx + 1}`;

    // Category
    this.batchSelectedCategory = item.category || 'Jackets';
    document.querySelectorAll('.batch-cat-btn').forEach(b => {
      if (b.dataset.category === item.category) {
        b.classList.add('active-category-chip');
        b.classList.remove('border-slate-800', 'bg-slate-900/60', 'text-slate-400', 'border-blue-500', 'bg-blue-600/20', 'text-blue-300', 'font-bold');
      } else {
        b.classList.remove('active-category-chip', 'border-blue-500', 'bg-blue-600/20', 'text-blue-300', 'font-bold');
        b.classList.add('border-slate-800', 'bg-slate-900/60', 'text-slate-400');
      }
    });

    // Size Letter vs Numeric exclusivity
    this.batchSelectedLetterSize = item.sizeLetter || '';
    this.batchSelectedNumericSize = item.sizeNumeric || '';

    document.querySelectorAll('.batch-size-letter-btn').forEach(b => {
      if (item.sizeLetter && b.dataset.size === item.sizeLetter) {
        b.classList.add('active-size-chip');
        b.classList.remove('bg-slate-900', 'text-slate-400', 'border-slate-800', 'bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
      } else {
        b.classList.remove('active-size-chip', 'bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
        b.classList.add('bg-slate-900', 'text-slate-400', 'border-slate-800');
      }
    });

    const customNumInput = document.getElementById('batch-item-custom-size-num');
    let matchedNum = false;
    document.querySelectorAll('.batch-size-num-btn').forEach(b => {
      if (item.sizeNumeric && b.dataset.size === item.sizeNumeric) {
        b.classList.add('active-size-chip');
        b.classList.remove('bg-slate-900', 'text-slate-400', 'border-slate-800', 'bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
        matchedNum = true;
      } else {
        b.classList.remove('active-size-chip', 'bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
        b.classList.add('bg-slate-900', 'text-slate-400', 'border-slate-800');
      }
    });
    if (customNumInput) {
      customNumInput.value = (!matchedNum && item.sizeNumeric) ? item.sizeNumeric : '';
    }

    // Color
    this.batchSelectedColorName = item.colorName || 'Noir Black';
    this.batchSelectedColorHex = item.colorHex || '#0B0D12';
    document.querySelectorAll('.batch-color-palette-btn').forEach(b => {
      if (b.dataset.colorName === item.colorName) {
        b.classList.add('ring-2', 'ring-blue-500', 'scale-110');
      } else {
        b.classList.remove('ring-2', 'ring-blue-500', 'scale-110');
      }
    });
    const colorLabel = document.getElementById('batch-selected-color-label');
    if (colorLabel) colorLabel.textContent = this.batchSelectedColorName;

    // Images
    this.batchUploadedImages = ['', '', ''];
    const itemPhotos = (item.images && item.images.length > 0) ? item.images : (item.image ? [item.image] : []);
    itemPhotos.forEach((imgData, sIdx) => {
      if (sIdx < 3 && imgData) {
        this.batchUploadedImages[sIdx] = imgData;
        const prev = document.getElementById(`batch-img-preview-${sIdx}`);
        const plc = document.getElementById(`batch-img-placeholder-${sIdx}`);
        const rem = document.getElementById(`batch-img-remove-${sIdx}`);
        if (prev) {
          prev.src = imgData;
          prev.classList.remove('hidden');
        }
        if (plc) plc.classList.add('hidden');
        if (rem) {
          rem.classList.remove('hidden');
          rem.classList.add('flex');
        }
      }
    });

    this.renderBatchStagedItems();
    this.updateBatchItemCalculations();

    nameInput?.focus();
    window.III_State.showToast(`Editing staged garment "${item.name}"`, 'info', 2000);
  }

  removeStagedGarment(idx) {
    if (idx >= 0 && idx < this.batchStagedItems.length) {
      this.batchStagedItems.splice(idx, 1);
      if (this.batchEditingItemIndex === idx) {
        this.resetBatchItemBuilder();
      } else if (this.batchEditingItemIndex > idx) {
        this.batchEditingItemIndex--;
      }
      this.renderBatchStagedItems();
      this.updateBatchItemCalculations();
      this.updateBatchSummary();
    }
  }

  resetBatchItemBuilder() {
    this.batchEditingItemIndex = null;
    const nameInput = document.getElementById('batch-item-name');
    const brandInput = document.getElementById('batch-item-brand');
    const customNumInput = document.getElementById('batch-item-custom-size-num');
    const qtyInput = document.getElementById('batch-item-qty');
    const costInput = document.getElementById('batch-item-cost');
    const wholesaleInput = document.getElementById('batch-item-wholesale');
    const retailInput = document.getElementById('batch-item-retail');
    const stageBtnText = document.getElementById('batch-stage-btn-text');

    if (nameInput) nameInput.value = '';
    if (brandInput) brandInput.value = '';
    if (customNumInput) customNumInput.value = '';
    if (qtyInput) qtyInput.value = '1';
    if (costInput) costInput.value = '';
    if (wholesaleInput) wholesaleInput.value = '';
    if (retailInput) retailInput.value = '';
    if (stageBtnText) stageBtnText.textContent = '+ Stage Garment Line to Batch Lot';

    // Reset categories
    document.querySelectorAll('.batch-cat-btn').forEach(b => {
      b.classList.remove('active-category-chip', 'border-blue-500', 'bg-blue-600/20', 'text-blue-300', 'font-bold');
      b.classList.add('border-slate-800', 'bg-slate-900/60', 'text-slate-400');
    });
    const firstCat = document.querySelector('.batch-cat-btn[data-category="Jackets"]');
    if (firstCat) {
      firstCat.classList.add('active-category-chip');
      firstCat.classList.remove('border-slate-800', 'bg-slate-900/60', 'text-slate-400');
    }
    this.batchSelectedCategory = 'Jackets';

    // Reset letter size
    document.querySelectorAll('.batch-size-letter-btn').forEach(b => {
      b.classList.remove('active-size-chip', 'bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
      b.classList.add('bg-slate-900', 'text-slate-400', 'border-slate-800');
    });
    const defaultLetter = document.querySelector('.batch-size-letter-btn[data-size="M"]');
    if (defaultLetter) {
      defaultLetter.classList.add('active-size-chip');
      defaultLetter.classList.remove('bg-slate-900', 'text-slate-400', 'border-slate-800');
    }
    this.batchSelectedLetterSize = 'M';

    // Reset numeric size
    document.querySelectorAll('.batch-size-num-btn').forEach(b => {
      b.classList.remove('active-size-chip', 'bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
      b.classList.add('bg-slate-900', 'text-slate-400', 'border-slate-800');
    });
    this.batchSelectedNumericSize = '';

    // Reset color swatch
    document.querySelectorAll('.batch-color-palette-btn').forEach(b => b.classList.remove('ring-2', 'ring-blue-500', 'scale-110'));
    const defaultColor = document.querySelector('.batch-color-palette-btn[data-color-name="Noir Black"]');
    if (defaultColor) defaultColor.classList.add('ring-2', 'ring-blue-500', 'scale-110');
    this.batchSelectedColorName = 'Noir Black';
    this.batchSelectedColorHex = '#0B0D12';
    const colorLabel = document.getElementById('batch-selected-color-label');
    if (colorLabel) colorLabel.textContent = 'Noir Black';

    // Reset 3-angle photos
    this.batchUploadedImages = ['', '', ''];
    [0, 1, 2].forEach(slotIdx => {
      const input = document.getElementById(`batch-img-file-${slotIdx}`);
      const cameraInput = document.getElementById(`batch-camera-file-${slotIdx}`);
      const preview = document.getElementById(`batch-img-preview-${slotIdx}`);
      const placeholder = document.getElementById(`batch-img-placeholder-${slotIdx}`);
      const removeBtn = document.getElementById(`batch-img-remove-${slotIdx}`);

      if (input) input.value = '';
      if (cameraInput) cameraInput.value = '';
      if (preview) {
        preview.src = '';
        preview.classList.add('hidden');
      }
      if (placeholder) placeholder.classList.remove('hidden');
      if (removeBtn) {
        removeBtn.classList.add('hidden');
        removeBtn.classList.remove('flex');
      }
    });

    this.updateBatchItemCalculations();
  }

  renderBatchStagedItems() {
    const container = document.getElementById('batch-staged-items-container');
    const countBadge = document.getElementById('batch-staged-items-count-badge');
    if (!container) return;

    const totalUnits = this.batchStagedItems.reduce((sum, i) => sum + Number(i.quantity || 0), 0);
    if (countBadge) countBadge.textContent = `${this.batchStagedItems.length} Garment Line${this.batchStagedItems.length !== 1 ? 's' : ''} (${totalUnits} Units) Staged`;

    if (this.batchStagedItems.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="6" class="py-8 text-center text-slate-500 text-xs">
            No garments staged for this consignment lot yet.<br>
            Fill out the atelier form above and click <span class="text-blue-400 font-bold">+ Stage Garment Line to Batch Lot</span>.
          </td>
        </tr>
      `;
      return;
    }

    const state = window.III_State;
    container.innerHTML = this.batchStagedItems.map((item, idx) => `
      <tr class="hover:bg-slate-900/60 transition ${this.batchEditingItemIndex === idx ? 'bg-blue-950/40 border-l-2 border-blue-500' : ''}">
        <td class="py-2.5 px-3">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center shrink-0">
              ${item.image ? `<img src="${item.image}" class="w-full h-full object-cover">` : `<span class="text-amber-400 font-bold text-xs">${item.name.charAt(0)}</span>`}
            </div>
            <div class="truncate max-w-[150px]">
              <div class="text-[10px] text-amber-400 font-bold uppercase truncate">${item.brand}</div>
              <div class="font-bold text-slate-100 truncate">${item.name}</div>
            </div>
          </div>
        </td>
        <td class="py-2.5 px-3 text-[11px] text-slate-300">
          <div>${item.category}</div>
          <div class="text-slate-400 text-[10px] flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 rounded-full inline-block border border-white/20" style="background-color: ${item.colorHex || '#0B0D12'}"></span>
            <span>${item.sizeLetter || ''} ${item.sizeNumeric ? '(' + item.sizeNumeric + ')' : ''} &bull; ${item.colorName || 'Standard'}</span>
          </div>
        </td>
        <td class="py-2.5 px-3 text-center font-bold text-slate-200">
          ${item.quantity} PCS
        </td>
        <td class="py-2.5 px-3 text-right font-mono text-slate-300">
          ${state.formatMoney(item.buyingPrice)}
        </td>
        <td class="py-2.5 px-3 text-right font-mono font-bold text-emerald-400">
          ${state.formatMoney(item.minRetailPrice)}
        </td>
        <td class="py-2.5 px-3 text-right">
          <div class="flex items-center justify-end gap-1">
            <button type="button" onclick="window.III_Stock.editStagedGarment(${idx})" class="p-1.5 rounded-lg bg-blue-600/20 text-blue-300 hover:bg-blue-600 hover:text-white transition" title="Edit Staged Garment">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
            </button>
            <button type="button" onclick="window.III_Stock.removeStagedGarment(${idx})" class="p-1.5 rounded-lg bg-rose-600/20 text-rose-300 hover:bg-rose-600 hover:text-white transition" title="Remove Garment">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  updateBatchSummary() {
    const totalExp = this.batchStagedExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const garmentCost = this.batchStagedItems.reduce((sum, i) => sum + (Number(i.quantity || 0) * Number(i.buyingPrice || 0)), 0);
    const totalInvested = totalExp + garmentCost;
    const projectedRetail = this.batchStagedItems.reduce((sum, i) => sum + (Number(i.quantity || 0) * Number(i.minRetailPrice || 0)), 0);
    const projectedWholesale = this.batchStagedItems.reduce((sum, i) => sum + (Number(i.quantity || 0) * (Number(i.minWholesalePrice) || (Number(i.buyingPrice || 0) * 1.25))), 0);
    
    const projectedRetailProfit = Math.max(0, projectedRetail - totalInvested);
    const projectedWsProfit = Math.max(0, projectedWholesale - totalInvested);
    const minGuaranteed = projectedWsProfit > 0 ? Math.min(projectedRetailProfit, projectedWsProfit) : projectedRetailProfit;
    const projectedMargin = projectedRetail > 0 ? Math.round((projectedRetailProfit / projectedRetail) * 100) : 0;

    const state = window.III_State;
    const isRw = window.III_I18n?.currentLang === 'rw';
    const expEl = document.getElementById('batch-summary-expenses');
    const gCostEl = document.getElementById('batch-summary-garment-cost');
    const totInvEl = document.getElementById('batch-summary-total-invested');
    const profitEl = document.getElementById('batch-summary-projected-profit');

    if (expEl) expEl.textContent = state.formatMoney(totalExp);
    if (gCostEl) gCostEl.textContent = state.formatMoney(garmentCost);
    if (totInvEl) totInvEl.textContent = state.formatMoney(totalInvested);
    if (profitEl) {
      profitEl.textContent = isRw 
        ? `Ntabwo munsi ya +${state.formatMoney(minGuaranteed)}`
        : `Not less than +${state.formatMoney(minGuaranteed)}`;
    }
  }

  async handleSaveBatch(e) {
    e.preventDefault();

    const batchNumber = document.getElementById('batch-form-name')?.value.trim();
    const supplierName = document.getElementById('batch-form-supplier')?.value.trim();
    const arrivalDate = document.getElementById('batch-form-date')?.value || new Date().toISOString().split('T')[0];
    const notes = document.getElementById('batch-form-notes')?.value.trim() || '';
    const isEdit = Boolean(this.batchEditingId);

    if (!batchNumber || !supplierName) {
      window.III_State.showToast('Please provide Batch Code and Supplier/Origin', 'warning');
      return;
    }

    const db = window.III_DB;
    let finalBatchId = this.batchEditingId;

    if (isEdit) {
      const existingBatch = this.batchesList.find(b => b.id === this.batchEditingId);
      const updatedBatch = {
        ...(existingBatch || {}),
        batchNumber,
        supplierName,
        arrivalDate,
        expenses: [...this.batchStagedExpenses],
        notes,
        updatedAt: new Date().toISOString()
      };
      await db.saveBatch(updatedBatch);
      finalBatchId = updatedBatch.id;
    } else {
      const newBatch = {
        batchNumber,
        supplierName,
        arrivalDate,
        expenses: [...this.batchStagedExpenses],
        notes,
        createdByStaffName: window.III_Auth?.currentUser?.name || (window.III_Auth?.isAdmin ? 'Master Admin' : 'Floor Staff'),
        createdById: window.III_Auth?.currentUser?.id || 'admin_master',
        status: 'Active',
        createdAt: new Date().toISOString()
      };
      const savedBatch = await db.saveBatch(newBatch);
      finalBatchId = savedBatch?.id || newBatch.id;
    }

    // Save all staged stock garments linked to this batch!
    for (const item of this.batchStagedItems) {
      item.batchId = finalBatchId;
      item.supplier = supplierName;
      await db.saveStockItem(item);
    }

    await db.logAudit(isEdit ? 'Consignment Batch Updated' : 'Consignment Batch Registered', {
      batchNumber,
      supplierName,
      itemsCount: this.batchStagedItems.length,
      expensesCount: this.batchStagedExpenses.length,
      operator: window.III_Auth?.currentUser?.name || 'Admin'
    });

    document.getElementById('batch-create-modal')?.classList.add('modal-hidden');
    document.getElementById('form-create-batch')?.reset();

    const itemsSaved = this.batchStagedItems.length;
    const expSaved = this.batchStagedExpenses.length;

    this.batchStagedItems = [];
    this.batchStagedExpenses = [];
    this.batchUploadedImages = ['', '', ''];
    this.batchEditingId = null;

    window.III_State.showToast(`Consignment Batch "${batchNumber}" ${isEdit ? 'updated' : 'registered'} with ${itemsSaved} garment line(s) and ${expSaved} expense(s) in RWF!`, 'success');
    window.III_State.emit('stockUpdated');
    await this.loadData();
  }

  openBatchDetailModal(batchId) {
    const batch = this.batchesList.find(b => b.id === batchId);
    if (!batch) return;

    this.selectedBatchId = batch.id;
    const fin = this.calculateBatchFinancials(batch);
    const state = window.III_State;
    const modal = document.getElementById('batch-detail-modal');

    if (!modal) return;

    // Header values
    const titleEl = document.getElementById('batch-detail-title');
    const supplierEl = document.getElementById('batch-detail-supplier');
    const healthBadge = document.getElementById('batch-detail-health-badge');

    if (titleEl) titleEl.textContent = `${batch.batchNumber} - ${batch.supplierName}`;
    if (supplierEl) supplierEl.innerHTML = `Supplier: <strong class="text-slate-200">${batch.supplierName}</strong> &bull; Arrival: <strong class="text-slate-200">${batch.arrivalDate}</strong> &bull; By: <strong class="text-blue-400">${batch.createdByStaffName || 'Admin'}</strong>`;
    
    if (healthBadge) {
      healthBadge.textContent = fin.healthStatus;
      healthBadge.className = `px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${fin.healthColor}`;
    }

    // Tri-zone Realization Progress Bar
    const progressLabel = document.getElementById('batch-detail-progress-label');
    const progressBar = document.getElementById('batch-detail-progress-bar');
    if (progressLabel) progressLabel.textContent = `${fin.percentSold}% Sold (${fin.unitsSold} / ${fin.totalUnits} Units)`;
    if (progressBar) progressBar.style.width = `${Math.min(100, fin.percentSold)}%`;

    // Deep Financial Intelligence Grid in RWF
    const garmentCostEl = document.getElementById('batch-detail-garment-cost');
    const totalExpEl = document.getElementById('batch-detail-total-exp');
    const totalInvEl = document.getElementById('batch-detail-total-investment');
    const overheadUnitEl = document.getElementById('batch-detail-overhead-unit');
    const realizedSalesEl = document.getElementById('batch-detail-realized-sales');
    const netProfitEl = document.getElementById('batch-detail-net-profit');
    const unsoldValEl = document.getElementById('batch-detail-unsold-val');
    const breakevenUnitsEl = document.getElementById('batch-detail-breakeven-units');
    const floorPriceEl = document.getElementById('batch-detail-floor-price');

    if (garmentCostEl) garmentCostEl.textContent = state.formatMoney(fin.garmentsProcurementCost);
    if (totalExpEl) totalExpEl.textContent = state.formatMoney(fin.batchExpensesTotal);
    if (totalInvEl) totalInvEl.textContent = state.formatMoney(fin.totalBatchInvestment);
    if (overheadUnitEl) overheadUnitEl.textContent = `${state.formatMoney(fin.overheadPerUnit)}/pc`;
    if (realizedSalesEl) realizedSalesEl.textContent = state.formatMoney(fin.realizedSalesRevenue);
    if (netProfitEl) netProfitEl.textContent = `${fin.netRealizedProfit >= 0 ? '+' : ''}${state.formatMoney(fin.netRealizedProfit)}`;
    if (unsoldValEl) unsoldValEl.textContent = state.formatMoney(fin.unsoldStockValuation);
    if (breakevenUnitsEl) breakevenUnitsEl.textContent = `${fin.breakevenUnits} of ${fin.totalUnits} units needed`;
    if (floorPriceEl) floorPriceEl.textContent = `${state.formatMoney(fin.safetyFloorPrice)} / unit`;

    // Render Itemized Garments Table with Per-Item True Costs & Profit Matches
    const itemsContainer = document.getElementById('batch-detail-items-list');
    if (itemsContainer) {
      if (fin.batchItems.length === 0) {
        itemsContainer.innerHTML = `<div class="text-xs text-slate-500 py-4 text-center">No apparel items linked to this consignment batch lot yet.</div>`;
      } else {
        itemsContainer.innerHTML = fin.batchItems.map((item) => {
          const itemTrueCost = fin.computeItemTrueCost(item);
          const itemBuying = Number(item.buyingPrice || 0);
          const itemRetail = Number(item.minRetailPrice || 0);
          const itemWholesale = Number(item.minWholesalePrice || 0);
          const itemOverhead = itemTrueCost - itemBuying;
          const profitRetail = itemRetail - itemTrueCost;
          const profitWs = itemWholesale > 0 ? (itemWholesale - itemTrueCost) : null;
          const isProfitableRetail = profitRetail > 0;
          const initUnits = Number(item.initialStock || item.quantity || 0);
          const soldUnits = Math.max(0, initUnits - Number(item.quantity || 0));
          const profitMarginPct = itemRetail > 0 ? Math.round((profitRetail / itemRetail) * 100) : 0;

          return `
            <div class="flex flex-col gap-1.5 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800/80 text-xs hover:border-blue-800/50 transition">
              <!-- Header row: Item identity + profit badge -->
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-2.5">
                  <div class="w-8 h-8 rounded-lg bg-slate-950 overflow-hidden flex items-center justify-center border border-slate-800 shrink-0">
                    ${item.image ? `<img src="${item.image}" class="w-full h-full object-cover">` : `<span class="text-amber-400 font-bold text-sm">${item.name.charAt(0)}</span>`}
                  </div>
                  <div>
                    <div class="font-bold text-slate-100 flex items-center gap-1.5">
                      <span>${item.name}</span>
                      <span class="text-[10px] text-amber-400 font-normal">(${item.brand})</span>
                    </div>
                    <div class="text-[10px] text-slate-400">
                      ${item.category} &bull; ${item.sizeLetter || ''} ${item.sizeNumeric ? '(' + item.sizeNumeric + ')' : ''} &bull; ${item.colorName || ''}
                    </div>
                  </div>
                </div>
                <div class="flex items-center gap-3 text-right">
                  <div>
                    <div class="text-[10px] text-slate-500">Stock / Sold</div>
                    <div class="font-bold text-slate-200">${item.quantity} left <span class="text-slate-400 font-normal">(${soldUnits} sold)</span></div>
                  </div>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
                    isProfitableRetail ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }">
                    ${isProfitableRetail ? `+${state.formatMoney(profitRetail)} (${profitMarginPct}%)` : '&#9888; Below Cost'}
                  </span>
                </div>
              </div>
              <!-- Per-item True Cost breakdown row -->
              <div class="flex items-center flex-wrap gap-x-3 gap-y-1 pt-1.5 border-t border-slate-800/60 mt-0.5">
                <span class="text-[10px] text-slate-500">Cost: <span class="text-slate-300 font-mono font-semibold">${state.formatMoney(itemBuying)}</span></span>
                <span class="text-[10px] text-slate-500">+ Overhead: <span class="text-amber-400 font-mono font-semibold">+${state.formatMoney(itemOverhead)}</span></span>
                <span class="text-slate-600">&#8594;</span>
                <span class="text-[10px] font-bold text-blue-300 font-mono">True Cost: ${state.formatMoney(itemTrueCost)}</span>
                <span class="text-slate-600 ml-1">|</span>
                <span class="text-[10px] text-slate-500">Retail: <span class="text-emerald-400 font-mono font-semibold">${state.formatMoney(itemRetail)}</span></span>
                ${profitWs !== null ? `<span class="text-[10px] text-slate-500">WS: <span class="text-blue-300 font-mono">${state.formatMoney(itemWholesale)}</span> ${profitWs > 0 ? `<span class="text-emerald-400">(+${state.formatMoney(profitWs)})</span>` : `<span class="text-rose-400">(&#8595;cost)</span>`}</span>` : ''}
              </div>
            </div>
          `;
        }).join('');
      }
    }


    modal.classList.remove('modal-hidden');
    window.III_App?.pushModalHistory('batch-detail-modal');
  }

  async handleAddBatchExpense() {
    if (!this.selectedBatchId) return;

    const title = (document.getElementById('batch-extra-exp-title') || document.getElementById('batch-expense-title-input'))?.value.trim();
    const amount = parseFloat((document.getElementById('batch-extra-exp-amount') || document.getElementById('batch-expense-amount-input'))?.value) || 0;

    if (!title || amount <= 0) {
      window.III_State.showToast('Please enter valid expense title and amount in RWF', 'warning');
      return;
    }

    const batch = this.batchesList.find(b => b.id === this.selectedBatchId);
    if (!batch) return;

    if (!batch.expenses) batch.expenses = [];
    batch.expenses.push({
      id: 'bexp_' + Date.now(),
      title,
      amount,
      category: 'Logistics',
      date: new Date().toISOString().split('T')[0]
    });

    const db = window.III_DB;
    await db.saveBatch(batch);
    await db.logAudit('Batch Expense Added', { batchNumber: batch.batchNumber, title, amount });

    // Reset fields
    const titleInp = document.getElementById('batch-extra-exp-title') || document.getElementById('batch-expense-title-input');
    const amtInp = document.getElementById('batch-extra-exp-amount') || document.getElementById('batch-expense-amount-input');
    if (titleInp) titleInp.value = '';
    if (amtInp) amtInp.value = '';

    window.III_State.showToast(`Logged batch expense "${title}" (${amount} RWF)!`, 'success');
    await this.loadData();
    this.openBatchDetailModal(batch.id);
  }

  async deleteBatch(batchId) {
    const batch = this.batchesList.find(b => b.id === batchId);
    if (!batch) return;

    const verified = await window.III_Auth.promptPinModal({
      title: 'Authorize Batch Removal',
      subtitle: `Enter Master Admin PIN to delete consignment "${batch.batchNumber}"`,
      requireAdmin: true
    });

    if (verified) {
      await window.III_DB.deleteBatch(batchId);
      await window.III_DB.logAudit('Batch Deleted', { id: batchId, batchNumber: batch.batchNumber });
      window.III_State.showToast(`Batch "${batch.batchNumber}" removed`, 'info');
      await this.loadData();
    }
  }

  // =========================================================================
  // GARMENTS CATALOG
  // =========================================================================
  renderCatalog() {
    const container = document.getElementById('stock-table-body');
    const searchInput = document.getElementById('stock-search-input');
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const batchFilter = window.III_State.activeBatchFilter || 'all';

    if (!container) return;

    let filtered = [...this.stockList];

    // Filter by Batch
    if (batchFilter !== 'all') {
      if (batchFilter === 'none') {
        filtered = filtered.filter(item => !item.batchId);
      } else {
        filtered = filtered.filter(item => item.batchId === batchFilter);
      }
    }

    if (query) {
      filtered = filtered.filter(item => {
        const name = (item.name || '').toLowerCase();
        const brand = (item.brand || '').toLowerCase();
        const color = (item.colorName || '').toLowerCase();
        const supplier = (item.supplier || '').toLowerCase();
        return name.includes(query) || brand.includes(query) || color.includes(query) || supplier.includes(query);
      });
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="7" class="py-12 text-center text-slate-500 text-sm">
            No apparel items registered in catalog matching filter.
          </td>
        </tr>
      `;
      return;
    }

    const state = window.III_State;
    container.innerHTML = filtered.map(item => {
      const isOutOfStock = item.quantity <= 0;
      const initial = Number(item.initialQuantity || item.initialStock || (item.quantity > 0 ? item.quantity : 10));
      const lowThreshold = Math.max(3, Math.ceil(initial * 0.20));
      const isLowStock = item.quantity > 0 && item.quantity <= lowThreshold;
      const sizeDisplay = `${item.sizeLetter || ''} ${item.sizeNumeric ? '(' + item.sizeNumeric + ')' : ''}`.trim();
      const linkedBatch = this.batchesList.find(b => b.id === item.batchId);

      return `
        <tr class="border-b border-slate-800/80 hover:bg-slate-800/20 transition">
          <!-- Item Thumbnail & Title -->
          <td class="py-3 px-3">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center shrink-0">
                ${item.image ? `<img src="${item.image}" alt="" class="w-full h-full object-cover">` : `
                  <span class="font-serif font-bold text-amber-400 text-sm">${item.brand ? item.brand.charAt(0) : 'III'}</span>
                `}
              </div>
              <div class="truncate max-w-[180px] sm:max-w-[220px]">
                <div class="flex items-center gap-1.5 mb-0.5 flex-wrap">
                  <span class="text-[10px] uppercase font-bold text-amber-400 tracking-wider truncate">
                    ${item.brand || 'Boutique Collection'}
                  </span>
                  ${linkedBatch ? `
                    <button type="button" onclick="event.stopPropagation(); window.III_Stock.openBatchDetailModal('${linkedBatch.id}')" class="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40 hover:bg-blue-600 hover:text-white transition cursor-pointer" title="Consignment Lot: ${linkedBatch.supplierName}">
                      📦 ${linkedBatch.batchNumber}
                    </button>
                  ` : `
                    <span class="px-1.5 py-0.2 rounded text-[9px] text-slate-500 font-mono">No Batch</span>
                  `}
                </div>
                <div class="font-bold text-slate-100 text-sm truncate">${item.name}</div>
              </div>
            </div>
          </td>

          <!-- Category & Specs -->
          <td class="py-3 px-3 text-xs text-slate-300 hidden sm:table-cell">
            <div class="font-medium">${item.category}</div>
            <div class="text-[11px] text-slate-500">${sizeDisplay} &bull; ${item.colorName || 'Standard'}</div>
          </td>

          <!-- Quantity Stock Level -->
          <td class="py-3 px-3">
            <span class="px-2.5 py-1 rounded-lg text-xs font-bold ${
              isOutOfStock ? 'bg-rose-950/80 text-rose-300 border border-rose-800' :
              isLowStock ? 'bg-amber-950/80 text-amber-300 border border-amber-800 animate-pulse' :
              'bg-slate-900 text-slate-200 border border-slate-700'
            }">
              ${isLowStock ? `⚠️ ${item.quantity} left (&le;20%)` : `${item.quantity} in stock`}
            </span>
          </td>

          <!-- Cost Price (Privacy Sensitive) -->
          <td class="py-3 px-3 text-xs text-slate-400 privacy-sensitive hidden md:table-cell">
            ${state.formatMoney(item.buyingPrice)}
          </td>

          <!-- Wholesale Price (Privacy Sensitive) -->
          <td class="py-3 px-3 text-xs text-blue-300 font-semibold privacy-sensitive hidden lg:table-cell">
            ${state.formatMoney(item.minWholesalePrice)}
          </td>

          <!-- Retail Price -->
          <td class="py-3 px-3 text-xs sm:text-sm font-bold text-slate-100 privacy-sensitive">
            ${state.formatMoney(item.minRetailPrice)}
          </td>

          <!-- Actions -->
          <td class="py-3 px-3 text-right">
            <div class="flex items-center justify-end gap-1.5">
              <button onclick="window.III_Stock.editItem('${item.id}')" class="p-1.5 rounded-lg bg-blue-600/20 text-blue-300 hover:bg-blue-600 hover:text-white transition" title="Edit Item">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
              </button>
              <button onclick="window.III_Stock.deleteItem('${item.id}')" class="p-1.5 rounded-lg bg-rose-600/20 text-rose-300 hover:bg-rose-600 hover:text-white transition" title="Delete Item">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  async handleSaveStock(e) {
    e.preventDefault();

    const name = document.getElementById('stock-name').value.trim();
    const brand = document.getElementById('stock-brand').value.trim();
    const supplier = document.getElementById('stock-supplier').value.trim();
    const batchId = document.getElementById('stock-batch-id')?.value || '';
    const quantity = parseInt(document.getElementById('stock-quantity').value, 10) || 0;
    const buyingPrice = parseFloat(document.getElementById('stock-cost-price').value) || 0;
    const minWholesalePrice = parseFloat(document.getElementById('stock-wholesale-price').value) || 0;
    const minRetailPrice = parseFloat(document.getElementById('stock-retail-price').value) || 0;

    if (!name) {
      window.III_State.showToast('Please enter garment name', 'warning');
      return;
    }

    if (quantity < 0) {
      window.III_State.showToast('Quantity cannot be negative', 'warning');
      return;
    }

    if (buyingPrice <= 0 || minRetailPrice <= 0) {
      window.III_State.showToast('Please provide valid Cost and Retail prices in RWF', 'warning');
      return;
    }

    const imagesArray = this.uploadedImages.filter(Boolean);
    const primaryImage = imagesArray[0] || (this.editingItemId ? (this.stockList.find(i => i.id === this.editingItemId)?.image || '') : '');

    const finalLetter = this.selectedNumericSize ? '' : this.selectedLetterSize;
    const finalNumeric = this.selectedLetterSize ? '' : this.selectedNumericSize;

    const item = {
      id: this.editingItemId || `stk_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      name,
      brand: brand || 'Boutique Collection',
      category: this.selectedCategory,
      icon: this.selectedCategory.toLowerCase(),
      batchId: batchId || null,
      sizeLetter: finalLetter,
      sizeNumeric: finalNumeric,
      colorName: this.selectedColorName,
      colorHex: this.selectedColorHex,
      supplier: supplier || 'Direct Fashion Mill',
      quantity,
      initialStock: this.editingItemId ? (this.stockList.find(i => i.id === this.editingItemId)?.initialStock || quantity) : quantity,
      buyingPrice,
      minWholesalePrice: minWholesalePrice || buyingPrice * 1.3,
      minRetailPrice,
      image: primaryImage,
      images: imagesArray.length > 0 ? imagesArray : (primaryImage ? [primaryImage] : []),
      createdAt: this.editingItemId ? (this.stockList.find(i => i.id === this.editingItemId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const db = window.III_DB;
    await db.saveStockItem(item);
    await db.logAudit(this.editingItemId ? 'Stock Updated' : 'Stock Added', { name: item.name, quantity: item.quantity, batchId: item.batchId });

    window.III_State.showToast(`Garment "${item.name}" saved with ${item.images.length || 0} photo angles in RWF!`, 'success');
    window.III_State.emit('stockUpdated');

    this.resetForm();
  }

  editItem(itemId) {
    const item = this.stockList.find(i => i.id === itemId);
    if (!item) return;

    this.editingItemId = item.id;

    // Switch to Stock intake view
    window.III_App.switchTab('stock');
    if (this.activeStockView !== 'catalog') {
      document.getElementById('btn-stock-view-catalog')?.click();
    }

    document.getElementById('stock-name').value = item.name;
    document.getElementById('stock-brand').value = item.brand || '';
    document.getElementById('stock-supplier').value = item.supplier || '';
    if (document.getElementById('stock-batch-id')) {
      document.getElementById('stock-batch-id').value = item.batchId || '';
    }
    document.getElementById('stock-quantity').value = item.quantity;
    document.getElementById('stock-cost-price').value = item.buyingPrice;
    document.getElementById('stock-wholesale-price').value = item.minWholesalePrice;
    document.getElementById('stock-retail-price').value = item.minRetailPrice;

    // Category button
    document.querySelectorAll('.apparel-cat-btn').forEach(btn => {
      if (btn.dataset.category === item.category) {
        btn.click();
      }
    });

    // Letter size selection
    this.selectedLetterSize = item.sizeLetter || 'M';
    document.querySelectorAll('.size-letter-btn').forEach(btn => {
      if (btn.dataset.size === item.sizeLetter) {
        btn.classList.add('bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
        btn.classList.remove('bg-slate-900/80', 'text-slate-400', 'border-slate-800');
      } else {
        btn.classList.remove('bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
        btn.classList.add('bg-slate-900/80', 'text-slate-400', 'border-slate-800');
      }
    });

    // Numeric size selection
    this.selectedNumericSize = item.sizeNumeric || '';
    const customNumInput = document.getElementById('stock-custom-size-num');
    let matchedBtn = false;
    document.querySelectorAll('.size-num-btn').forEach(btn => {
      if (btn.dataset.size === item.sizeNumeric) {
        btn.classList.add('bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
        btn.classList.remove('bg-slate-900/80', 'text-slate-400', 'border-slate-800');
        matchedBtn = true;
      } else {
        btn.classList.remove('bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
        btn.classList.add('bg-slate-900/80', 'text-slate-400', 'border-slate-800');
      }
    });
    if (customNumInput) {
      customNumInput.value = (!matchedBtn && item.sizeNumeric) ? item.sizeNumeric : '';
    }

    // Color Swatch
    if (item.colorName) {
      document.querySelectorAll('.color-palette-btn').forEach(btn => {
        if (btn.dataset.colorName === item.colorName) {
          btn.click();
        }
      });
    }

    // Restore Multi-photo slots
    this.uploadedImages = ['', '', ''];
    const itemPhotos = (item.images && item.images.length > 0) ? item.images : (item.image ? [item.image] : []);
    itemPhotos.forEach((imgData, idx) => {
      if (idx < 3 && imgData) {
        this.uploadedImages[idx] = imgData;
        const prev = document.getElementById(`stock-img-preview-${idx}`);
        const plc = document.getElementById(`stock-img-placeholder-${idx}`);
        const rem = document.getElementById(`stock-img-remove-${idx}`);
        if (prev) {
          prev.src = imgData;
          prev.classList.remove('hidden');
        }
        if (plc) plc.classList.add('hidden');
        if (rem) {
          rem.classList.remove('hidden');
          rem.classList.add('flex');
        }
      }
    });

    // Toggle Edit Mode UI
    const formTitle = document.getElementById('stock-form-title');
    const submitBtn = document.getElementById('btn-submit-stock');
    const cancelBtn = document.getElementById('btn-cancel-stock-edit');

    if (formTitle) formTitle.textContent = 'Edit Apparel Item';
    if (submitBtn) submitBtn.textContent = 'Update Item in RWF';
    if (cancelBtn) cancelBtn.classList.remove('hidden');

    // Trigger margin update
    const costInput = document.getElementById('stock-cost-price');
    if (costInput) costInput.dispatchEvent(new Event('input'));
  }

  async deleteItem(itemId) {
    const item = this.stockList.find(i => i.id === itemId);
    if (!item) return;

    const verified = await window.III_Auth.promptPinModal({
      title: 'Authorize Stock Deletion',
      subtitle: `Enter Master Admin PIN to permanently delete "${item.name}"`,
      requireAdmin: true
    });

    if (verified) {
      await window.III_DB.deleteStockItem(itemId);
      await window.III_DB.logAudit('Stock Deleted', { id: itemId, name: item.name });
      window.III_State.showToast(`Deleted "${item.name}"`, 'info');
      window.III_State.emit('stockUpdated');
    }
  }

  resetForm() {
    this.editingItemId = null;
    this.uploadedImages = ['', '', ''];
    this.uploadedImageData = '';
    this.selectedLetterSize = 'M';
    this.selectedNumericSize = '';

    const form = document.getElementById('form-add-stock');
    if (form) form.reset();

    // Reset Letter Sizing to M
    document.querySelectorAll('.size-letter-btn').forEach(btn => {
      if (btn.dataset.size === 'M') {
        btn.classList.add('bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
        btn.classList.remove('bg-slate-900/80', 'text-slate-400', 'border-slate-800');
      } else {
        btn.classList.remove('bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
        btn.classList.add('bg-slate-900/80', 'text-slate-400', 'border-slate-800');
      }
    });

    // Reset Numeric Sizing
    document.querySelectorAll('.size-num-btn').forEach(btn => {
      btn.classList.remove('bg-blue-600', 'text-white', 'border-blue-600', 'font-bold');
      btn.classList.add('bg-slate-900/80', 'text-slate-400', 'border-slate-800');
    });
    const customNumInput = document.getElementById('stock-custom-size-num');
    if (customNumInput) customNumInput.value = '';

    // Reset all 3 photo slots
    [0, 1, 2].forEach(slotIdx => {
      const input = document.getElementById(`stock-img-file-${slotIdx}`);
      const prev = document.getElementById(`stock-img-preview-${slotIdx}`);
      const plc = document.getElementById(`stock-img-placeholder-${slotIdx}`);
      const rem = document.getElementById(`stock-img-remove-${slotIdx}`);
      if (input) input.value = '';
      if (prev) {
        prev.src = '';
        prev.classList.add('hidden');
      }
      if (plc) plc.classList.remove('hidden');
      if (rem) {
        rem.classList.add('hidden');
        rem.classList.remove('flex');
      }
    });

    const formTitle = document.getElementById('stock-form-title');
    const submitBtn = document.getElementById('btn-submit-stock');
    const cancelBtn = document.getElementById('btn-cancel-stock-edit');

    if (formTitle) formTitle.textContent = 'Add Apparel to Inventory';
    if (submitBtn) submitBtn.textContent = 'Register Garment in RWF';
    if (cancelBtn) cancelBtn.classList.add('hidden');
  }
}

window.III_Stock = new IIIStock();
