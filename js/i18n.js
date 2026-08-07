/**
 * III Inventory - Luxury Haute Couture Bilingual Localization Engine
 * Languages Supported: Kinyarwanda (rw) & English (en)
 * Complete native translation for all user roles: Floor Staff, Boutique Manager, Master Admin, and Developer.
 */

const DICTIONARY = {
  en: {
    // Nav & Shell
    "nav_dashboard": "Executive",
    "nav_sales": "Sales POS",
    "nav_stock": "Stock & Batches",
    "nav_expenses": "Expenses",
    "nav_admin": "Valuation & Debt",
    "btn_theme_toggle": "Theme",
    "btn_language": "Language",
    "lang_name_rw": "Ikinyarwanda",
    "lang_name_en": "English",
    "topbar_network_online": "Online",
    "topbar_network_offline": "Offline Local Mode",
    "topbar_operator_prefix": "Operator:",
    "btn_lock_app": "Lock App",
    "btn_privacy_toggle": "Toggle Confidential Masking",

    // Dashboard KPIs & Analytics
    "kpi_total_revenue": "Gross Sales Revenue",
    "kpi_gross_profit": "Gross Profit",
    "kpi_net_profit": "Net Pure Profit",
    "kpi_units_sold": "Garments Sold",
    "kpi_stock_valuation": "Stock Valuation",
    "kpi_client_debts": "Client Receivables / Debts",
    "kpi_today_expenses": "Operational Expenses",
    "kpi_total_garments": "Garments in Stock",
    "kpi_low_stock_alert": "Low Stock Items",
    "kpi_top_sellers": "Top Performing Haute Garments",
    "kpi_revenue_pace": "Boutique Sales Velocity",
    "kpi_tap_for_analysis": "🔍 Tap for Deep Analysis",
    "kpi_margin_suffix": "Margin",
    "kpi_after_overheads": "After Overheads",
    "kpi_apparel_turnover": "Apparel Turnover",
    "kpi_realized_inflow": "Realized Inflow",
    "timeframe_today": "Today",
    "timeframe_week": "Week",
    "timeframe_month": "Month",
    "timeframe_year": "Year",
    "timeframe_all": "All Time",
    "tender_collections_title": "Tender Collections",
    "tender_cash": "Cash Register",
    "tender_momo": "MTN / Airtel Mobile Money",
    "tender_pos": "POS Card Terminal",
    "tender_debt": "Store Credit & Client Debts",
    "section_quick_actions": "Rapid Operations",
    "btn_quick_sale": "+ New POS Sale",
    "btn_quick_batch": "+ Consignment Batch",
    "btn_quick_garment": "+ Single Garment",
    "btn_quick_expense": "+ Record Expense",

    // POS & Selling Flow
    "pos_title": "Haute Couture POS Terminal",
    "pos_retail_mode": "Retail Pricing",
    "pos_wholesale_mode": "Wholesale Tier",
    "pos_search_placeholder": "Search garments by title, brand, size, color...",
    "pos_camera_scan": "Camera Search",
    "pos_cat_all": "All Apparel",
    "pos_cat_jackets": "🧥 Suits & Blazers",
    "pos_cat_shirts": "👔 Shirts & Tops",
    "pos_cat_jeans": "👖 Jeans & Trousers",
    "pos_cat_polos": "👕 Polos & Tees",
    "pos_cat_dresses": "👗 Dresses & Gowns",
    "pos_cat_shoes": "👞 Footwear & Loafers",
    "pos_cat_accessories": "👜 Accessories & Belts",
    "pos_cart_title": "Selected Boutique Garments",
    "pos_empty_cart": "No garments added to cart yet. Select from the catalog to ring up.",
    "pos_client_name": "Client / VIP Customer Name",
    "pos_client_phone": "Phone / WhatsApp Number",
    "pos_discount_label": "VIP Privilege Discount (RWF)",
    "pos_payment_method": "Payment Settlement Method",
    "pos_pay_cash": "Cash in Hand",
    "pos_pay_momo": "Mobile Money (MTN / Airtel)",
    "pos_pay_card": "POS Card Terminal",
    "pos_pay_debt": "Store Credit / Debt Agreement",
    "pos_deposit_paid": "Initial Deposit Paid (RWF)",
    "pos_debt_due_date": "Agreed Due Date",
    "pos_btn_complete": "Complete Sale & Issue Receipt",
    "pos_stock_out": "Sold Out",
    "pos_stock_low": "⚠️ Low Stock",
    "pos_stock_normal": "in stock",
    "pos_min_price_warning": "Warning: Entered price is below allowable minimum cost!",

    // Digital Receipt
    "receipt_title": "Digital Boutique Receipt",
    "receipt_store_title": "III INVENTORY KIGALI",
    "receipt_tagline": "Luxury Haute Couture & Atelier Apparel",
    "receipt_number_label": "Receipt No:",
    "receipt_date_label": "Date & Time:",
    "receipt_client_label": "VIP Client:",
    "receipt_staff_label": "Served By:",
    "receipt_col_item": "Garment Description",
    "receipt_col_qty": "Qty",
    "receipt_col_price": "Unit Price",
    "receipt_col_total": "Total",
    "receipt_subtotal": "Subtotal",
    "receipt_discount": "VIP Discount",
    "receipt_grand_total": "Total Settled (RWF)",
    "receipt_paid_amount": "Amount Paid",
    "receipt_balance_due": "Balance Remaining",
    "receipt_method_label": "Payment Tender:",
    "receipt_whatsapp_btn": "Share via WhatsApp",
    "receipt_print_btn": "Print Thermal Receipt",
    "receipt_new_sale_btn": "+ New Sale",
    "receipt_thank_you": "Thank you for choosing III Inventory Kigali! We appreciate your patronage.",

    // Stock & Batches Hub
    "stock_title": "Atelier Garments & Consignment Batches",
    "stock_tab_garments": "Individual Garments",
    "stock_tab_batches": "Consignment Batches",
    "stock_btn_new_batch": "+ New Consignment Batch Intake",
    "stock_btn_new_garment": "+ Register New Garment",
    "stock_search_placeholder": "Search catalog by name, brand, color, batch...",
    "stock_buying_price": "Buying Price (RWF)",
    "stock_retail_price": "Retail Price (RWF)",
    "stock_wholesale_price": "Wholesale Price (RWF)",
    "stock_landed_cost": "True Landed Cost (RWF)",
    "stock_expected_batch_profit": "Projected Batch Net Profit",
    "stock_profit_not_less": "Expected Profit: Not less than",
    "stock_size_letter": "Standard Letter Sizing",
    "stock_size_num": "Numeric Index (28 to 64)",
    "stock_color": "Garment Hue / Color",
    "stock_quantity": "Quantity (Units)",
    "stock_garment_name": "Garment / Collection Title",
    "stock_brand": "Designer Atelier / Brand",
    "stock_category": "Fashion Category",
    "stock_photo_gallery": "Garment Multi-Angle Gallery (Up to 3 Photos)",
    "stock_btn_take_photo": "Camera",
    "stock_btn_upload_photo": "Upload Photo",
    "stock_edit_modal_title": "Edit Garment Specification",
    "stock_delete_confirm": "Are you sure you want to permanently delete this garment?",

    // Consignment Batch Modal
    "batch_modal_title": "International Consignment Batch Intake Hub",
    "batch_section_1": "1. Consignment Lot Identification",
    "batch_section_2": "2. Consignment Direct Expenses (Freight, Customs, Taxes)",
    "batch_section_3": "3. Add Garments to this Batch",
    "batch_section_4": "4. Consignment Financial Realization Summary",
    "batch_code": "Batch Code / Lot Name *",
    "batch_supplier": "Supplier / Sourcing Origin Atelier *",
    "batch_arrival_date": "Intake / Arrival Date",
    "batch_notes": "Consignment Memo / Notes",
    "batch_expenses_title": "Batch Direct Costs",
    "batch_add_cost_btn": "+ Add Cost",
    "batch_intelligence_title": "International Consignment Lot Intelligence",
    "batch_intelligence_desc": "When sourcing a mixed batch, factory buying prices and freight/customs expenses are allocated across all pieces. Live calculations ensure you price accurately and never sell at a loss.",
    "batch_summary_expenses": "Direct Expenses",
    "batch_summary_garments": "Garment Buying Total",
    "batch_summary_capital": "Total Consignment Capital",
    "batch_summary_profit": "Est. Retail Profit",
    "batch_btn_stage_item": "+ Stage Garment Line to Batch Lot",
    "batch_btn_save_all": "Save Consignment Batch & Register All Garments in RWF",

    // Debt Ledger & Installments
    "debt_title": "Client Debt & Receivables Ledger",
    "debt_filter_all": "All Debt Records",
    "debt_filter_unsettled": "Active Unsettled Debts",
    "debt_filter_settled": "Fully Settled",
    "debt_search_placeholder": "Search client name, phone, garment...",
    "debt_col_client": "VIP Client",
    "debt_col_item": "Garment Item",
    "debt_col_total": "Total Value",
    "debt_col_paid": "Paid So Far",
    "debt_col_balance": "Balance Remaining",
    "debt_col_due": "Agreed Due Date",
    "debt_col_status": "Status",
    "debt_col_actions": "Actions",
    "debt_action_pay": "Record Payment",
    "debt_status_settled": "Fully Settled",
    "debt_status_active": "Pending Balance",
    "debt_status_overdue": "Overdue Alert",
    "debt_modal_title": "Debt Settlement & Installment Manager",
    "debt_installment_label": "Installment Amount to Collect (RWF)",
    "debt_installment_notes": "Payment Reference / Note",
    "debt_btn_save_installment": "✓ Confirm & Apply Installment Payment",
    "debt_payment_history": "Installment Payment History",
    "debt_cleared_msg": "DEBT CLEARED — Account Fully Settled!",

    // Expenses Hub
    "exp_title": "Operational Boutique Expenses",
    "exp_btn_add": "+ Record New Expense",
    "exp_purpose": "Expense Title / Purpose",
    "exp_amount": "Amount (RWF)",
    "exp_category": "Expense Classification",
    "exp_auto_need": "🛡️ Auto: Essential Need",
    "exp_auto_want": "✨ Auto: Discretionary Want",
    "exp_filter_all": "All Expenses",
    "exp_filter_need": "Essential Needs",
    "exp_filter_want": "Discretionary Wants",
    "exp_history_title": "Expense Register History",

    // Admin Suite & Staff Security
    "admin_title": "Executive Administration & Audit Suite",
    "admin_store_identity": "Boutique Identity & Multi-Branch Profile",
    "admin_store_name_label": "Store Front Title",
    "admin_owner_name_label": "Executive Owner / Master Admin",
    "admin_staff_roster_title": "Staff Roster & 4-Digit Security PINs",
    "admin_btn_add_staff": "+ Add Staff Account",
    "admin_master_pin_title": "Master Executive Security PIN",
    "admin_lock_to_staff": "Lock App to Restricted Staff Mode",
    "admin_export_reports": "Filtered Export Reports",
    "admin_btn_export_csv": "CSV File",
    "admin_btn_export_pdf": "Export PDF",
    "admin_btn_print_view": "Print View",
    "admin_btn_reset_clean": "Reset Store to 0 RWF (Clean)",
    "admin_btn_seed_demo": "Seed Demo Records",
    "admin_staff_modal_title": "Add Staff Account",
    "admin_staff_modal_sub": "Configure floor member permissions and 4-digit PIN",
    "admin_pin_reset_title": "Quick PIN Reset & Security Audit",

    // Developer & System Administrator (PIN: 8614)
    "dev_title": "Developer & System Administrator Console",
    "dev_badge": "👑 Root Architect God-Mode (PIN 8614)",
    "dev_sub_overview": "Overview Analytics",
    "dev_sub_shops": "Shop Directory & PINs",
    "dev_sub_users": "User Activity & Usage",
    "dev_sub_backup": "Data Protection & Backup",
    "dev_kpi_total_rev": "System Total Revenue",
    "dev_kpi_stock_val": "System Stock Valuation",
    "dev_kpi_sales_count": "Total Completed Sales",
    "dev_kpi_health": "System Health Index",
    "dev_btn_backup_json": "Export Full JSON Backup",
    "dev_btn_restore_json": "Restore from JSON Backup",
    "dev_btn_checkpoint": "Save Safety Checkpoint",
    "dev_btn_doctor": "Run Database Doctor",
    "dev_audit_trail_title": "PIN Access Security Audit Trail",
    "dev_action_stream_title": "Live Real-Time Action Stream",
    "dev_telemetry_title": "Live Console Telemetry & Logs",

    // Auth & Keypad
    "auth_enter_pin": "Enter 4-Digit Security PIN",
    "auth_pin_sub": "Key in your 4-digit security PIN to access the boutique suite",
    "auth_welcome": "Welcome to III Inventory Suite",
    "auth_login_btn": "Authorize & Enter",
    "auth_switch_lang": "Switch to Kinyarwanda / Koresha Ikinyarwanda"
  },

  rw: {
    // Nav & Shell
    "nav_dashboard": "Executive",
    "nav_sales": "Gurishya (POS)",
    "nav_stock": "Ububiko n'Amakaroti",
    "nav_expenses": "Amafaranga Yasohotse",
    "nav_admin": "Imari n'Amadeni",
    "nav_developer": "Umuhanga (Developer)",
    "btn_theme_toggle": "Hindura Ikubitiro",
    "btn_language": "Ururimi",
    "lang_name_rw": "Ikinyarwanda",
    "lang_name_en": "English",
    "topbar_network_online": "Interineti Iriho",
    "topbar_network_offline": "Nta Interineti (Offline)",
    "topbar_operator_prefix": "Ukora:",
    "btn_lock_app": "Funga Sisitemu",
    "btn_privacy_toggle": "Hisha / Erekana Amakuru y'Amafaranga",

    // Dashboard KPIs & Analytics
    "kpi_total_revenue": "Amafaranga Yose Yinjiye mu Bucuruzi",
    "kpi_gross_profit": "Inyungu Rusange (Gross Profit)",
    "kpi_net_profit": "Inyungu Isukuye Nyayo (Net Profit)",
    "kpi_units_sold": "Imyenda Yagurishijwe (Pieces Sold)",
    "kpi_stock_valuation": "Agaciro k'Ububiko Bwose mu RWF",
    "kpi_client_debts": "Amadeni Agomba Kwishyurwa n'Abakiriya",
    "kpi_today_expenses": "Amafaranga Yasohotse mu Bucuruzi",
    "kpi_total_garments": "Imyenda Yose Iri mu Bubiko",
    "kpi_low_stock_alert": "Imyenda Irimo Gushira mu Bubiko",
    "kpi_top_sellers": "Imyenda Iri Kugurishwa Cyane",
    "kpi_revenue_pace": "Umuvuduko w'Imicungire y'Iduka",
    "kpi_tap_for_analysis": "🔍 Kanda Hano Ubone Ubusesenguzi Bwimbitse",
    "kpi_margin_suffix": "Inyungu ku Ijana",
    "kpi_after_overheads": "Bikuwemo Ibisohoka Byose",
    "kpi_apparel_turnover": "Uko Imyenda Igurwa Ikagurwa",
    "kpi_realized_inflow": "Amafaranga Yakiriwe Koko",
    "timeframe_today": "Uyu Munsi",
    "timeframe_week": "Iyi Cyumweru",
    "timeframe_month": "Uku Kwezi",
    "timeframe_year": "Uyu Mwaka",
    "timeframe_all": "Igihe Cyose",
    "tender_collections_title": "Uburyo Amafaranga Yinjiyemo",
    "tender_cash": "Amafaranga mu Ntoki (Cash)",
    "tender_momo": "Mobile Money (MTN / Airtel)",
    "tender_pos": "Ikarita ya Banki (POS Card)",
    "tender_debt": "Amadeni y'Abakiriya (Ntirayishyurwa)",
    "section_quick_actions": "Ibikorwa Byihuse",
    "btn_quick_sale": "+ Tangira Icuruza Rishya",
    "btn_quick_batch": "+ Injiza Ikaroti / Batch Nshya",
    "btn_quick_garment": "+ Andika Umwenda Mushya",
    "btn_quick_expense": "+ Andika Amafaranga Yasohotse",

    // POS & Selling Flow
    "pos_title": "Ahabarirwa Icuruza (POS Terminal)",
    "pos_retail_mode": "Igiciro cya Detaye (Retail)",
    "pos_wholesale_mode": "Ikiranguzo (Wholesale)",
    "pos_search_placeholder": "Shakisha umwenda ukoresheje izina, ikirango, ingano, ibara...",
    "pos_camera_scan": "Gushakisha n'Ifoto",
    "pos_cat_all": "Imyenda Yose",
    "pos_cat_jackets": "🧥 Amakote & Suits",
    "pos_cat_shirts": "👔 Amashati & Tops",
    "pos_cat_jeans": "👖 Amapantalo & Jeans",
    "pos_cat_polos": "👕 Polos & T-shirts",
    "pos_cat_dresses": "👗 Amakanzu",
    "pos_cat_shoes": "👞 Inkweto",
    "pos_cat_accessories": "👜 Imikandara & Ibindi",
    "pos_cart_title": "Imyenda Yatoranyijwe Kugurishwa",
    "pos_empty_cart": "Nta mwenda uratoranywa. Kanda ku mwenda mu rutonde kugira ngo ugurishe.",
    "pos_client_name": "Izina ry'Umukiriya / VIP",
    "pos_client_phone": "Nimero ya Telefone / WhatsApp",
    "pos_discount_label": "Disikawunti / Kugabanyirizaho (RWF)",
    "pos_payment_method": "Uburyo bwo Kwishyura",
    "pos_pay_cash": "Amafaranga mu Ntoki (Cash)",
    "pos_pay_momo": "Mobile Money (MTN / Airtel)",
    "pos_pay_card": "Ikarita ya Banki (POS Card)",
    "pos_pay_debt": "Umwenda (Kwishyura Nyuma)",
    "pos_deposit_paid": "Ayishyuweho Mbere (Avansi RWF)",
    "pos_debt_due_date": "Itariki yo Kwishyuraho",
    "pos_btn_complete": "Emeza Icuruza & Tanga Inyemezabwishyu",
    "pos_stock_out": "Yashize mu Bubiko",
    "pos_stock_low": "⚠️ Iri Gusozwa",
    "pos_stock_normal": "ziri mu bubiko",
    "pos_min_price_warning": "Iburira: Igiciro washyizemo kiri munsi y'igiciro nyakuri cy'umwenda!",

    // Digital Receipt
    "receipt_title": "Inyemezabwishyu y'Icuruza",
    "receipt_store_title": "III INVENTORY KIGALI",
    "receipt_tagline": "Ububiko bw'Imyenda n'Ubudozi Mpuzamahanga",
    "receipt_number_label": "Nimero y'Inyemezabwishyu:",
    "receipt_date_label": "Itariki n'Isaha:",
    "receipt_client_label": "Umukiriya VIP:",
    "receipt_staff_label": "Yakirijwe na:",
    "receipt_col_item": "Izina ry'Umwenda",
    "receipt_col_qty": "Umubare",
    "receipt_col_price": "Igiciro",
    "receipt_col_total": "Hamwe",
    "receipt_subtotal": "Igiteranyo",
    "receipt_discount": "Disikawunti",
    "receipt_grand_total": "Ayishyuwe Yose (RWF)",
    "receipt_paid_amount": "Ayatanzwe",
    "receipt_balance_due": "Asigaye Kwishyurwa",
    "receipt_method_label": "Uburyo bwo Kwishyura:",
    "receipt_whatsapp_btn": "Ohereza kuri WhatsApp",
    "receipt_print_btn": "Gucapa Inyemezabwishyu",
    "receipt_new_sale_btn": "+ Icuruza Rishya",
    "receipt_thank_you": "Murakoze guhitamo III Inventory Kigali! Twishimiye kubakorera.",

    // Stock & Batches Hub
    "stock_title": "Ububiko bw'Imyenda n'Amakaroti (Batches)",
    "stock_tab_garments": "Imyenda Iri mu Bubiko",
    "stock_tab_batches": "Amakaroti / Batches Yinjiye",
    "stock_btn_new_batch": "+ Injiza Batch / Ikaroti Nshya",
    "stock_btn_new_garment": "+ Andika Umwenda Mushya",
    "stock_search_placeholder": "Shakisha mu bubiko ukoresheje izina, ikirango, ibara, ikaroti...",
    "stock_buying_price": "Igiciro Cyaguzweho (Buying Price RWF)",
    "stock_retail_price": "Igiciro cya Detaye (Retail RWF)",
    "stock_wholesale_price": "Igiciro cy'Ikiranguzo (Wholesale RWF)",
    "stock_landed_cost": "Igiciro Nyamukuru cy'Umwenda (True Landed Cost RWF)",
    "stock_expected_batch_profit": "Inyungu Iteganyijwe kuri iyi Batch",
    "stock_profit_not_less": "Inyungu iteganyijwe: Ntabwo iri munsi ya",
    "stock_size_letter": "Ingano y'Inyuguti (XS kugeza 4XL / Free Size)",
    "stock_size_num": "Ingano y'Imibare (28 kugeza 64)",
    "stock_color": "Ibara ry'Umwenda",
    "stock_quantity": "Umubare w'Imyenda (Pieces)",
    "stock_garment_name": "Izina ry'Umwenda / Icyiciro",
    "stock_brand": "Ikirango / Atelier Brand",
    "stock_category": "Ubwoko bw'Umwenda",
    "stock_photo_gallery": "Amafoto y'Umwenda (Amafoto Agerekeranye 3)",
    "stock_btn_take_photo": "Kamera",
    "stock_btn_upload_photo": "Hitamo Ifoto",
    "stock_edit_modal_title": "Hindura Amakuru y'Umwenda",
    "stock_delete_confirm": "Uremeza neza ko ushaka gusiba burundu uyu mwenda mu bubiko?",

    // Consignment Batch Modal
    "batch_modal_title": "Kwinjiza Ikaroti / Batch Nshya y'Ibicuruzwa",
    "batch_section_1": "1. Umwirondoro w'Ikaroti (Consignment Batch)",
    "batch_section_2": "2. Amafaranga Yasohotse ku Ikaroti (Ubwikorezi, Gasutamo, Taxes)",
    "batch_section_3": "3. Ongeramo Imyenda muri iyi Batch",
    "batch_section_4": "4. Incamake y'Imibare y'iyi Batch Yose",
    "batch_code": "Kode y'Ikaroti / Izina rya Batch *",
    "batch_supplier": "Aho Byavuye / Umucuruzi (Urugero: Guangzhou, Dubai, Milan) *",
    "batch_arrival_date": "Itariki Byahagereyeho",
    "batch_notes": "Ibisobanuro / Inyandiko y'Ikaroti",
    "batch_expenses_title": "Amafaranga Yasohotse ku Ikaroti",
    "batch_add_cost_btn": "+ Ongeraho Ikiguzi",
    "batch_intelligence_title": "Ubusesenguzi bw'Inyungu n'Igiciro Nyamukuru",
    "batch_intelligence_desc": "Iyo uzanye ikaroti irimo amoko menshi y'imyenda, buri mwenda uba ufite igiciro cyo ku ruganda. Amafaranga yose y'ubwikorezi na gasutamo agabanwa mu myenda yose ku buryo ubona igiciro nyakuri n'inyungu iteganyijwe bityo ntiwigere ugurisha mu gihombo.",
    "batch_summary_expenses": "Amafaranga Yasohotse ku Batch",
    "batch_summary_garments": "Igiciro cy'Imyenda Yose Hamwe",
    "batch_summary_capital": "Amafaranga Yose Yishyuwe ku Batch",
    "batch_summary_profit": "Inyungu Iteganyijwe ya Detaye",
    "batch_btn_stage_item": "+ Ongeraho Uyu Mwenda muri iyi Batch",
    "batch_btn_save_all": "✓ Emeza Kwinjiza iyi Batch n'Imyenda Yose mu Bubiko",

    // Debt Ledger & Installments
    "debt_title": "Igitabo cy'Amadeni y'Abakiriya",
    "debt_filter_all": "Amadeni Yose",
    "debt_filter_unsettled": "Amadeni Agomba Kwishyurwa",
    "debt_filter_settled": "Amadeni Yarangiye (Yishyuwe)",
    "debt_search_placeholder": "Shakisha umukiriya, telefone, umwenda...",
    "debt_col_client": "Umukiriya VIP",
    "debt_col_item": "Umwenda Yatwaye",
    "debt_col_total": "Umwenda Wose",
    "debt_col_paid": "Ayishyuwe",
    "debt_col_balance": "Asigaye Kwishyurwa",
    "debt_col_due": "Itariki yo Kwishyura",
    "debt_col_status": "Imiterere",
    "debt_col_actions": "Ibikorwa",
    "debt_action_pay": "Kwakira Ubwishyu",
    "debt_status_settled": "Yishyuwe Yose — Yarangiye",
    "debt_status_active": "Igihombo Kiracyariho",
    "debt_status_overdue": "Irengeje Igihe Cyateganijwe",
    "debt_modal_title": "Kwakira Ubwishyu bw'Umwenda w'Umukiriya",
    "debt_installment_label": "Amafaranga Umukiriya Yishyuye Ubu (RWF)",
    "debt_installment_notes": "Ibisobanuro by'Ubwishyu (Ntibisabwa)",
    "debt_btn_save_installment": "✓ Emeza Ubwishyu bw'uyu Mwenda",
    "debt_payment_history": "Urutonde rw'Ubwishyu Bwose Bwakozwe",
    "debt_cleared_msg": "UMWENDA WARANGIYE — Amafaranga Yose Yishyuwe!",

    // Expenses Hub
    "exp_title": "Amafaranga Asigaye & Asoranywa mu Bucuruzi",
    "exp_btn_add": "+ Andika Ayasohotse Mashya",
    "exp_purpose": "Icyo Amafaranga Yakoreshejwe",
    "exp_amount": "Amafaranga (RWF)",
    "exp_category": "Icyiciro cy'Amafaranga",
    "exp_auto_need": "🛡️ Icyangombwa Cyihutirwa (Need)",
    "exp_auto_want": "✨ Icyifuzo cy'Umutako (Want)",
    "exp_filter_all": "Ayasohotse Yose",
    "exp_filter_need": "Ibyangombwa Byihutirwa",
    "exp_filter_want": "Ibyifuzo bisanzwe",
    "exp_history_title": "Urutonde rw'Amafaranga Yasohotse",

    // Admin Suite & Staff Security
    "admin_title": "Ubuyobozi Bukuru & Igenzura ry'Imari",
    "admin_store_identity": "Umwirondoro w'Iduka & Amashami",
    "admin_store_name_label": "Izina ry'Iduka",
    "admin_owner_name_label": "Amazina y'Umuyobozi Mukuru",
    "admin_staff_roster_title": "Urutonde rw'Abakozi n'Imibare y'Ibanga (PIN)",
    "admin_btn_add_staff": "+ Ongeramo Umukozi Mushya",
    "admin_master_pin_title": "Umubare w'Ibanga w'Umuyobozi Mukuru (Master PIN)",
    "admin_lock_to_staff": "Funga Sisitemu mu Bubasha bw'Abakozi",
    "admin_export_reports": "Gusohora Raporo z'Imari n'Ububiko",
    "admin_btn_export_csv": "Dosiye ya CSV",
    "admin_btn_export_pdf": "Sohora PDF",
    "admin_btn_print_view": "Kureba no Gucapa",
    "admin_btn_reset_clean": "Guhanagura Iduka Ryose (Gusubiza kuri 0 RWF)",
    "admin_btn_seed_demo": "Gushyiramo Amakuru y'Icyitegererezo (Demo)",
    "admin_staff_modal_title": "Fungura Konti y'Umukozi Mushya",
    "admin_staff_modal_sub": "Shyiraho inshingano z'umukozi n'umubare w'ibanga w'imibare 4",
    "admin_pin_reset_title": "Guhindura Umubare w'Ibanga (PIN Reset)",

    // Developer & System Administrator (PIN: 8614)
    "dev_title": "Igenzura Rikuru rya Sisitemu (Developer Console)",
    "dev_badge": "👑 Ubuyobozi bw'Umuhanga mu By'Ikoranabuhanga (Root 8614)",
    "dev_sub_overview": "Ubusesenguzi Bwimbitse (Overview Analytics)",
    "dev_sub_shops": "Amaduka & Imibare y'Ibanga (Shops & PINs)",
    "dev_sub_users": "Ibikorwa by'Abakozi (User Activity & Logs)",
    "dev_sub_backup": "Kurengera Amakuru & Kugarura (Data Protection & Backup)",
    "dev_kpi_total_rev": "Amafaranga Yose Yinjiye muri Sisitemu",
    "dev_kpi_stock_val": "Agaciro k'Ububiko Bwose",
    "dev_kpi_sales_count": "Icuruza Ryakozwe Ryose Hamwe",
    "dev_kpi_health": "Ubuzima bw'Imikorere ya Sisitemu",
    "dev_btn_backup_json": "Gusohora Dosiye y'Amakuru Yose (Export JSON Backup)",
    "dev_btn_restore_json": "Kugarura Amakuru muri Sisitemu (Restore JSON)",
    "dev_btn_checkpoint": "Kurema Checkpoint Nshya y'Umutekano",
    "dev_btn_doctor": "Gusuzuma no Gukosora Sisitemu (Database Doctor)",
    "dev_audit_trail_title": "Igitabo cy'Igenzura ry'Imibare y'Ibanga (PIN Audit Trail)",
    "dev_action_stream_title": "Ibikorwa Birimo Gukorwa Ako Kanya (Live Action Stream)",
    "dev_telemetry_title": "Raporo ya Tekiniki n'Ibyandikwa na Sisitemu (Telemetry)",

    // Auth & Keypad
    "auth_enter_pin": "Shyiramo Umubare w'Ibanga (4-Digit PIN)",
    "auth_pin_sub": "Kanda imibare 4 y'ibanga yawe kugira ngo winjire muri sisitemu y'iduka",
    "auth_welcome": "Ikaze muri Sisitemu ya III Inventory",
    "auth_login_btn": "Injira muri Sisitemu",
    "auth_switch_lang": "Switch to English / Hindura mu Cyongereza"
  }
};

