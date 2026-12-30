import { createContext, useContext, useState, useEffect, useCallback } from 'react';

// Initial data for fresh produce catalog
const initialProduce = [
  // Leafy Greens
  { id: 'p1', name: 'Bayam Organik', category: 'Leafy Greens', unit: 'ikat', price: 8000, farmer: 'Pak Budi - Lembang', freshness: 'Fresh', stock: 50, image: '🥬' },
  { id: 'p2', name: 'Kangkung Hijau', category: 'Leafy Greens', unit: 'ikat', price: 7000, farmer: 'Ibu Sari - Bogor', freshness: 'Fresh', stock: 45, image: '🌿' },
  { id: 'p3', name: 'Sawi Putih', category: 'Leafy Greens', unit: 'kg', price: 18000, farmer: 'Pak Ahmad - Cipanas', freshness: 'Fresh', stock: 30, image: '🥬' },
  { id: 'p4', name: 'Selada Keriting', category: 'Leafy Greens', unit: 'kg', price: 25000, farmer: 'Pak Budi - Lembang', freshness: 'Fresh', stock: 25, image: '🥗' },
  { id: 'p5', name: 'Kailan', category: 'Leafy Greens', unit: 'ikat', price: 12000, farmer: 'Ibu Sari - Bogor', freshness: 'Fresh', stock: 20, image: '🥬' },

  // Fruity Vegetables
  { id: 'p6', name: 'Tomat Merah', category: 'Fruity Vegetables', unit: 'kg', price: 22000, farmer: 'Pak Joko - Brebes', freshness: 'Fresh', stock: 40, image: '🍅' },
  { id: 'p7', name: 'Terung Ungu', category: 'Fruity Vegetables', unit: 'kg', price: 18000, farmer: 'Pak Joko - Brebes', freshness: 'Fresh', stock: 35, image: '🍆' },
  { id: 'p8', name: 'Paprika Merah', category: 'Fruity Vegetables', unit: 'kg', price: 45000, farmer: 'Pak Ahmad - Cipanas', freshness: 'Fresh', stock: 15, image: '🫑' },
  { id: 'p9', name: 'Timun Lokal', category: 'Fruity Vegetables', unit: 'kg', price: 12000, farmer: 'Ibu Sari - Bogor', freshness: 'Fresh', stock: 50, image: '🥒' },
  { id: 'p10', name: 'Labu Siam', category: 'Fruity Vegetables', unit: 'kg', price: 10000, farmer: 'Pak Budi - Lembang', freshness: 'Fresh', stock: 30, image: '🎃' },

  // Herbs & Spices
  { id: 'p11', name: 'Bawang Merah', category: 'Herbs & Spices', unit: 'kg', price: 35000, farmer: 'Pak Joko - Brebes', freshness: 'Fresh', stock: 25, image: '🧅' },
  { id: 'p12', name: 'Bawang Putih', category: 'Herbs & Spices', unit: 'kg', price: 45000, farmer: 'Pak Joko - Brebes', freshness: 'Fresh', stock: 20, image: '🧄' },
  { id: 'p13', name: 'Jahe Merah', category: 'Herbs & Spices', unit: 'kg', price: 40000, farmer: 'Pak Ahmad - Cipanas', freshness: 'Fresh', stock: 15, image: '🫚' },
  { id: 'p14', name: 'Kunyit', category: 'Herbs & Spices', unit: 'kg', price: 30000, farmer: 'Pak Ahmad - Cipanas', freshness: 'Fresh', stock: 20, image: '🟡' },
  { id: 'p15', name: 'Daun Bawang', category: 'Herbs & Spices', unit: 'ikat', price: 5000, farmer: 'Ibu Sari - Bogor', freshness: 'Fresh', stock: 40, image: '🌱' },
  { id: 'p16', name: 'Seledri', category: 'Herbs & Spices', unit: 'ikat', price: 6000, farmer: 'Ibu Sari - Bogor', freshness: 'Fresh', stock: 35, image: '🌿' },

  // Root & Tuber Crops
  { id: 'p17', name: 'Wortel Import', category: 'Root & Tuber Crops', unit: 'kg', price: 20000, farmer: 'Pak Budi - Lembang', freshness: 'Fresh', stock: 30, image: '🥕' },
  { id: 'p18', name: 'Kentang', category: 'Root & Tuber Crops', unit: 'kg', price: 18000, farmer: 'Pak Budi - Lembang', freshness: 'Fresh', stock: 40, image: '🥔' },
  { id: 'p19', name: 'Bawang Bombay', category: 'Root & Tuber Crops', unit: 'kg', price: 25000, farmer: 'Pak Joko - Brebes', freshness: 'Fresh', stock: 30, image: '🧅' },
  { id: 'p20', name: 'Ubi Jalar', category: 'Root & Tuber Crops', unit: 'kg', price: 15000, farmer: 'Ibu Sari - Bogor', freshness: 'Fresh', stock: 25, image: '🍠' },
];

