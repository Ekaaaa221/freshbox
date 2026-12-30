import { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Package, Truck, Leaf, AlertTriangle, CheckCircle, Clock,
  Calendar, MapPin, User, BarChart2, TrendingUp, Download,
  RefreshCw, Filter, Search, ChevronDown, ChevronUp, MoreHorizontal,
  Eye, Edit, Trash2, Plus, Minus, X, Loader2, Zap, Sun, Cloud,
  Droplets, Wind, Thermometer, Sunrise, Sunset, Home, Building,
  Factory, ShoppingCart, CreditCard, Smartphone, Mail, Phone,
  Star
} from 'lucide-react';

const batchStatuses = {
  harvested: { label: 'Dipanen', icon: Leaf, color: 'text-green-600 bg-green-100', desc: 'Sayur baru dipanen pagi ini' },
  sorted: { label: 'Disortir', icon: CheckCircle, color: 'text-blue-600 bg-blue-100', desc: 'Telah disortir kualitas premium' },
  packed: { label: 'Dikemas', icon: Package, color: 'text-purple-600 bg-purple-100', desc: 'Siap dikirim dengan kemasan khusus' },
  shipping: { label: 'Dikirim', icon: Truck, color: 'text-fresh-600 bg-fresh-100', desc: 'Sedang dalam perjalanan ke gudang' },
  delivered: { label: 'Terkirim', icon: CheckCircle, color: 'text-emerald-600 bg-emerald-100', desc: 'Telah sampai di gudang/distribusi' },
};

const qualityGrades = {
  premium: { label: 'Premium', color: 'text-amber-600 bg-amber-100', icon: '⭐' },
  standard: { label: 'Standar', color: 'text-green-600 bg-green-100', icon: '✓' },
  economy: { label: 'Ekonomi', color: 'text-earth-600 bg-earth-100', icon: '•' },
};

const produceCategories = ['Semua', 'Sayur Daun', 'Sayur Buah', 'Sayur Akar', 'Rempah', 'Buah'];

const farmers = [
  { id: 'farmer-1', name: 'Bapak Suryadi', location: 'Lembang, Bandung', specialty: 'Sayur Daun', rating: 4.9, batches: 127, phone: '0812-3456-7890' },
  { id: 'farmer-2', name: 'Ibu Marlina', location: 'Ciwidey, Bandung', specialty: 'Sayur Buah & Rempah', rating: 4.8, batches: 98, phone: '0813-4567-8901' },
  { id: 'farmer-3', name: 'Bapak Ahmad', location: 'Pangalengan, Bandung', specialty: 'Sayur Akar', rating: 4.7, batches: 156, phone: '0814-5678-9012' },
  { id: 'farmer-4', name: 'Kelompok Tani Makmur', location: 'Baleendah, Bandung', specialty: 'Campuran', rating: 4.9, batches: 203, phone: '0815-6789-0123' },
  { id: 'farmer-5', name: 'Bapak Hendra', location: 'Cilengkrang, Bandung', specialty: 'Organik', rating: 5.0, batches: 67, phone: '0816-7890-1234' },
];