class IIILocalization {
  constructor() {
    this.currentLang = localStorage.getItem('iii_app_lang') || 'rw'; // Default to friendly, natural Kinyarwanda
    this.dictionary = DICTIONARY;
  }

  t(key, fallback = '') {
    const langDict = this.dictionary[this.currentLang] || this.dictionary['rw'];
    return langDict[key] || this.dictionary['en'][key] || fallback || key;
  }

  formatCategory(category) {
    const isRw = this.currentLang === 'rw';
    const map = {
      'Jackets': isRw ? '🧥 Amakote & Suits' : '🧥 Suits & Blazers',
      'Shirts': isRw ? '👔 Amashati & Tops' : '👔 Shirts & Tops',
      'Jeans': isRw ? '👖 Amapantalo & Jeans' : '👖 Jeans & Trousers',
      'Polos': isRw ? '👕 Polos & T-shirts' : '👕 Polos & Tees',
      'Dresses': isRw ? '👗 Amakanzu' : '👗 Dresses & Gowns',
      'Shoes': isRw ? '👞 Inkweto' : '👞 Footwear & Loafers',
      'Accessories': isRw ? '👜 Imikandara & Ibindi' : '👜 Accessories & Belts'
    };
    return map[category] || category;
  }

  formatPaymentMethod(pm) {
    const isRw = this.currentLang === 'rw';
    const map = {
      'Cash': isRw ? 'Amafaranga mu Ntoki (Cash)' : 'Cash in Hand',
      'MoMo': isRw ? 'Mobile Money (MTN / Airtel)' : 'MTN / Airtel Mobile Money',
      'Card': isRw ? 'Ikarita ya Banki (POS Card)' : 'POS Card Terminal',
      'Debt': isRw ? 'Umwenda (Kwishyura Nyuma)' : 'Store Credit / Debt Agreement'
    };
    return map[pm] || pm;
  }