// Initial bundles data
const initialBundles = [
  {
    id: 'b1',
    name: 'Fresh Soup Bundle',
    description: 'Sayuran lengkap untuk sup segar hangat',
    items: ['Wortel 200g', 'Kentang 200g', 'Bawang Putih 50g', 'Daun Bawang 1 ikat', 'Seledri 1 ikat', 'Tomat 2 buah'],
    price: 35000,
    originalPrice: 42000,
    category: 'Soup',
    image: '🍲'
  },
  {
    id: 'b2',
    name: 'Stir-Fry Bundle',
    description: 'Kombinasi sempurna untuk tumis cepat saji',
    items: ['Kangkung 1 ikat', 'Wortel 150g', 'Bawang Putih 50g', 'Bawang Merah 50g', 'Paprika 1 buah', 'Jahe 30g'],
    price: 38000,
    originalPrice: 46000,
    category: 'Stir-Fry',
    image: '🍳'
  },
  {
    id: 'b3',
    name: 'Lodeh Bundle',
    description: 'Sayuran tradisional untuk sayur lodeh gurih',
    items: ['Labu Siam 300g', 'Terung 2 buah', 'Kacang Panjang 150g', 'Tempe 1 papan', 'Bumbu Lodeh 1 sachet', 'Santan 200ml'],
    price: 42000,
    originalPrice: 52000,
    category: 'Traditional',
    image: '🥘'
  },
  {
    id: 'b4',
    name: 'Weekly Student/Kos Stock Bundle',
    description: 'Stok sayuran 1 minggu hemat untuk mahasiswa & kosan',
    items: ['Bayam 2 ikat', 'Kangkung 2 ikat', 'Wortel 500g', 'Kentang 500g', 'Bawang Merah 250g', 'Bawang Putih 100g', 'Tomat 500g', 'Telur 10 butir (bonus)'],
    price: 75000,
    originalPrice: 95000,
    category: 'Weekly',
    image: '📦'
  },
  {
    id: 'b5',
    name: 'Warung/Catering Supply Bundle',
    description: 'Paket besar untuk kebutuhan warung & catering harian',
    items: ['Bayam 5 kg', 'Kangkung 5 kg', 'Wortel 3 kg', 'Kentang 5 kg', 'Bawang Merah 2 kg', 'Bawang Putih 1 kg', 'Tomat 5 kg', 'Terung 3 kg', 'Cabai 500g'],
    price: 350000,
    originalPrice: 420000,
    category: 'Bulk',
    image: '🏪'
  },
];

const AppContext = createContext(null);

const orderStatusFlow = ['pending', 'confirmed', 'preparing', 'shipping', 'delivered'];
const legacyOrderStatus = { Processing: 'pending', Packing: 'preparing', 'Out for Delivery': 'shipping', Completed: 'delivered' };

const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split('T')[0];
};

