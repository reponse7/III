/**
 * III Inventory - Luxury Boutique Demo Dataset (Strict RWF Currency & Fashion Apparel)
 */
class IIISeed {
  static getDemoStock() {
    return [
      {
        id: 'stk_01',
        name: 'Milanese Silk Satin Evening Shirt',
        brand: 'Giorgio Armani',
        category: 'Shirts',
        icon: 'shirt',
        sizeLetter: 'L',
        sizeNumeric: '42',
        colorName: 'Noir Black',
        colorHex: '#0B0D12',
        supplier: 'Como Silk Mills S.p.A',
        quantity: 14,
        buyingPrice: 28000,
        minWholesalePrice: 42000,
        minRetailPrice: 65000,
        image: '',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 8).toISOString()
      },
      {
        id: 'stk_02',
        name: 'Double-Breasted Velvet Smoking Jacket',
        brand: 'Ralph Lauren Purple Label',
        category: 'Jackets',
        icon: 'jacket',
        sizeLetter: 'XL',
        sizeNumeric: '44',
        colorName: 'Midnight Navy',
        colorHex: '#0F172A',
        supplier: 'Savile Row Imports',
        quantity: 6,
        buyingPrice: 85000,
        minWholesalePrice: 135000,
        minRetailPrice: 195000,
        image: '',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString()
      },
      {
        id: 'stk_03',
        name: 'Super 150s Pure Wool Bespoke Suit',
        brand: 'Loro Piana',
        category: 'Jackets',
        icon: 'suit',
        sizeLetter: 'M',
        sizeNumeric: '40',
        colorName: 'Charcoal Slate',
        colorHex: '#334155',
        supplier: 'Biella Wool Atelier',
        quantity: 2, // Low stock trigger <= 3
        buyingPrice: 140000,
        minWholesalePrice: 220000,
        minRetailPrice: 320000,
        image: '',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString()
      },
      {
        id: 'stk_04',
        name: 'Japanese Selvedge Denim Trouser',
        brand: 'Amiri Atelier',
        category: 'Jeans',
        icon: 'trousers',
        sizeLetter: 'M',
        sizeNumeric: '32',
        colorName: 'Midnight Navy',
        colorHex: '#1E1B4B',
        supplier: 'Okayama Denim Mills',
        quantity: 18,
        buyingPrice: 32000,
        minWholesalePrice: 48000,
        minRetailPrice: 75000,
        image: '',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString()
      },
      {
        id: 'stk_05',
        name: 'Sea Island Cotton Knit Polo',
        brand: 'Brunello Cucinelli',
        category: 'Polos',
        icon: 'shirt',
        sizeLetter: 'L',
        sizeNumeric: '42',
        colorName: 'Camel Melange',
        colorHex: '#C19A6B',
        supplier: 'Umbria Textile House',
        quantity: 11,
        buyingPrice: 22000,
        minWholesalePrice: 35000,
        minRetailPrice: 55000,
        image: '',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString()
      },
      {
        id: 'stk_06',
        name: 'Silk Crepe Backless Gala Gown',
        brand: 'Christian Dior Haute',
        category: 'Dresses',
        icon: 'dress',
        sizeLetter: 'S',
        sizeNumeric: '36',
        colorName: 'Burgundy Wine',
        colorHex: '#7F1D1D',
        supplier: 'Parisian Haute Supply',
        quantity: 3, // Low stock alert
        buyingPrice: 95000,
        minWholesalePrice: 160000,
        minRetailPrice: 240000,
        image: '',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString()
      },
      {
        id: 'stk_07',
        name: 'Handcrafted Calfskin Horsebit Loafers',
        brand: 'Gucci Satorial',
        category: 'Shoes',
        icon: 'footwear',
        sizeLetter: 'Free Size',
        sizeNumeric: '43',
        colorName: 'Espresso Mocha',
        colorHex: '#3E2723',
        supplier: 'Florence Leatherworks',
        quantity: 8,
        buyingPrice: 55000,
        minWholesalePrice: 85000,
        minRetailPrice: 130000,
        image: '',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString()
      },
      {
        id: 'stk_08',
        name: 'Saffiano Leather Briefcase Tote',
        brand: 'Prada Milano',
        category: 'Accessories',
        icon: 'accessories',
        sizeLetter: 'Free Size',
        sizeNumeric: '',
        colorName: 'Noir Black',
        colorHex: '#0B0D12',
        supplier: 'Milano Artisan Co.',
        quantity: 1, // Low stock trigger
        buyingPrice: 70000,
        minWholesalePrice: 110000,
        minRetailPrice: 175000,
        image: '',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString()
      },
      {
        id: 'stk_09',
        name: 'Double-Ply Silk Smoking Robe',
        brand: 'Tom Ford Atelier',
        category: 'Suits',
        icon: 'suit',
        sizeLetter: '3XL',
        sizeNumeric: '54',
        colorName: 'Burgundy Wine',
        colorHex: '#7F1D1D',
        supplier: 'Como Luxury Silk',
        quantity: 5,
        buyingPrice: 120000,
        minWholesalePrice: 180000,
        minRetailPrice: 260000,
        image: '',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString()
      },
      {
        id: 'stk_10',
        name: 'Pure Mongolian Cashmere Long Coat',
        brand: 'Loro Piana',
        category: 'Jackets',
        icon: 'jacket',
        sizeLetter: '4XL',
        sizeNumeric: '58',
        colorName: 'Camel Melange',
        colorHex: '#C19A6B',
        supplier: 'Ulaanbaatar Wool Mills',
        quantity: 4,
        buyingPrice: 160000,
        minWholesalePrice: 240000,
        minRetailPrice: 350000,
        image: '',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString()
      }
    ];
  }

  static getDemoSales() {
    const now = Date.now();
    return [
      {
        id: 'sal_01',
        receiptNo: 'III-2026-0089',
        itemId: 'stk_02',
        itemName: 'Double-Breasted Velvet Smoking Jacket',
        brand: 'Ralph Lauren Purple Label',
        category: 'Jackets',
        quantity: 1,
        mode: 'retail',
        unitPrice: 195000,
        totalAmount: 195000,
        unitCost: 85000,
        totalCost: 85000,
        totalProfit: 110000,
        paymentMethod: 'Card',
        isDebt: false,
        debtDetails: null,
        timestamp: now - (1000 * 60 * 45), // 45 mins ago
        createdAt: new Date(now - (1000 * 60 * 45)).toISOString()
      },
      {
        id: 'sal_02',
        receiptNo: 'III-2026-0088',
        itemId: 'stk_01',
        itemName: 'Milanese Silk Satin Evening Shirt',
        brand: 'Giorgio Armani',
        category: 'Shirts',
        quantity: 3,
        mode: 'wholesale',
        unitPrice: 45000,
        totalAmount: 135000,
        unitCost: 28000,
        totalCost: 84000,
        totalProfit: 51000,
        paymentMethod: 'Bank',
        isDebt: false,
        debtDetails: null,
        timestamp: now - (1000 * 60 * 60 * 3), // 3 hours ago
        createdAt: new Date(now - (1000 * 60 * 60 * 3)).toISOString()
      },
      {
        id: 'sal_03',
        receiptNo: 'III-2026-0087',
        itemId: 'stk_07',
        itemName: 'Handcrafted Calfskin Horsebit Loafers',
        brand: 'Gucci Satorial',
        category: 'Shoes',
        quantity: 1,
        mode: 'retail',
        unitPrice: 130000,
        totalAmount: 130000,
        unitCost: 55000,
        totalCost: 55000,
        totalProfit: 75000,
        paymentMethod: 'MoMo',
        isDebt: false,
        debtDetails: null,
        timestamp: now - (1000 * 60 * 60 * 18), // yesterday
        createdAt: new Date(now - (1000 * 60 * 60 * 18)).toISOString()
      },
      {
        id: 'sal_04',
        receiptNo: 'III-2026-0086',
        itemId: 'stk_03',
        itemName: 'Super 150s Pure Wool Bespoke Suit',
        brand: 'Loro Piana',
        category: 'Jackets',
        quantity: 1,
        mode: 'retail',
        unitPrice: 320000,
        totalAmount: 320000,
        unitCost: 140000,
        totalCost: 140000,
        totalProfit: 180000,
        paymentMethod: 'Cash',
        isDebt: true,
        debtDetails: {
          clientName: 'Lord Henry Sterling',
          phone: '+250 788 123 456',
          dueDate: new Date(now + 1000 * 60 * 60 * 24 * 7).toISOString().split('T')[0],
          amountPaid: 120000,
          remainingBalance: 200000,
          payments: [
            {
              amount: 120000,
              date: new Date(now - 1000 * 60 * 60 * 26).toISOString(),
              paymentMethod: 'Cash',
              note: 'Initial bespoke fitting advance'
            }
          ]
        },
        timestamp: now - (1000 * 60 * 60 * 26),
        createdAt: new Date(now - (1000 * 60 * 60 * 26)).toISOString()
      }
    ];
  }

  static getDemoExpenses() {
    const today = new Date().toISOString().split('T')[0];
    const prevWeek = new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString().split('T')[0];

    return [
      {
        id: 'exp_01',
        title: 'Flagship Boutique Kigali Lease',
        amount: 450000,
        category: 'Need',
        note: 'Monthly commercial rental payment',
        date: today,
        timestamp: Date.now()
      },
      {
        id: 'exp_02',
        title: 'Boutique Staff Salaries',
        amount: 350000,
        category: 'Need',
        note: 'Floor staff & sartorial tailor payroll',
        date: today,
        timestamp: Date.now() - 1000 * 60 * 60 * 4
      },
      {
        id: 'exp_03',
        title: 'Customs Freight & Import Duty (DHL Express)',
        amount: 125000,
        category: 'Need',
        note: 'Tariff clearance on Italian fabrics',
        date: prevWeek,
        timestamp: Date.now() - 1000 * 60 * 60 * 24 * 5
      },
      {
        id: 'exp_04',
        title: 'VIP Client Champagne & Floral Scent Decor',
        amount: 45000,
        category: 'Want',
        note: 'Hospitality for private evening viewing',
        date: today,
        timestamp: Date.now() - 1000 * 60 * 60 * 2
      }
    ];
  }

  static async populateDemoData() {
    const db = window.III_DB;
    
    // Clear and populate
    await db.clearStore('stock');
    await db.clearStore('sales');
    await db.clearStore('expenses');

    for (const item of this.getDemoStock()) {
      await db.saveStockItem(item);
    }
    for (const sale of this.getDemoSales()) {
      await db.saveSale(sale);
    }
    for (const exp of this.getDemoExpenses()) {
      await db.saveExpense(exp);
    }

    // Default settings with strict RWF & Developer Master PIN 8614
    await db.saveSettings({
      storeName: 'III INVENTORY KIGALI',
      ownerName: 'Alexander Vance',
      phone: '+250 788 000 111',
      currency: 'RWF',
      adminPin: '8614',
      staffMembers: [],
      initializedAt: new Date().toISOString()
    });

    console.log('III Inventory boutique dataset in RWF loaded with Master PIN 8614.');
  }
}

window.III_SEED = IIISeed;