  formatRole(role) {
    const isRw = this.currentLang === 'rw';
    const map = {
      'developer': isRw ? '👑 Umuhanga (Root Developer 8614)' : '👑 Root Developer (PIN 8614)',
      'admin': isRw ? '👑 Umuyobozi Mukuru (Master Admin)' : '👑 Master Admin',
      'staff': isRw ? '👤 Umukozi wo mu Iduka' : '👤 Floor Staff Member'
    };
    return map[role] || role;
  }

  formatStockStatus(qty, lowThreshold = 3) {
    const isRw = this.currentLang === 'rw';
    if (qty <= 0) return isRw ? 'Yashize' : 'Sold Out';
    if (qty <= lowThreshold) return isRw ? `⚠️ ${qty} isigaye` : `⚠️ ${qty} left`;
    return isRw ? `${qty} mu bubiko` : `${qty} in stock`;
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

    // Broadcast event so active views re-render their dynamic content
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

    // 2. Elements with data-i18n-html
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      const translation = this.t(key);
      if (translation) {
        el.innerHTML = translation;
      }
    });

    // 3. Elements with data-i18n-placeholder
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      const translation = this.t(key);
      if (translation) {
        el.setAttribute('placeholder', translation);
      }
    });

    // 4. Elements with data-i18n-title
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      const translation = this.t(key);
      if (translation) {
        el.setAttribute('title', translation);
      }
    });

    // 5. Update HTML lang tag
    document.documentElement.lang = this.currentLang;

    // 6. Trigger active tab re-render to update dynamic tables & charts
    if (window.III_App && window.III_State) {
      const tab = window.III_State.currentTab;
      if (tab === 'dashboard' && window.III_Dashboard) window.III_Dashboard.refresh();
      if (tab === 'sales' && window.III_Sales) window.III_Sales.loadStock();
      if (tab === 'stock' && window.III_Stock) window.III_Stock.loadCatalog();
      if (tab === 'expenses' && window.III_Expenses) window.III_Expenses.render();
      if (tab === 'admin' && window.III_Admin) window.III_Admin.render();
    }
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