const initialFarmerBatches = [
  { id: 'fb1', produceId: 'p1', produceName: 'Bayam Organik', farmerId: 'farmer-1', farmerName: 'Bapak Suryadi', quantity: 60, unit: 'ikat', status: 'harvested', harvestDate: daysAgo(0), qualityGrade: 'premium', pricePerUnit: 8000, notes: 'Panen pagi, daun masih segar.', createdAt: new Date().toISOString() },
  { id: 'fb2', produceId: 'p17', produceName: 'Wortel Import', farmerId: 'farmer-1', farmerName: 'Bapak Suryadi', quantity: 45, unit: 'kg', status: 'sorted', harvestDate: daysAgo(0), qualityGrade: 'standard', pricePerUnit: 20000, notes: '', createdAt: new Date().toISOString() },
  { id: 'fb3', produceId: 'p2', produceName: 'Kangkung Hijau', farmerId: 'farmer-2', farmerName: 'Ibu Marlina', quantity: 40, unit: 'ikat', status: 'packed', harvestDate: daysAgo(1), qualityGrade: 'premium', pricePerUnit: 7000, notes: '', createdAt: new Date().toISOString() },
  { id: 'fb4', produceId: 'p6', produceName: 'Tomat Merah', farmerId: 'farmer-2', farmerName: 'Ibu Marlina', quantity: 55, unit: 'kg', status: 'harvested', harvestDate: daysAgo(0), qualityGrade: 'standard', pricePerUnit: 22000, notes: '', createdAt: new Date().toISOString() },
  { id: 'fb5', produceId: 'p18', produceName: 'Kentang', farmerId: 'farmer-3', farmerName: 'Bapak Ahmad', quantity: 80, unit: 'kg', status: 'shipping', harvestDate: daysAgo(1), qualityGrade: 'premium', pricePerUnit: 18000, notes: '', createdAt: new Date().toISOString() },
  { id: 'fb6', produceId: 'p11', produceName: 'Bawang Merah', farmerId: 'farmer-4', farmerName: 'Kelompok Tani Makmur', quantity: 30, unit: 'kg', status: 'delivered', harvestDate: daysAgo(2), qualityGrade: 'economy', pricePerUnit: 35000, notes: '', createdAt: new Date().toISOString() },
];

function normalizeOrder(order) {
  return {
    ...order,
    status: legacyOrderStatus[order.status] || order.status || 'pending',
  };
}

function loadFarmerBatches() {
  const stored = localStorage.getItem('freshbox-farmer-batches');
  if (!stored) return initialFarmerBatches;
  try {
    const parsed = JSON.parse(stored);
    if (
      Array.isArray(parsed)
      && parsed.length > 0
      && parsed.every((batch) => batch && batch.produceName && batch.harvestDate && typeof batch.quantity === 'number')
    ) {
      return parsed;
    }
    if (Array.isArray(parsed) && parsed.length === 0) return parsed;
  } catch {
    // fall through to seed data
  }
  return initialFarmerBatches;
}

