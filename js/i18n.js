/**
 * III Inventory - Luxury Haute Couture Bilingual Localization Engine
 * Languages Supported: Kinyarwanda (rw) & English (en)
 */

const DICTIONARY = {
  en: {
    // Nav & Shell
    "nav_dashboard": "Executive",
    "nav_pos": "Sell / POS",
    "nav_stock": "Stock / Batches",
    "nav_expenses": "Expenses",
    "nav_admin": "Admin Suite",
    "btn_theme_toggle": "Theme",
    "btn_language": "Language",
    "lang_name_rw": "Ikinyarwanda",
    "lang_name_en": "English",

    // Dashboard KPIs & Leading Points
    "kpi_total_revenue": "Gross Sales Revenue",
    "kpi_net_profit": "Net Pure Profit",
    "kpi_stock_valuation": "Stock Valuation",
    "kpi_client_debts": "Client Receivables / Debts",
    "kpi_today_expenses": "Operational Expenses",
    "kpi_total_garments": "Garments in Stock",
    "kpi_low_stock_alert": "Low Stock Items",
    "kpi_top_sellers": "Top Performing Haute Garments",
    "kpi_revenue_pace": "Boutique Sales Velocity",
    "section_quick_actions": "Rapid Operations",
    "btn_quick_sale": "+ New POS Sale",
    "btn_quick_batch": "+ Consignment Batch",
    "btn_quick_garment": "+ Single Garment",
    "btn_quick_expense": "+ Record Expense",

    // POS & Selling Flow
    "pos_title": "Haute Couture POS Terminal",
    "pos_search_placeholder": "Search garments by title, brand, size...",
    "pos_camera_scan": "Camera Search",
    "pos_cart_title": "Selected Boutique Garments",
    "pos_empty_cart": "No garments added to cart yet. Select from the catalog to ring up.",
    "pos_client_name": "Client / VIP Customer Name",
    "pos_client_phone": "Phone / WhatsApp Number",
    "pos_discount_label": "VIP Privilege Discount",
    "pos_payment_method": "Payment Settlement Method",
    "pos_pay_cash": "Cash in Hand",
    "pos_pay_momo": "MTN / Airtel Mobile Money",
    "pos_pay_card": "POS Card Terminal",
    "pos_pay_debt": "Store Credit / Debt Agreement",
    "pos_deposit_paid": "Initial Deposit Paid (RWF)",
    "pos_debt_due_date": "Agreed Due Date",
    "pos_btn_complete": "Complete Sale & Issue Receipt",
    "pos_receipt_title": "Digital Boutique Receipt",
    "pos_receipt_whatsapp": "Share via WhatsApp",
    "pos_receipt_print": "Print Thermal Receipt",

    // Stock & Batches Hub
    "stock_title": "Atelier Garments & Consignment Batches",
    "stock_tab_garments": "Individual Garments",
    "stock_tab_batches": "International Consignment Batches",
    "stock_btn_new_batch": "+ New Consignment Batch Intake",
    "stock_btn_new_garment": "+ Register New Garment",
    "stock_buying_price": "Buying Price",
    "stock_retail_price": "Retail Price",
    "stock_wholesale_price": "Wholesale Price",
    "stock_landed_cost": "True Landed Cost",
    "stock_expected_batch_profit": "Projected Batch Net Profit",
    "stock_profit_not_less": "Expected Profit: Not less than",
    "stock_size_letter": "Standard Letter Size",
    "stock_size_num": "Numeric Index (28 to 64)",
    "stock_color": "Garment Hue / Color",
    "stock_quantity": "Quantity (Units)",
    "stock_garment_name": "Garment / Collection Title",
    "stock_brand": "Designer Atelier / Brand",
    "stock_category": "Fashion Category",
    "stock_photo_gallery": "Garment Multi-Angle Gallery (Up to 3 Photos)",
    "stock_btn_take_photo": "Camera",
    "stock_btn_upload_photo": "Upload",

    // Consignment Batch Modal
    "batch_modal_title": "International Consignment Batch Intake Hub",
    "batch_code": "Consignment Lot Code",
    "batch_supplier": "Supplier / Sourcing Origin (e.g. Guangzhou / Milan / Dubai)",
    "batch_arrival_date": "Arrival / Intake Date",
    "batch_expenses_title": "Direct Batch Expenses (Shipping, Air Cargo, Customs, Logistics)",
    "batch_stage_item_title": "Garments in This Batch Lot",
    "batch_btn_stage_item": "+ Stage Garment Line to Batch Lot",
    "batch_intelligence_title": "Consignment Cost Allocation & Loss-Prevention Intelligence",
    "batch_summary_title": "Consignment Lot Financial Summary",
    "batch_btn_save_all": "✓ Complete Batch Intake & Register All Items",

    // Expenses Hub
    "exp_title": "Operational Boutique Expenses",
    "exp_btn_add": "+ Record New Expense",
    "exp_purpose": "Expense Title / Purpose",
    "exp_amount": "Amount (RWF)",
    "exp_category": "Expense Classification",

    // Admin & Auth
    "admin_title": "Executive Administration & Audit Suite",
    "auth_enter_pin": "Enter 4-Digit Security PIN",
    "auth_welcome": "Welcome to III Inventory Suite",
    "auth_create_account": "Create New Staff Account",
    "auth_login_btn": "Authorize & Enter",
    "auth_switch_lang": "Kina Kinyarwanda / Switch to Kinyarwanda"
  },

  rw: {
    // Nav & Shell
    "nav_dashboard": "Ibanze / Dashboard",
    "nav_pos": "Kugurisha / POS",
    "nav_stock": "Ububiko / Batches",
    "nav_expenses": "Amafaranga Yasohotse",
    "nav_admin": "Ubuyobozi Bukuru",
    "btn_theme_toggle": "Urumuri",
    "btn_language": "Ururimi",
    "lang_name_rw": "Ikinyarwanda",
    "lang_name_en": "English",

    // Dashboard KPIs & Leading Points
    "kpi_total_revenue": "Amafaranga Yinjiye Yose",
    "kpi_net_profit": "Inyungu Isukuye",
    "kpi_stock_valuation": "Agaciro k'Ububiko Bwose",
    "kpi_client_debts": "Imyenda Iri mu Bakiriya",
    "kpi_today_expenses": "Amafaranga Yasohotse",
    "kpi_total_garments": "Imyenda Iri mu Bubiko",
    "kpi_low_stock_alert": "Ibicuruzwa Birimo Gushira",
    "kpi_top_sellers": "Imyenda Yagurishijwe Cyane",
    "kpi_revenue_pace": "Umuvuduko w'Icuruza",
    "section_quick_actions": "Ibikorwa by'Ibanze",
    "btn_quick_sale": "+ Gurisha Igicuruzwa",
    "btn_quick_batch": "+ Injiza Batch / Ikaroti Nshya",
    "btn_quick_garment": "+ Ongeramo Umwenda",
    "btn_quick_expense": "+ Andika Ayasohotse",

    // POS & Selling Flow
    "pos_title": "Ahabarirwa Icuruza (POS)",
    "pos_search_placeholder": "Shakisha igicuruzwa ukoresheje izina, ikirango, ingano...",
    "pos_camera_scan": "Gushakisha n'Ifoto",
    "pos_cart_title": "Ibyatoranyijwe Kugurishwa",
    "pos_empty_cart": "Nta myenda irashyirwa ku rutonde. Kanda ku mwenda mu bubiko kugira ngo ugurishe.",
    "pos_client_name": "Izina ry'Umukiriya",
    "pos_client_phone": "Nimero ya Telefone / WhatsApp",
    "pos_discount_label": "Kugabanyirizaho (Disikawunti)",
    "pos_payment_method": "Uburyo bwo Kwishyura",
    "pos_pay_cash": "Amafaranga mu Ntoki (Cash)",
    "pos_pay_momo": "Mobile Money (MTN / Airtel)",
    "pos_pay_card": "Ikarita ya Banki (POS)",
    "pos_pay_debt": "Umwenda (Kwishyura Nyuma)",
    "pos_deposit_paid": "Ayishyuweho Mbere (Avansi RWF)",
    "pos_debt_due_date": "Itariki yo Kwishyuriraho",
    "pos_btn_complete": "Emeza Icuruza & Tanga Inyemezabwishyu",
    "pos_receipt_title": "Inyemezabwishyu y'Icuruza",
    "pos_receipt_whatsapp": "Ohereza kuri WhatsApp",
    "pos_receipt_print": "Gucapa Inyemezabwishyu",

    // Stock & Batches Hub
    "stock_title": "Ububiko bw'Imyenda n'Amakaroti (Batches)",
    "stock_tab_garments": "Imyenda Yose",
    "stock_tab_batches": "Amakaroti / Batches Zinjijwe",
    "stock_btn_new_batch": "+ Injiza Batch / Ikaroti Nshya",
    "stock_btn_new_garment": "+ Andika Umwenda Mushya",
    "stock_buying_price": "Igiciro Cyaguzwe",
    "stock_retail_price": "Igiciro cya Detaye",
    "stock_wholesale_price": "Ikiranguzo",
    "stock_landed_cost": "Igiciro Nyamukuru cy'Umwenda (Cost + Transport)",
    "stock_expected_batch_profit": "Inyungu Iteganyijwe muri iyi Batch",
    "stock_profit_not_less": "Inyungu iteganyijwe: Ntabwo iri munsi ya",
    "stock_size_letter": "Ingano y'Inyuguti (XS kugeza 4XL)",
    "stock_size_num": "Ingano y'Imibare (28 kugeza 64)",
    "stock_color": "Ibara ry'Umwenda",
    "stock_quantity": "Umubare w'Imyenda (Pieces)",
    "stock_garment_name": "Izina ry'Umwenda / Icyiciro",
    "stock_brand": "Ikirango / Atelier Brand",
    "stock_category": "Ubwoko bw'Umwenda",
    "stock_photo_gallery": "Amafoto y'Umwenda (Amafoto Agerekeranye 3)",
    "stock_btn_take_photo": "Kamera",
    "stock_btn_upload_photo": "Hitamo",

    // Consignment Batch Modal
    "batch_modal_title": "Kwinjiza Ikaroti / Batch Nshya y'Ibicuruzwa",
    "batch_code": "Kode y'Ikaroti (Batch Number)",
    "batch_supplier": "Aho Byavuye / Umucuruzi (Urugero: Guangzhou, Dubai, Milan)",
    "batch_arrival_date": "Itariki Byahagereyeho",
    "batch_expenses_title": "Amafaranga Yasohotse ku Ikaroti (Ubwikorezi, Gasutamo, Flight Cargo)",
    "batch_stage_item_title": "Imyenda iri muri iyi Karoti",
    "batch_btn_stage_item": "+ Ongeraho Uyu Mwenda muri iyi Batch",
    "batch_intelligence_title": "Ubusesenguzi bw'Inyungu n'Igiciro Nyamukuru",
    "batch_summary_title": "Incamake y'Imibare y'iyi Batch Yose",
    "batch_btn_save_all": "✓ Emeza Kwinjiza iyi Batch n'Imyenda Yose",

    // Expenses Hub
    "exp_title": "Amafaranga Yasohotse mu Bucuruzi",
    "exp_btn_add": "+ Andika Ayasohotse Mashya",
    "exp_purpose": "Icyo Amafaranga Yakoreshejwe",
    "exp_amount": "Amafaranga (RWF)",
    "exp_category": "Icyiciro cy'Amafaranga",

    // Admin & Auth
    "admin_title": "Ubuyobozi Bukuru & Igenzura ry'Imari",
    "auth_enter_pin": "Shyiramo Umubare w'Ibanga (PIN)",
    "auth_welcome": "Ikaze muri Sisitemu ya III Inventory",
    "auth_create_account": "Fungura Konti y'Umukozi Mushya",
    "auth_login_btn": "Injira muri Sisitemu",
    "auth_switch_lang": "Switch to English"
  }
};