export default function Operations({ activeTab, onTabChange }) {
  const {
    farmerBatches,
    orders,
    addFarmerBatch,
    updateFarmerBatchStatus,
    removeFarmerBatch,
    produce
  } = useApp();

  const [activeView, setActiveView] = useState('batches'); // 'batches', 'farmers', 'orders', 'analytics'
  const [filterCategory, setFilterCategory] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('freshness');
  const [showAddBatchModal, setShowAddBatchModal] = useState(false);
  const [newBatchForm, setNewBatchForm] = useState({
    produceId: '',
    farmerId: '',
    quantity: 1,
    unit: 'kg',
    harvestDate: new Date().toISOString().split('T')[0],
    qualityGrade: 'premium',
    notes: '',
  });
  const [expandedBatch, setExpandedBatch] = useState(null);
  const [selectedFarmer, setSelectedFarmer] = useState(null);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };

  const formatDateShort = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const getFreshness = (harvestDate) => {
    const harvest = new Date(harvestDate);
    const now = new Date();
    const diffHours = (now - harvest) / (1000 * 60 * 60);
    if (diffHours < 6) return { label: 'Sangat Segar', color: 'text-green-600', icon: Sunrise };
    if (diffHours < 12) return { label: 'Segar', color: 'text-fresh-600', icon: Sun };
    if (diffHours < 24) return { label: 'Masih Baik', color: 'text-amber-600', icon: Cloud };
    if (diffHours < 48) return { label: 'Perlu Cepat Dijual', color: 'text-orange-600', icon: Wind };
    return { label: 'Kualitas Menurun', color: 'text-red-600', icon: AlertTriangle };
  };

  const getDaysSinceHarvest = (harvestDate) => {
    const harvest = new Date(harvestDate);
    const now = new Date();
    return Math.floor((now - harvest) / (1000 * 60 * 60 * 24));
  };

  const filteredBatches = useMemo(() => {
    let result = [...farmerBatches].sort((a, b) => {
      if (sortBy === 'freshness') return new Date(a.harvestDate) - new Date(b.harvestDate);
      if (sortBy === 'quantity') return b.quantity - a.quantity;
      if (sortBy === 'price') return b.pricePerUnit - a.pricePerUnit;
      if (sortBy === 'farmer') return a.farmerName.localeCompare(b.farmerName);
      return 0;
    });

    if (filterCategory !== 'Semua') {
      result = result.filter(batch => {
        const p = produce.find(prod => prod.id === batch.produceId);
        return p?.category === filterCategory;
      });
    }

    if (filterStatus !== 'all') {
      result = result.filter(batch => batch.status === filterStatus);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(batch =>
        batch.produceName.toLowerCase().includes(q) ||
        batch.farmerName.toLowerCase().includes(q) ||
        batch.id.toLowerCase().includes(q)
      );
    }

    return result;
  }, [farmerBatches, filterCategory, filterStatus, searchQuery, sortBy, produce]);

  const farmerStats = useMemo(() => {
    return farmers.map(farmer => {
      const batches = farmerBatches.filter(b => b.farmerId === farmer.id);
      const totalQuantity = batches.reduce((sum, b) => sum + b.quantity, 0);
      const avgQuality = batches.length > 0
        ? batches.reduce((sum, b) => sum + (b.qualityGrade === 'premium' ? 3 : b.qualityGrade === 'standard' ? 2 : 1), 0) / batches.length
        : 0;
      const pendingBatches = batches.filter(b => ['harvested', 'sorted', 'packed'].includes(b.status)).length;
      return { ...farmer, batches: batches.length, totalQuantity, avgQuality, pendingBatches };
    });
  }, [farmerBatches]);

  const ordersNeedingSupply = useMemo(() => {
    const pendingOrders = orders.filter(o => ['pending', 'confirmed', 'preparing'].includes(o.status));
    const supplyNeeds = {};

    pendingOrders.forEach(order => {
      order.items.forEach(item => {
        const key = `${item.id}-${item.type}`;
        if (!supplyNeeds[key]) {
          supplyNeeds[key] = {
            ...item,
            totalNeeded: 0,
            orders: [],
            availableStock: 0
          };
        }
        supplyNeeds[key].totalNeeded += item.quantity;
        supplyNeeds[key].orders.push(order.id);
      });
    });

    // Calculate available stock from batches
    Object.values(supplyNeeds).forEach(need => {
      const batches = farmerBatches.filter(b => b.produceId === need.id && ['harvested', 'sorted', 'packed'].includes(b.status));
      need.availableStock = batches.reduce((sum, b) => sum + b.quantity, 0);
      need.shortage = Math.max(0, need.totalNeeded - need.availableStock);
    });

    return Object.values(supplyNeeds).sort((a, b) => b.shortage - a.shortage);
  }, [orders, farmerBatches]);

  const handleAddBatch = () => {
    const produceItem = produce.find(p => p.id === newBatchForm.produceId);
    if (!produceItem) return;

    const farmer = farmers.find(f => f.id === newBatchForm.farmerId);

    addFarmerBatch({
      produceId: newBatchForm.produceId,
      produceName: produceItem.name,
      farmerId: newBatchForm.farmerId,
      farmerName: farmer?.name || 'Petani Tidak Dikenal',
      quantity: newBatchForm.quantity,
      unit: newBatchForm.unit,
      harvestDate: newBatchForm.harvestDate,
      qualityGrade: newBatchForm.qualityGrade,
      pricePerUnit: produceItem.price,
      notes: newBatchForm.notes,
    });

    setNewBatchForm({
      produceId: '',
      farmerId: '',
      quantity: 1,
      unit: 'kg',
      harvestDate: new Date().toISOString().split('T')[0],
      qualityGrade: 'premium',
      notes: '',
    });
    setShowAddBatchModal(false);
  };

  const handleStatusUpdate = (batchId, newStatus) => {
    updateFarmerBatchStatus(batchId, newStatus);
  };

  const handleDeleteBatch = (batchId) => {
    if (window.confirm('Hapus batch ini?')) {
      removeFarmerBatch(batchId);
    }
  };

  const statusFlow = ['harvested', 'sorted', 'packed', 'shipping', 'delivered'];

  const getNextStatus = (currentStatus) => {
    const idx = statusFlow.indexOf(currentStatus);
    if (idx < statusFlow.length - 1) return statusFlow[idx + 1];
    return null;
  };

  const getStatusProgress = (status) => {
    const idx = statusFlow.indexOf(status);
    return ((idx + 1) / statusFlow.length) * 100;
  };

  const views = [
    { id: 'batches', label: 'Batch Sayur', icon: Leaf, badge: filteredBatches.length },
    { id: 'farmers', label: 'Petani', icon: User, badge: farmers.length },
    { id: 'orders', label: 'Kebutuhan Supply', icon: Package, badge: ordersNeedingSupply.filter(n => n.shortage > 0).length },
    { id: 'analytics', label: 'Analitik', icon: BarChart2, badge: null },
  ];

  const today = new Date().toISOString().split('T')[0];

  return (
    <section id="operations" className="min-h-screen bg-earth-50" role="region" aria-label="Operasional & Supply Petani">
      {/* Header */}
      <div className="bg-white border-b border-earth-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h1 className="font-heading text-2xl font-bold text-earth-900 flex items-center gap-2">
              <Leaf className="w-7 h-7 text-fresh-600" />
              Operasional & Supply Petani
            </h1>
            <button
              onClick={() => setShowAddBatchModal(true)}
              className="px-4 py-2 bg-fresh-600 text-white font-semibold rounded-xl hover:bg-fresh-700 transition-colors flex items-center gap-2 self-end sm:self-auto"
            >
              <Plus className="w-5 h-5" />
              Tambah Batch
            </button>
          </div>

          {/* View Tabs */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
            {views.map(view => (
              <button
                key={view.id}
                onClick={() => setActiveView(view.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                  activeView === view.id
                    ? 'bg-fresh-600 text-white shadow-lg'
                    : 'bg-earth-100 text-earth-700 hover:bg-fresh-50 hover:text-fresh-700'
                }`}
              >
                <view.icon className="w-5 h-5" />
                <span className="font-medium">{view.label}</span>
                {view.badge !== null && (
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                    activeView === view.id ? 'bg-white/20 text-white' : 'bg-earth-200 text-earth-600'
                  }`}>
                    {view.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Batches View */}
        {activeView === 'batches' && (
          <div className="animate-fade-in">
            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-4 mb-6 flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px] relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-earth-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari batch, sayur, petani..."
                  className="w-full pl-10 pr-4 py-2 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all"
                />
              </div>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-4 py-2 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all bg-white min-w-[150px]"
              >
                {produceCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all bg-white min-w-[150px]"
              >
                <option value="all">Semua Status</option>
                {Object.entries(batchStatuses).map(([key, val]) => (
                  <option key={key} value={key}>{val.label}</option>
                ))}
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all bg-white min-w-[150px]"
              >
                <option value="freshness">Kesegaran (Terbaru)</option>
                <option value="quantity">Jumlah (Terbanyak)</option>
                <option value="price">Harga (Termahal)</option>
                <option value="farmer">Petani (A-Z)</option>
              </select>
            </div>

            {/* Batches Grid */}
            {filteredBatches.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-earth-100">
                <Leaf className="w-16 h-16 text-earth-300 mx-auto mb-4" />
                <h3 className="font-heading text-xl font-semibold text-earth-700 mb-2">Tidak Ada Batch</h3>
                <p className="text-earth-500 mb-4">Belum ada batch sayur yang dicatat atau tidak cocok dengan filter</p>
                <button
                  onClick={() => setShowAddBatchModal(true)}
                  className="px-6 py-2.5 bg-fresh-600 text-white font-semibold rounded-xl hover:bg-fresh-700 transition-colors"
                >
                  Tambah Batch Pertama
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredBatches.map((batch, index) => {
                  const freshness = getFreshness(batch.harvestDate);
                  const FreshnessIcon = freshness.icon;
                  const daysSinceHarvest = getDaysSinceHarvest(batch.harvestDate);
                  const statusConfig = batchStatuses[batch.status];
                  const StatusIcon = statusConfig.icon;
                  const qualityConfig = qualityGrades[batch.qualityGrade];
                  const isExpanded = expandedBatch === batch.id;
                  const nextStatus = getNextStatus(batch.status);
                  const progress = getStatusProgress(batch.status);

                  return (
                    <article
                      key={batch.id}
                      className="bg-white rounded-2xl shadow-sm border border-earth-100 overflow-hidden animate-fade-in"
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      {/* Header */}
                      <div className="p-4 border-b border-earth-100">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-heading font-semibold text-earth-900 truncate">{batch.produceName}</h3>
                            <p className="text-sm text-earth-500 mt-0.5">Batch: {batch.id}</p>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusConfig.color}`}>
                            {statusConfig.label}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4 space-y-4">
                        {/* Farmer & Quantity */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-fresh-100 rounded-xl flex items-center justify-center">
                              <User className="w-5 h-5 text-fresh-600" />
                            </div>
                            <div>
                              <p className="font-medium text-earth-900 text-sm">{batch.farmerName}</p>
                              <p className="text-xs text-earth-500">{farmers.find(f => f.id === batch.farmerId)?.location || 'Lokasi tidak diketahui'}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-heading font-bold text-fresh-700">{batch.quantity} {batch.unit}</p>
                            <p className="text-xs text-earth-500">Rp{formatPrice(batch.pricePerUnit)}/{batch.unit}</p>
                          </div>
                        </div>

                        {/* Freshness & Quality */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 bg-earth-50 rounded-xl">
                            <div className="flex items-center gap-2 mb-1">
                              <FreshnessIcon className={`w-4 h-4 ${freshness.color}`} />
                              <span className="text-xs font-medium text-earth-700">Kesegaran</span>
                            </div>
                            <p className="font-semibold text-earth-900">{freshness.label}</p>
                            <p className="text-xs text-earth-500">Dipanen {daysSinceHarvest} hari lalu ({formatDateShort(batch.harvestDate)})</p>
                          </div>
                          <div className="p-3 bg-earth-50 rounded-xl">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xl">{qualityConfig.icon}</span>
                              <span className="text-xs font-medium text-earth-700">Kualitas</span>
                            </div>
                            <p className={`font-semibold ${qualityConfig.color}`}>{qualityConfig.label}</p>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="pt-2 border-t border-earth-100">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-earth-500">Progress</span>
                            <span className="font-medium text-fresh-700">{Math.round(progress)}%</span>
                          </div>
                          <div className="h-2 bg-earth-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-fresh-600 rounded-full transition-all duration-500"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-xs text-earth-400 mt-1">
                            {statusFlow.map((s, i) => (
                              <span key={s} className={i === statusFlow.indexOf(batch.status) ? 'font-medium text-fresh-600' : ''}>
                                {batchStatuses[s]?.label.charAt(0)}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 pt-2 border-t border-earth-100">
                          {nextStatus && (
                            <button
                              onClick={() => handleStatusUpdate(batch.id, nextStatus)}
                              className="flex-1 py-2 bg-fresh-600 text-white text-sm font-medium rounded-xl hover:bg-fresh-700 transition-colors flex items-center justify-center gap-1"
                            >
                              <Truck className="w-4 h-4" />
                              {batchStatuses[nextStatus].label}
                            </button>
                          )}
                          <button
                            onClick={() => setExpandedBatch(isExpanded ? null : batch.id)}
                            className="px-3 py-2 border border-earth-200 text-earth-600 text-sm font-medium rounded-xl hover:bg-earth-50 transition-colors"
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={() => handleDeleteBatch(batch.id)}
                            className="px-3 py-2 border border-red-200 text-red-600 text-sm font-medium rounded-xl hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Expanded Details */}
                      {isExpanded && (
                        <div className="bg-earth-50 border-t border-earth-100 p-4 animate-slide-in">
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-earth-500">Harga/Unit</p>
                              <p className="font-medium text-earth-900">{formatPrice(batch.pricePerUnit)}/{batch.unit}</p>
                            </div>
                            <div>
                              <p className="text-earth-500">Total Nilai</p>
                              <p className="font-medium text-fresh-700">{formatPrice(batch.pricePerUnit * batch.quantity)}</p>
                            </div>
                            <div>
                              <p className="text-earth-500">Tanggal Panen</p>
                              <p className="font-medium text-earth-900">{formatDate(batch.harvestDate)}</p>
                            </div>
                            <div>
                              <p className="text-earth-500">Tanggal Masuk</p>
                              <p className="font-medium text-earth-900">{formatDate(batch.createdAt)}</p>
                            </div>
                          </div>
                          {batch.notes && (
                            <div className="mt-3 p-3 bg-white rounded-xl border border-earth-200">
                              <p className="text-earth-500 text-xs">Catatan</p>
                              <p className="text-earth-700 text-sm">{batch.notes}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Farmers View */}
        {activeView === 'farmers' && (
          <div className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {farmerStats.map((farmer, index) => (
                <article
                  key={farmer.id}
                  className="bg-white rounded-2xl shadow-sm border border-earth-100 overflow-hidden animate-fade-in"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-heading font-semibold text-earth-900">{farmer.name}</h3>
                        <p className="text-sm text-earth-500 mt-1 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {farmer.location}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-amber-600 flex items-center justify-end gap-1">
                          <Star className="w-4 h-4 fill-current" /> {farmer.rating}
                        </p>
                        <p className="text-xs text-earth-500">Spesialisasi: {farmer.specialty}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <div className="text-center p-3 bg-fresh-50 rounded-xl">
                        <p className="font-heading text-2xl font-bold text-fresh-700">{farmer.batches}</p>
                        <p className="text-xs text-earth-500">Total Batch</p>
                      </div>
                      <div className="text-center p-3 bg-blue-50 rounded-xl">
                        <p className="font-heading text-2xl font-bold text-blue-700">{farmer.totalQuantity} kg</p>
                        <p className="text-xs text-earth-500">Total Kuantitas</p>
                      </div>
                      <div className="text-center p-3 bg-purple-50 rounded-xl">
                        <p className="font-heading text-2xl font-bold text-purple-700">{farmer.pendingBatches}</p>
                        <p className="text-xs text-earth-500">Batch Aktif</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-earth-600 mb-4">
                      <Phone className="w-4 h-4" />
                      <span>{farmer.phone}</span>
                    </div>

                    <button
                      onClick={() => setSelectedFarmer(farmer)}
                      className="w-full py-2 bg-fresh-100 text-fresh-700 font-semibold rounded-xl hover:bg-fresh-200 transition-colors flex items-center justify-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      Lihat Batch
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Supply Needs View */}
        {activeView === 'orders' && (
          <div className="animate-fade-in">
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-600" />
                <div>
                  <h3 className="font-heading font-semibold text-amber-800">Kebutuhan Supply Pesanan</h3>
                  <p className="text-sm text-amber-700">Daftar sayur yang dibutuhkan untuk memenuhi pesanan yang sedang diproses</p>
                </div>
              </div>
            </div>

            {ordersNeedingSupply.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-earth-100">
                <Package className="w-16 h-16 text-fresh-400 mx-auto mb-4" />
                <h3 className="font-heading text-xl font-semibold text-earth-700 mb-2">Tidak Ada Kebutuhan Supply</h3>
                <p className="text-earth-500">Semua pesanan sudah terpenuhi atau tidak ada pesanan aktif</p>
              </div>
            ) : (
              <div className="space-y-4">
                {ordersNeedingSupply.map((need, index) => (
                  <article
                    key={`${need.id}-${need.type}`}
                    className="bg-white rounded-2xl shadow-sm border border-earth-100 p-5 animate-fade-in"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className="w-14 h-14 bg-earth-100 rounded-xl flex items-center justify-center flex-shrink-0">
                          <span className="text-2xl">{need.type === 'bundle' ? '📦' : '🥬'}</span>
                        </div>
                        <div>
                          <h3 className="font-heading font-semibold text-earth-900">{need.name}</h3>
                          <p className="text-sm text-earth-500">{need.type === 'bundle' ? 'Paket Siap Masak' : 'Sayur Segar'}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-6 text-right min-w-[200px]">
                        <div>
                          <p className="text-xs text-earth-500">Dibutuhkan</p>
                          <p className="font-heading text-xl font-bold text-red-600">{need.totalNeeded} {need.unit || 'pcs'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-earth-500">Tersedia</p>
                          <p className="font-heading text-xl font-bold {need.availableStock >= need.totalNeeded ? 'text-green-600' : 'text-amber-600'}">
                            {need.availableStock} {need.unit || 'pcs'}
                          </p>
                        </div>
                        <div className={`px-3 py-1.5 rounded-xl text-sm font-semibold ${
                          need.shortage > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {need.shortage > 0 ? `Kurang ${need.shortage}` : 'Cukup'}
                        </div>
                      </div>
                    </div>

                    {need.shortage > 0 && (
                      <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl">
                        <div className="flex items-center gap-2 text-red-700 mb-2">
                          <AlertTriangle className="w-5 h-5" />
                          <span className="font-semibold">Perlu tambahan supply: {need.shortage} {need.unit || 'pcs'}</span>
                        </div>
                        <p className="text-sm text-red-600">Pesanan terkait: {need.orders.join(', ')}</p>
                      </div>
                    )}

                    {/* Available batches for this produce */}
                    {need.availableStock > 0 && (
                      <details className="mt-4">
                        <summary className="cursor-pointer text-sm text-fresh-700 font-medium flex items-center gap-1">
                          <ChevronDown className="w-4 h-4" />
                          Lihat batch tersedia ({farmerBatches.filter(b => b.produceId === need.id && ['harvested', 'sorted', 'packed'].includes(b.status)).length})
                        </summary>
                        <div className="mt-3 space-y-2">
                          {farmerBatches
                            .filter(b => b.produceId === need.id && ['harvested', 'sorted', 'packed'].includes(b.status))
                            .map(batch => (
                              <div key={batch.id} className="flex items-center justify-between p-3 bg-earth-50 rounded-xl">
                                <div className="flex items-center gap-3">
                                  <User className="w-5 h-5 text-earth-400" />
                                  <div>
                                    <p className="font-medium text-earth-900 text-sm">{batch.farmerName}</p>
                                    <p className="text-xs text-earth-500">{batch.quantity} {batch.unit} • {batchStatuses[batch.status].label} • {qualityGrades[batch.qualityGrade].label}</p>
                                  </div>
                                </div>
                                <span className="font-semibold text-fresh-700">{formatPrice(batch.pricePerUnit)}/{batch.unit}</span>
                              </div>
                            ))}
                        </div>
                      </details>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Analytics View */}
        {activeView === 'analytics' && (
          <div className="animate-fade-in space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Batch', value: farmerBatches.length, icon: Leaf, color: 'text-fresh-600 bg-fresh-100', trend: '+12%', trendColor: 'text-green-600' },
                { label: 'Total Kuantitas', value: `${farmerBatches.reduce((sum, b) => sum + b.quantity, 0)} kg`, icon: Package, color: 'text-blue-600 bg-blue-100', trend: '+8%', trendColor: 'text-green-600' },
                { label: 'Nilai Total', value: formatPrice(farmerBatches.reduce((sum, b) => sum + b.pricePerUnit * b.quantity, 0)), icon: TrendingUp, color: 'text-amber-600 bg-amber-100', trend: '+15%', trendColor: 'text-green-600' },
                { label: 'Petani Aktif', value: farmers.filter(f => farmerBatches.some(b => b.farmerId === f.id)).length, icon: User, color: 'text-purple-600 bg-purple-100', trend: '+2', trendColor: 'text-green-600' },
              ].map((stat, i) => (
                <div key={i} className="bg-white rounded-2xl shadow-sm border border-earth-100 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-earth-500">{stat.label}</p>
                      <p className="font-heading text-2xl font-bold text-earth-900 mt-1">{stat.value}</p>
                    </div>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                      <stat.icon className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-1">
                    <TrendingUp className={`w-4 h-4 ${stat.trendColor}`} />
                    <span className={`text-sm font-medium ${stat.trendColor}`}>{stat.trend} vs bulan lalu</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Status Distribution */}
              <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-6">
                <h3 className="font-heading font-semibold text-earth-900 mb-4">Distribusi Status Batch</h3>
                <div className="space-y-3">
                  {statusFlow.map(status => {
                    const config = batchStatuses[status];
                    const StatusIcon = config.icon;
                    const count = farmerBatches.filter(b => b.status === status).length;
                    const percentage = farmerBatches.length > 0 ? (count / farmerBatches.length) * 100 : 0;
                    return (
                      <div key={status} className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${config.color.replace('text-', 'bg-')}`}>
                          <StatusIcon className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium text-earth-900">{config.label}</span>
                            <span className="text-earth-500">{count} batch ({percentage.toFixed(1)}%)</span>
                          </div>
                          <div className="h-2 bg-earth-100 rounded-full overflow-hidden mt-1">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${percentage}%`, backgroundColor: config.color.split(' ')[0].replace('text-', '') }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quality Distribution */}
              <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-6">
                <h3 className="font-heading font-semibold text-earth-900 mb-4">Distribusi Kualitas</h3>
                <div className="space-y-3">
                  {Object.entries(qualityGrades).map(([key, config]) => {
                    const count = farmerBatches.filter(b => b.qualityGrade === key).length;
                    const percentage = farmerBatches.length > 0 ? (count / farmerBatches.length) * 100 : 0;
                    return (
                      <div key={key} className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl">
                          {config.icon}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between text-sm">
                            <span className={`font-medium ${config.color}`}>{config.label}</span>
                            <span className="text-earth-500">{count} batch ({percentage.toFixed(1)}%)</span>
                          </div>
                          <div className="h-2 bg-earth-100 rounded-full overflow-hidden mt-1">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${percentage}%`, backgroundColor: config.color.split(' ')[0].replace('text-', '') }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Freshness Overview */}
              <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-6 lg:col-span-2">
                <h3 className="font-heading font-semibold text-earth-900 mb-4">Kesegaran Batch Aktif</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-earth-500 border-b border-earth-100">
                        <th className="pb-3 font-medium">Sayur</th>
                        <th className="pb-3 font-medium">Petani</th>
                        <th className="pb-3 font-medium">Jumlah</th>
                        <th className="pb-3 font-medium">Tgl Panen</th>
                        <th className="pb-3 font-medium">Hari Lalu</th>
                        <th className="pb-3 font-medium">Kesegaran</th>
                        <th className="pb-3 font medium">Kualitas</th>
                        <th className="pb-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {farmerBatches
                        .filter(b => ['harvested', 'sorted', 'packed', 'shipping'].includes(b.status))
                        .sort((a, b) => new Date(a.harvestDate) - new Date(b.harvestDate))
                        .slice(0, 15)
                        .map((batch, index) => {
                          const freshness = getFreshness(batch.harvestDate);
                          const FreshnessIcon = freshness.icon;
                          const daysSinceHarvest = getDaysSinceHarvest(batch.harvestDate);
                          const statusConfig = batchStatuses[batch.status];
                          const qualityConfig = qualityGrades[batch.qualityGrade];
                          return (
                            <tr key={batch.id} className="border-b border-earth-100 hover:bg-earth-50/50">
                              <td className="py-3 font-medium text-earth-900">{batch.produceName}</td>
                              <td className="py-3 text-earth-700">{batch.farmerName}</td>
                              <td className="py-3 text-earth-700">{batch.quantity} {batch.unit}</td>
                              <td className="py-3 text-earth-700">{formatDateShort(batch.harvestDate)}</td>
                              <td className="py-3 text-earth-700">{daysSinceHarvest} hari</td>
                              <td className="py-3">
                                <div className="flex items-center gap-2">
                                  <FreshnessIcon className={`w-4 h-4 ${freshness.color}`} />
                                  <span className={`font-medium ${freshness.color}`}>{freshness.label}</span>
                                </div>
                              </td>
                              <td className="py-3">
                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${qualityConfig.color}`}>
                                  {qualityConfig.label}
                                </span>
                              </td>
                              <td className="py-3">
                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusConfig.color}`}>
                                  {statusConfig.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Selected Farmer Detail Modal */}
        {selectedFarmer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in" role="dialog" aria-modal="true">
            <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-scale-in">
              <div className="p-6 border-b border-earth-200 sticky top-0 bg-white z-10 flex items-center justify-between">
                <div>
                  <h2 className="font-heading text-xl font-bold text-earth-900">{selectedFarmer.name}</h2>
                  <p className="text-earth-500 text-sm">{selectedFarmer.location} • {selectedFarmer.specialty}</p>
                </div>
                <button
                  onClick={() => setSelectedFarmer(null)}
                  className="p-2 text-earth-400 hover:text-earth-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center p-4 bg-fresh-50 rounded-xl">
                    <p className="font-heading text-2xl font-bold text-fresh-700">{selectedFarmer.batches}</p>
                    <p className="text-sm text-earth-500">Total Batch</p>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-xl">
                    <p className="font-heading text-2xl font-bold text-blue-700">{selectedFarmer.totalQuantity} kg</p>
                    <p className="text-sm text-earth-500">Total Kuantitas</p>
                  </div>
                  <div className="text-center p-4 bg-amber-50 rounded-xl">
                    <p className="font-heading text-2xl font-bold text-amber-700">{selectedFarmer.rating}</p>
                    <p className="text-sm text-earth-500">Rating</p>
                  </div>
                </div>

                <h3 className="font-heading font-semibold text-earth-900 mb-3">Batch Petani Ini</h3>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {farmerBatches
                    .filter(b => b.farmerId === selectedFarmer.id)
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                    .map(batch => {
                      const statusConfig = batchStatuses[batch.status];
                      return (
                        <div key={batch.id} className="flex items-center justify-between p-3 bg-earth-50 rounded-xl">
                          <div className="flex items-center gap-3">
                            <span className="text-xl">{batch.produceName.includes('Daun') ? '🥬' : '🥕'}</span>
                            <div>
                              <p className="font-medium text-earth-900 text-sm">{batch.produceName}</p>
                              <p className="text-xs text-earth-500">{batch.quantity} {batch.unit} • {formatDateShort(batch.harvestDate)}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusConfig.color}`}>
                              {statusConfig.label}
                            </span>
                            <span className="font-semibold text-fresh-700 text-sm">{formatPrice(batch.pricePerUnit * batch.quantity)}</span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add Batch Modal */}
        {showAddBatchModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in" role="dialog" aria-modal="true" aria-labelledby="add-batch-title">
            <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto animate-scale-in">
              <div className="p-6 border-b border-earth-200 sticky top-0 bg-white z-10 flex items-center justify-between">
                <h2 id="add-batch-title" className="font-heading text-xl font-bold text-earth-900">Tambah Batch Sayur Baru</h2>
                <button
                  onClick={() => setShowAddBatchModal(false)}
                  className="p-2 text-earth-400 hover:text-earth-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleAddBatch(); }} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-earth-700 mb-1">Sayur *</label>
                  <select
                    value={newBatchForm.produceId}
                    onChange={(e) => setNewBatchForm({...newBatchForm, produceId: e.target.value})}
                    required
                    className="w-full px-4 py-3 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all bg-white"
                  >
                    <option value="">Pilih sayur</option>
                    {produce.map(p => (
                      <option key={p.id} value={p.id}>{p.name} - {formatPrice(p.price)}/{p.unit}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-earth-700 mb-1">Petani *</label>
                  <select
                    value={newBatchForm.farmerId}
                    onChange={(e) => setNewBatchForm({...newBatchForm, farmerId: e.target.value})}
                    required
                    className="w-full px-4 py-3 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all bg-white"
                  >
                    <option value="">Pilih petani</option>
                    {farmers.map(f => (
                      <option key={f.id} value={f.id}>{f.name} ({f.location})</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-earth-700 mb-1">Jumlah *</label>
                    <input
                      type="number"
                      value={newBatchForm.quantity}
                      onChange={(e) => setNewBatchForm({...newBatchForm, quantity: parseInt(e.target.value) || 1})}
                      required
                      min="1"
                      className="w-full px-4 py-3 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-earth-700 mb-1">Unit</label>
                    <select
                      value={newBatchForm.unit}
                      onChange={(e) => setNewBatchForm({...newBatchForm, unit: e.target.value})}
                      className="w-full px-4 py-3 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all bg-white"
                    >
                      <option value="kg">kg</option>
                      <option value="pcs">pcs</option>
                      <option value="ikat">ikat</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-earth-700 mb-1">Tanggal Panen *</label>
                  <input
                    type="date"
                    value={newBatchForm.harvestDate}
                    onChange={(e) => setNewBatchForm({...newBatchForm, harvestDate: e.target.value})}
                    required
                    max={today}
                    className="w-full px-4 py-3 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-earth-700 mb-1">Grade Kualitas</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(qualityGrades).map(([key, config]) => (
                      <label key={key} className={`p-3 rounded-xl border-2 cursor-pointer text-center transition-all ${
                        newBatchForm.qualityGrade === key
                          ? `${config.color.replace('text-', 'border-')} bg-white`
                          : 'border-earth-200 hover:border-fresh-300'
                      }`}>
                        <input
                          type="radio"
                          name="qualityGrade"
                          value={key}
                          checked={newBatchForm.qualityGrade === key}
                          onChange={() => setNewBatchForm({...newBatchForm, qualityGrade: key})}
                          className="sr-only"
                        />
                        <div className="text-2xl mb-1">{config.icon}</div>
                        <div className={`text-sm font-medium ${config.color}`}>{config.label}</div>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-earth-700 mb-1">Catatan (Opsional)</label>
                  <textarea
                    value={newBatchForm.notes}
                    onChange={(e) => setNewBatchForm({...newBatchForm, notes: e.target.value})}
                    rows={2}
                    className="w-full px-4 py-3 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all"
                    placeholder="Catatan tambahan tentang batch ini..."
                  />
                </div>

                <div className="flex gap-3 pt-4 border-t border-earth-200">
                  <button
                    type="button"
                    onClick={() => setShowAddBatchModal(false)}
                    className="flex-1 py-3 bg-earth-100 text-earth-700 font-semibold rounded-xl hover:bg-earth-200 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-fresh-600 text-white font-semibold rounded-xl hover:bg-fresh-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Tambah Batch
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}