export function AppProvider({ children }) {
  const [produce, setProduce] = useState(() => {
    const stored = localStorage.getItem('freshbox-produce');
    return stored ? JSON.parse(stored) : initialProduce;
  });

  const [bundles, setBundles] = useState(() => {
    const stored = localStorage.getItem('freshbox-bundles');
    return stored ? JSON.parse(stored) : initialBundles;
  });

  const [cart, setCart] = useState(() => {
    const stored = localStorage.getItem('freshbox-cart');
    return stored ? JSON.parse(stored) : [];
  });
  const [cartToast, setCartToast] = useState(null);

  const [orders, setOrders] = useState(() => {
    const stored = localStorage.getItem('freshbox-orders');
    return stored ? JSON.parse(stored).map(normalizeOrder) : [];
  });

  const [subscriptions, setSubscriptions] = useState(() => {
    const stored = localStorage.getItem('freshbox-subscriptions');
    return stored ? JSON.parse(stored) : [];
  });

  const [evaluations, setEvaluations] = useState(() => {
    const stored = localStorage.getItem('freshbox-evaluations');
    return stored ? JSON.parse(stored) : [];
  });

  const [farmerBatches, setFarmerBatches] = useState(loadFarmerBatches);

  // Persist to localStorage
  useEffect(() => localStorage.setItem('freshbox-produce', JSON.stringify(produce)), [produce]);
  useEffect(() => localStorage.setItem('freshbox-bundles', JSON.stringify(bundles)), [bundles]);
  useEffect(() => {
    const serializedCart = JSON.stringify(cart);
    if (localStorage.getItem('freshbox-cart') !== serializedCart) {
      localStorage.setItem('freshbox-cart', serializedCart);
    }
  }, [cart]);
  useEffect(() => {
    const syncCartFromStorage = (event) => {
      if (event.key !== 'freshbox-cart') return;
      try {
        setCart(event.newValue ? JSON.parse(event.newValue) : []);
      } catch {
        setCart([]);
      }
    };
    window.addEventListener('storage', syncCartFromStorage);
    return () => window.removeEventListener('storage', syncCartFromStorage);
  }, []);
  useEffect(() => localStorage.setItem('freshbox-orders', JSON.stringify(orders)), [orders]);
  useEffect(() => localStorage.setItem('freshbox-subscriptions', JSON.stringify(subscriptions)), [subscriptions]);
  useEffect(() => localStorage.setItem('freshbox-evaluations', JSON.stringify(evaluations)), [evaluations]);
  useEffect(() => localStorage.setItem('freshbox-farmer-batches', JSON.stringify(farmerBatches)), [farmerBatches]);

  // Cart functions
  const addToCart = useCallback((item, quantity = 1, type = 'produce') => {
    setCartToast((current) => ({
      id: Date.now() + Math.random(),
      item: { id: item.id, type, name: item.name, price: item.price, image: item.image },
      quantity: current?.item.id === item.id && current?.item.type === type
        ? current.quantity + quantity
        : quantity,
    }));
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id && i.type === type);
      if (existing) {
        return prev.map(i => i.id === item.id && i.type === type
          ? { ...i, quantity: i.quantity + quantity }
          : i);
      }
      return [...prev, { ...item, quantity, type }];
    });
  }, []);

  const clearCartToast = useCallback(() => setCartToast(null), []);

  const updateCartQuantity = useCallback((id, type, quantity) => {
    setCart(prev => {
      if (quantity <= 0) {
        return prev.filter(i => !(i.id === id && i.type === type));
      }
      return prev.map(i => i.id === id && i.type === type ? { ...i, quantity } : i);
    });
  }, []);

  const removeFromCart = useCallback((id, type) => {
    setCart(prev => prev.filter(i => !(i.id === id && i.type === type)));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCartToast(null);
  }, []);

  const getCartTotal = useCallback(() => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [cart]);

  const getCartCount = useCallback(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  // Shipping calculation
  const calculateShipping = useCallback((subtotal, zone = 'default') => {
    const FREE_SHIPPING_THRESHOLD = 150000;
    if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0;

    const zoneFees = {
      default: 15000,
      near: 10000,
      far: 25000,
    };
    return zoneFees[zone] || zoneFees.default;
  }, []);

  // Order functions
  const createOrder = useCallback((orderData) => {
    const orderId = 'FBX-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 4).toUpperCase();
    const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = orderData.delivery?.method === 'pickup'
      ? 0
      : calculateShipping(subtotal, orderData.delivery?.zone || orderData.zone);

    const newOrder = {
      id: orderId,
      ...orderData,
      subtotal,
      shipping,
      total: subtotal + shipping,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      items: orderData.items.map(item => ({
        ...item,
        name: item.type === 'bundle' ? bundles.find(b => b.id === item.id)?.name : item.name
      }))
    };

    setOrders(prev => [newOrder, ...prev]);
    return newOrder;
  }, [bundles, calculateShipping]);

  const updateOrderStatus = useCallback((orderId, status) => {
    setOrders(prev => prev.map(order =>
      order.id === orderId
        ? { ...order, status, updatedAt: new Date().toISOString() }
        : order
    ));
  }, []);

  const simulateOrderProgress = useCallback((orderId) => {
    setOrders(prev => prev.map(order => {
      if (order.id !== orderId) return order;
      const currentIndex = orderStatusFlow.indexOf(order.status);
      if (currentIndex === -1 || currentIndex >= orderStatusFlow.length - 1) return order;
      return { ...order, status: orderStatusFlow[currentIndex + 1], updatedAt: new Date().toISOString() };
    }));
  }, []);

  // Subscription functions
  const createSubscription = useCallback((subData) => {
    const subId = 'SUB-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 4).toUpperCase();

    const bundle = bundles.find(b => b.id === subData.bundleId);
    const frequency = subData.frequency; // 'daily' or 'weekly'
    const multiplier = frequency === 'daily' ? 1 : 0.9;
    const price = bundle ? Math.round(bundle.price * multiplier) : 0;

    const newSub = {
      id: subId,
      ...subData,
      bundleName: bundle?.name || 'Custom',
      price,
      frequency,
      status: 'Active',
      nextDelivery: new Date(Date.now() + (frequency === 'daily' ? 1 : 7) * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      deliveries: [],
    };

    setSubscriptions(prev => [...prev, newSub]);
    return newSub;
  }, [bundles]);

  const cancelSubscription = useCallback((subId) => {
    setSubscriptions(prev => prev.map(sub =>
      sub.id === subId ? { ...sub, status: 'Cancelled' } : sub
    ));
  }, []);

  // Evaluation functions
  const submitEvaluation = useCallback((orderIdOrData, maybeData) => {
    const isOrderId = typeof orderIdOrData === 'string';
    const evalData = isOrderId ? (maybeData || {}) : (orderIdOrData || {});
    const orderId = isOrderId ? orderIdOrData : evalData.orderId;
    const now = new Date().toISOString();
    const evaluation = {
      id: 'EVAL-' + Date.now().toString(36).toUpperCase(),
      ...evalData,
      orderId,
      evaluatedAt: now,
      createdAt: now,
    };

    setEvaluations(prev => [evaluation, ...prev]);

    // Also attach the evaluation to the order
    if (orderId) {
      setOrders(prev => prev.map(order =>
        order.id === orderId
          ? { ...order, evaluation, evaluated: true, updatedAt: now }
          : order
      ));
    }
    return evaluation;
  }, []);

  // Farmer batch functions
  const addFarmerBatch = useCallback((batchData) => {
    setFarmerBatches(prev => [...prev, { id: 'fb' + Date.now(), ...batchData, createdAt: new Date().toISOString() }]);
  }, []);

  const updateFarmerBatchStatus = useCallback((batchId, status) => {
    setFarmerBatches(prev => prev.map(batch =>
      batch.id === batchId ? { ...batch, status } : batch
    ));
  }, []);

  const removeFarmerBatch = useCallback((batchId) => {
    setFarmerBatches(prev => prev.filter(batch => batch.id !== batchId));
  }, []);

  const value = {
    // Data
    produce,
    bundles,
    cart,
    cartToast,
    orders,
    subscriptions,
    evaluations,
    farmerBatches,
    // Cart
    addToCart,
    clearCartToast,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    getCartTotal,
    getCartCount,
    calculateShipping,
    // Orders
    createOrder,
    updateOrderStatus,
    simulateOrderProgress,
    // Subscriptions
    createSubscription,
    cancelSubscription,
    // Evaluations
    submitEvaluation,
    // Farmer batches
    addFarmerBatch,
    updateFarmerBatchStatus,
    removeFarmerBatch,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