class IIILocalization {
  constructor() {
    this.currentLang = localStorage.getItem('iii_app_lang') || 'rw'; // Default to friendly simple Kinyarwanda
    this.dictionary = DICTIONARY;
  }

  t(key, fallback = '') {
    const langDict = this.dictionary[this.currentLang] || this.dictionary['rw'];
    return langDict[key] || this.dictionary['en'][key] || fallback || key;
  }

  setLanguage(lang) {
    if (lang !== 'en' && lang !== 'rw') lang = 'rw';
    this.currentLang = lang;
    localStorage.setItem('iii_app_lang', lang);
    this.applyTranslations();
    
    // Update language badge/toggle UI
    const langBadge = document.getElementById('header-active-lang-badge');
    if (langBadge) {
      langBadge.textContent = lang === 'rw' ? '🇷🇼 RW' : '🇬🇧 EN';
    }

    if (window.III_State) {
      window.III_State.emit('languageChanged', lang);
    }
  }

  toggleLanguage() {
    this.setLanguage(this.currentLang === 'rw' ? 'en' : 'rw');
  }

  applyTranslations() {
    // 1. Elements with data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const translation = this.t(key);
      if (translation) {
        el.textContent = translation;
      }
    });

    // 2. Elements with data-i18n-placeholder
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      const translation = this.t(key);
      if (translation) {
        el.setAttribute('placeholder', translation);
      }
    });

    // 3. Elements with data-i18n-title
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      const translation = this.t(key);
      if (translation) {
        el.setAttribute('title', translation);
      }
    });

    // Update document title if needed
    document.documentElement.lang = this.currentLang;
  }

  promptLanguageSelection() {
    const hasChosen = localStorage.getItem('iii_app_lang_chosen');
    if (!hasChosen) {
      const modal = document.getElementById('language-select-modal');
      if (modal) {
        modal.classList.remove('modal-hidden');
      }
    }
  }

  selectLanguage(lang) {
    this.selectLanguageAndProceed(lang);
  }

  selectLanguageAndProceed(lang) {
    this.setLanguage(lang);
    localStorage.setItem('iii_app_lang_chosen', 'true');
    const modal = document.getElementById('language-select-modal');
    if (modal) {
      modal.classList.add('modal-hidden');
    }
  }
}

window.III_I18n = new IIILocalization();
