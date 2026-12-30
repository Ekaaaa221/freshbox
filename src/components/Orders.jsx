import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Package, Truck, CheckCircle, Clock, XCircle, Star,
  RefreshCw, Calendar, MapPin,
  CreditCard, Leaf, Sparkles, ChevronDown, ChevronUp,
  Flag
} from 'lucide-react';

const statusConfig = {
  pending: { label: 'Menunggu Konfirmasi', icon: Clock, color: 'text-amber-600 bg-amber-100', progress: 10 },
  confirmed: { label: 'Dikonfirmasi', icon: CheckCircle, color: 'text-blue-600 bg-blue-100', progress: 25 },
  preparing: { label: 'Disiapkan', icon: Package, color: 'text-purple-600 bg-purple-100', progress: 40 },
  shipping: { label: 'Dikirim', icon: Truck, color: 'text-fresh-600 bg-fresh-100', progress: 70 },
  delivered: { label: 'Terkirim', icon: CheckCircle, color: 'text-green-600 bg-green-100', progress: 100 },
  cancelled: { label: 'Dibatalkan', icon: XCircle, color: 'text-red-600 bg-red-100', progress: 0 },
};

const progressFlow = ['pending', 'confirmed', 'preparing', 'shipping', 'delivered'];

const evaluationCriteria = [
  { key: 'freshness', label: 'Kesegaran', icon: Leaf, desc: 'Sayur masih segar, hijau, tidak layu' },
  { key: 'packaging', label: 'Kemasan', icon: Package, desc: 'Kemasan rapi, tidak bocor, menjaga kesegaran' },
  { key: 'accuracy', label: 'Kesesuaian', icon: CheckCircle, desc: 'Item sesuai pesanan, jumlah benar' },
  { key: 'delivery', label: 'Pengiriman', icon: Truck, desc: 'Tepat waktu, kurir ramah, alamat tepat' },
  { key: 'value', label: 'Nilai', icon: Sparkles, desc: 'Harga wajar, kualitas sesuai harapan' },
];

const buyerTypes = {
  household: 'Rumah Tangga',
  student: 'Mahasiswa / Kos',
  worker: 'Pekerja Sibuk',
  warung: 'Warung Makan',
  catering: 'Catering',
  restaurant: 'Restoran',
};

const paymentMethods = {
  cod: 'Bayar di Tempat (COD)',
  transfer: 'Transfer Bank',
  ewallet: 'E-Wallet',
};

const deliverySlots = {
  morning: 'Pagi (07:00 - 10:00)',
  afternoon: 'Siang (11:00 - 14:00)',
  evening: 'Sore (15:00 - 18:00)',
};

const deliveryZones = {
  near: 'Dekat (0-5 km)',
  default: 'Menengah (5-12 km)',
  far: 'Jauh (>12 km)',
  pickup: 'Ambil di Hub FreshBox',
};

const HUB_ADDRESS = 'Jl. Pradah Kalikendal, Dukuh Pakis, Surabaya';

export default function Orders() {
  const navigate = useNavigate();
  const { orders, submitEvaluation, updateOrderStatus, simulateOrderProgress } = useApp();
  const [showEvaluationModal, setShowEvaluationModal] = useState(false);
  const [evaluatingOrderId, setEvaluatingOrderId] = useState(null);
  const [evaluationForm, setEvaluationForm] = useState({});
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [expandedOrders, setExpandedOrders] = useState(new Set());

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };

  const formatDateTime = (dateStr) => {
    return new Date(dateStr).toLocaleString('id-ID', {
      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const filteredOrders = useMemo(() => {
    let result = [...orders].sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'highest') return b.total - a.total;
      if (sortBy === 'lowest') return a.total - b.total;
      return 0;
    });

    if (filterStatus !== 'all') {
      result = result.filter(o => o.status === filterStatus);
    }
    return result;
  }, [orders, filterStatus, sortBy]);

  const toggleExpand = (orderId) => {
    setExpandedOrders(prev => {
      const next = new Set(prev);
      if (next.has(orderId)) next.delete(orderId);
      else next.add(orderId);
      return next;
    });
  };

  const openEvaluation = (order) => {
    setEvaluatingOrderId(order.id);
    setEvaluationForm({
      ratings: {},
      comment: '',
      wouldRecommend: true,
      issues: [],
    });
    setShowEvaluationModal(true);
  };

  const handleRatingChange = (criterion, value) => {
    setEvaluationForm(prev => ({
      ...prev,
      ratings: { ...prev.ratings, [criterion]: value },
    }));
  };

  const handleSubmitEvaluation = () => {
    if (!evaluatingOrderId) return;
    const ratings = evaluationForm.ratings || {};
    if (!evaluationCriteria.every((c) => ratings[c.key])) return;
    submitEvaluation(evaluatingOrderId, {
      ratings,
      comment: evaluationForm.comment || '',
      wouldRecommend: evaluationForm.wouldRecommend !== false,
      issues: evaluationForm.issues || [],
    });
    setShowEvaluationModal(false);
    setEvaluatingOrderId(null);
  };

  const getAverageRating = (ratings) => {
    const values = Object.values(ratings || {});
    if (values.length === 0) return 0;
    return values.reduce((a, b) => a + b, 0) / values.length;
  };

  const canEvaluate = (order) => {
    return order.status === 'delivered' && !order.evaluation;
  };

  const getNextStatus = (status) => {
    const currentIndex = progressFlow.indexOf(status);
    if (currentIndex === -1 || currentIndex >= progressFlow.length - 1) return null;
    return progressFlow[currentIndex + 1];
  };

  const allCriteriaRated = evaluationCriteria.every((criterion) => evaluationForm.ratings?.[criterion.key]);

  if (orders.length === 0) {
    return (
      <section id="orders" className="min-h-screen bg-earth-50" role="region" aria-label="Riwayat Pesanan">
        <div className="max-w-3xl mx-auto px-4 md:px-8 py-24 text-center">
          <div className="inline-block p-6 bg-earth-100 rounded-2xl mb-6">
            <Package className="w-16 h-16 text-earth-400 mx-auto" />
          </div>
          <h2 className="font-heading text-2xl font-bold text-earth-900 mb-3">Belum Ada Pesanan</h2>
          <p className="text-earth-500 mb-8 max-w-md mx-auto">Mulai belanja sayur segar dan pesananmu akan muncul di sini.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <button
              onClick={() => navigate('/')}
              className="px-8 py-3 bg-fresh-600 text-white font-semibold rounded-xl hover:bg-fresh-700 transition-colors flex items-center gap-2"
            >
              <Leaf className="w-5 h-5" />
              Beli Sayur Per Item
            </button>
            <button
              onClick={() => navigate('/bundles')}
              className="px-8 py-3 bg-fresh-100 text-fresh-700 font-semibold rounded-xl hover:bg-fresh-200 transition-colors flex items-center gap-2"
            >
              <Sparkles className="w-5 h-5" />
              Paket Siap Masak
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="orders" className="min-h-screen bg-earth-50" role="region" aria-label="Riwayat Pesanan">
      {/* Header */}
      <div className="bg-white border-b border-earth-200 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h1 className="font-heading text-2xl font-bold text-earth-900 flex items-center gap-2">
              <Package className="w-7 h-7 text-fresh-600" />
              Riwayat Pesanan
            </h1>
            <div className="flex flex-wrap gap-3">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all bg-white"
                aria-label="Filter status"
              >
                <option value="all">Semua Status</option>
                <option value="pending">Menunggu Konfirmasi</option>
                <option value="confirmed">Dikonfirmasi</option>
                <option value="preparing">Disiapkan</option>
                <option value="shipping">Dikirim</option>
                <option value="delivered">Terkirim</option>
                <option value="cancelled">Dibatalkan</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all bg-white"
                aria-label="Urutkan"
              >
                <option value="newest">Terbaru</option>
                <option value="oldest">Terlama</option>
                <option value="highest">Total Tertinggi</option>
                <option value="lowest">Total Terendah</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="max-w-5xl mx-auto px-4 md:px-8 py-8">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-16 h-16 text-earth-300 mx-auto mb-4" />
            <h3 className="font-heading text-xl font-semibold text-earth-700 mb-2">Tidak Ada Pesanan</h3>
            <p className="text-earth-500">Tidak ada pesanan dengan filter "{filterStatus}"</p>
          </div>
        ) : (
          <div className="space-y-4" role="list" aria-label="Daftar pesanan">
            {filteredOrders.map((order, index) => {
              const config = statusConfig[order.status] || statusConfig.pending;
              const StatusIcon = config.icon;
              const isExpanded = expandedOrders.has(order.id);
              const hasEvaluation = !!order.evaluation;
              const canEval = canEvaluate(order);
              const nextStatus = getNextStatus(order.status);

              return (
                <article
                  key={order.id}
                  className="bg-white rounded-2xl shadow-sm border border-earth-100 overflow-hidden animate-fade-in"
                  style={{ animationDelay: `${index * 30}ms` }}
                  role="listitem"
                >
                  {/* Order Header */}
                  <div className="flex items-center gap-2 p-5">
                    <button
                      onClick={() => toggleExpand(order.id)}
                      className="flex flex-1 items-center justify-between gap-4 text-left min-w-0"
                      aria-expanded={isExpanded}
                      aria-controls={`order-details-${order.id}`}
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${config.color.replace('text-', 'bg-').replace('bg-', 'bg-')}`}>
                          <StatusIcon className="w-6 h-6" style={{ color: config.color.split(' ')[0].replace('text-', '') }} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className="font-mono font-bold text-earth-900 text-sm">{order.id}</span>
                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${config.color}`}>
                              {config.label}
                            </span>
                            {order.isSubscription && (
                              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">
                                Langganan
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-1 text-sm text-earth-500 flex-wrap">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {formatDate(order.createdAt)}
                            </span>
                            <span className="flex items-center gap-1">
                              <CreditCard className="w-4 h-4" />
                              {paymentMethods[order.payment?.method] || order.payment?.method}
                            </span>
                            <span className="font-heading font-bold text-fresh-700 ml-auto">
                              {formatPrice(order.total)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="p-2 text-earth-400 hover:text-earth-600 transition-colors">
                        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </div>
                    </button>
                    {canEval && (
                      <button
                        onClick={() => openEvaluation(order)}
                        className="px-3 py-1.5 text-sm font-medium text-fresh-700 bg-fresh-50 rounded-lg hover:bg-fresh-100 transition-colors flex items-center gap-1 shrink-0"
                      >
                        <Star className="w-4 h-4" />
                        Evaluasi
                      </button>
                    )}
                  </div>

                  {/* Expanded Details */}
                  <div
                    id={`order-details-${order.id}`}
                    className={`overflow-hidden transition-all duration-300 ${isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}
                  >
                    <div className="border-t border-earth-100 bg-earth-50 p-5">
                      {/* Progress Tracker */}
                      <div className="mb-6">
                        <h4 className="font-heading font-semibold text-earth-900 mb-4">Progress Pengiriman</h4>
                        <div className="relative">
                          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-earth-200" />
                          <div className="space-y-6">
                            {progressFlow.map((status, idx) => {
                              const stepConfig = statusConfig[status];
                              const StepIcon = stepConfig.icon;
                              const currentIndex = progressFlow.indexOf(order.status);
                              const isCompleted = currentIndex >= idx;
                              const isCurrent = order.status === status;

                              return (
                                <div key={status} className="relative flex items-start gap-4">
                                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 relative z-10 ${
                                    isCompleted ? stepConfig.color.replace('text-', 'bg-') : 'bg-earth-100'
                                  }`}>
                                    {isCompleted ? (
                                      <CheckCircle className="w-6 h-6 text-white" />
                                    ) : (
                                      <StepIcon className={`w-6 h-6 ${isCurrent ? stepConfig.color : 'text-earth-400'}`} />
                                    )}
                                  </div>
                                  <div className="flex-1 pt-1">
                                    <p className={`font-medium text-sm ${isCompleted ? 'text-earth-900' : isCurrent ? 'text-fresh-700' : 'text-earth-500'}`}>
                                      {stepConfig.label}
                                    </p>
                                    {isCurrent && order.status !== 'delivered' && (
                                      <p className="text-xs text-fresh-600 mt-0.5">Sedang diproses...</p>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        {order.status === 'cancelled' && (
                          <p className="mt-4 text-sm font-medium text-red-600">Pesanan ini telah dibatalkan.</p>
                        )}
                        {nextStatus && (
                          <button
                            type="button"
                            onClick={() => {
                              if (nextStatus === 'delivered') simulateOrderProgress(order.id);
                              else updateOrderStatus(order.id, nextStatus);
                            }}
                            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-fresh-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-fresh-700 transition-colors"
                          >
                            <RefreshCw className="w-4 h-4" />
                            Tandai {statusConfig[nextStatus].label}
                          </button>
                        )}
                      </div>

                      {/* Order Details Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                        <div className="bg-white rounded-xl p-4 border border-earth-100">
                          <p className="text-xs text-earth-500 uppercase tracking-wider mb-1">Tanggal Pesan</p>
                          <p className="font-medium text-earth-900">{formatDateTime(order.createdAt)}</p>
                        </div>
                        <div className="bg-white rounded-xl p-4 border border-earth-100">
                          <p className="text-xs text-earth-500 uppercase tracking-wider mb-1">Tipe Pembeli</p>
                          <p className="font-medium text-earth-900">{buyerTypes[order.customer?.buyerType] || order.customer?.buyerType}</p>
                        </div>
                        <div className="bg-white rounded-xl p-4 border border-earth-100">
                          <p className="text-xs text-earth-500 uppercase tracking-wider mb-1">
                            {order.delivery?.method === 'pickup' ? 'Pengambilan' : 'Pengiriman'}
                          </p>
                          <p className="font-medium text-earth-900">
                            {formatDate(order.delivery?.date)} - {deliverySlots[order.delivery?.slot] || order.delivery?.slot}
                          </p>
                        </div>
                        <div className="bg-white rounded-xl p-4 border border-earth-100">
                          <p className="text-xs text-earth-500 uppercase tracking-wider mb-1">Area</p>
                          <p className="font-medium text-earth-900">{order.delivery?.method === 'pickup' ? deliveryZones.pickup : (deliveryZones[order.delivery?.zone] || order.delivery?.zone)}</p>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="mb-6">
                        <h4 className="font-heading font-semibold text-earth-900 mb-3">Item Pesanan</h4>
                        <div className="bg-white rounded-xl border border-earth-100 overflow-hidden">
                          <div className="grid grid-cols-12 gap-2 px-4 py-3 bg-earth-50 text-xs font-medium text-earth-600">
                            <div className="col-span-5">Item</div>
                            <div className="col-span-2 text-center">Qty</div>
                            <div className="col-span-2 text-right">Harga</div>
                            <div className="col-span-3 text-right">Subtotal</div>
                          </div>
                          <div className="divide-y divide-earth-100">
                            {order.items.map((item, i) => (
                              <div key={i} className="px-4 py-3 grid grid-cols-12 gap-2 items-center text-sm">
                                <div className="col-span-5 flex items-center gap-2">
                                  <span>{item.type === 'bundle' ? '📦' : '🥬'}</span>
                                  <span className="font-medium text-earth-900">{item.name}</span>
                                </div>
                                <div className="col-span-2 text-center text-earth-700">{item.quantity}</div>
                                <div className="col-span-2 text-right text-earth-600">{formatPrice(item.price)}</div>
                                <div className="col-span-3 text-right font-semibold text-earth-900">{formatPrice(item.price * item.quantity)}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Price Breakdown */}
                      <div className="bg-white rounded-xl border border-earth-100 p-4 mb-6">
                        <h4 className="font-heading font-semibold text-earth-900 mb-3">Rincian Biaya</h4>
                        <dl className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <dt className="text-earth-600">Subtotal</dt>
                            <dd className="font-medium text-earth-900">{formatPrice(order.subtotal)}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-earth-600 flex items-center gap-1">
                              <Truck className="w-4 h-4" />
                              {order.delivery?.method === 'pickup'
                                ? 'Ambil di Tempat'
                                : `Pengiriman (${deliveryZones[order.delivery?.zone] || order.delivery?.zone})`}
                            </dt>
                            <dd className="font-medium text-earth-900">{order.shipping === 0 ? 'GRATIS' : formatPrice(order.shipping)}</dd>
                          </div>
                          <div className="pt-2 border-t border-earth-200 flex justify-between text-lg font-bold">
                            <dt className="text-earth-900">Total</dt>
                            <dd className="text-fresh-700">{formatPrice(order.total)}</dd>
                          </div>
                        </dl>
                      </div>

                      {/* Delivery Address */}
                      <div className="bg-white rounded-xl border border-earth-100 p-4 mb-6">
                        <h4 className="font-heading font-semibold text-earth-900 mb-3 flex items-center gap-2">
                          <MapPin className="w-5 h-5 text-fresh-600" />
                          {order.delivery?.method === 'pickup' ? 'Lokasi Pengambilan' : 'Alamat Pengiriman'}
                        </h4>
                        <address className="text-earth-700 not-italic whitespace-pre-line">
                          {order.delivery?.method === 'pickup'
                            ? (order.delivery?.hubAddress || HUB_ADDRESS)
                            : order.delivery?.address}
                        </address>
                        {order.delivery?.method === 'pickup' && (
                          <p className="mt-2 text-sm text-earth-500">Jam operasional hub: Senin–Sabtu, 06.00–20.00 WIB</p>
                        )}
                        {order.delivery?.notes && (
                          <p className="mt-2 text-sm text-earth-500 italic">Catatan: {order.delivery.notes}</p>
                        )}
                      </div>

                      {/* Evaluation Section */}
                      <div className="bg-white rounded-xl border border-earth-100 p-4">
                        <h4 className="font-heading font-semibold text-earth-900 mb-3 flex items-center gap-2">
                          <Star className="w-5 h-5 text-amber-500" />
                          Evaluasi Pesanan
                        </h4>
                        {hasEvaluation ? (
                          <div className="space-y-4">
                            <div className="flex items-center gap-4">
                              <div className="text-3xl font-bold text-amber-600">
                                {getAverageRating(order.evaluation.ratings).toFixed(1)}
                              </div>
                              <div className="flex gap-1">
                                {[1,2,3,4,5].map(star => (
                                  <Star
                                    key={star}
                                    className={`w-5 h-5 ${star <= Math.round(getAverageRating(order.evaluation.ratings)) ? 'fill-current text-amber-400' : 'text-earth-200'}`}
                                  />
                                ))}
                              </div>
                              <span className="text-sm text-earth-500">Rata-rata</span>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                              {evaluationCriteria.map(c => {
                                const CriterionIcon = c.icon;
                                const rating = order.evaluation.ratings[c.key] || 0;
                                return (
                                  <div key={c.key} className="text-center p-3 bg-earth-50 rounded-xl">
                                    <CriterionIcon className="w-5 h-5 mx-auto mb-1 text-fresh-600" />
                                    <div className="flex justify-center gap-0.5 mb-1">
                                      {[1,2,3,4,5].map(s => (
                                        <Star key={s} className={`w-4 h-4 ${s <= rating ? 'fill-current text-amber-400' : 'text-earth-200'}`} />
                                      ))}
                                    </div>
                                    <p className="text-xs text-earth-600">{c.label}</p>
                                  </div>
                                );
                              })}
                            </div>

                            {order.evaluation.comment && (
                              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                                <p className="font-medium text-amber-800 mb-1">Komentar:</p>
                                <p className="text-amber-700">"{order.evaluation.comment}"</p>
                              </div>
                            )}

                            <div className="flex items-center gap-4 text-sm text-earth-600">
                              <span className="flex items-center gap-1">
                                {order.evaluation.wouldRecommend ? (
                                  <span className="text-green-600">✓ Akan merekomendasikan</span>
                                ) : (
                                  <span className="text-red-600">✗ Tidak merekomendasikan</span>
                                )}
                              </span>
                              {order.evaluation.issues?.length > 0 && (
                                <span className="flex items-center gap-1">
                                  <Flag className="w-4 h-4 text-red-500" />
                                  Masalah: {order.evaluation.issues.join(', ')}
                                </span>
                              )}
                            </div>

                            <p className="text-xs text-earth-500">
                              Dievaluasi pada {formatDateTime(order.evaluation.evaluatedAt)}
                            </p>
                          </div>
                        ) : canEval ? (
                          <div className="text-center py-6">
                            <Star className="w-12 h-12 text-earth-300 mx-auto mb-3" />
                            <p className="text-earth-600 mb-4">Bagaimana pengalamanmu dengan pesanan ini?</p>
                            <button
                              onClick={() => openEvaluation(order)}
                              className="px-6 py-2.5 bg-fresh-600 text-white font-semibold rounded-xl hover:bg-fresh-700 transition-colors inline-flex items-center gap-2"
                            >
                              <Star className="w-5 h-5" />
                              Beri Evaluasi
                            </button>
                          </div>
                        ) : order.status !== 'delivered' ? (
                          <div className="text-center py-6 text-earth-500">
                            <Clock className="w-12 h-12 text-earth-300 mx-auto mb-3" />
                            <p>Evaluasi tersedia setelah pesanan terkirim</p>
                            <p className="text-sm mt-1">Status saat ini: {config.label}</p>
                          </div>
                        ) : (
                          <div className="text-center py-6 text-earth-500">
                            <CheckCircle className="w-12 h-12 text-fresh-400 mx-auto mb-3" />
                            <p>Terima kasih telah mengevaluasi pesanan ini!</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Summary Stats */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Pesanan', value: orders.length, icon: Package, color: 'text-blue-600 bg-blue-100' },
            { label: 'Terkirim', value: orders.filter(o => o.status === 'delivered').length, icon: CheckCircle, color: 'text-green-600 bg-green-100' },
            { label: 'Diproses', value: orders.filter(o => ['pending','confirmed','preparing','shipping'].includes(o.status)).length, icon: Clock, color: 'text-amber-600 bg-amber-100' },
            { label: 'Total Belanja', value: formatPrice(orders.reduce((sum, o) => sum + o.total, 0)), icon: Sparkles, color: 'text-fresh-600 bg-fresh-100' },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-xl border border-earth-100 p-5 text-center">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <p className="font-heading text-2xl font-bold text-earth-900">{stat.value}</p>
              <p className="text-sm text-earth-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Evaluation Modal */}
      {showEvaluationModal && evaluatingOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in" role="dialog" aria-modal="true" aria-labelledby="eval-title">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="p-6 border-b border-earth-200 sticky top-0 bg-white z-10">
              <div className="flex items-center justify-between">
                <h2 id="eval-title" className="font-heading text-xl font-bold text-earth-900">Evaluasi Pesanan</h2>
                <button
                  onClick={() => { setShowEvaluationModal(false); setEvaluatingOrderId(null); }}
                  className="p-2 text-earth-400 hover:text-earth-600 transition-colors"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleSubmitEvaluation(); }} className="p-6 space-y-6">
              <p className="text-earth-600">Bantu kami memperbaiki layanan dengan memberikan penilaian jujur:</p>

              {/* Rating Criteria */}
              <div className="space-y-4">
                {evaluationCriteria.map(criterion => {
                  const CriterionIcon = criterion.icon;
                  const currentRating = evaluationForm.ratings[criterion.key] || 0;
                  return (
                    <div key={criterion.key} className="bg-earth-50 rounded-xl p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <CriterionIcon className="w-6 h-6 text-fresh-600" />
                        <div>
                          <p className="font-medium text-earth-900">{criterion.label}</p>
                          <p className="text-sm text-earth-500">{criterion.desc}</p>
                        </div>
                      </div>
                      <div className="flex gap-2" role="radiogroup" aria-label={`Rating ${criterion.label}`}>
                        {[1,2,3,4,5].map(star => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => handleRatingChange(criterion.key, star)}
                            className={`flex-1 py-3 rounded-xl border-2 transition-all font-medium ${
                              currentRating >= star
                                ? 'bg-fresh-600 border-fresh-600 text-white'
                                : 'bg-white border-earth-200 text-earth-500 hover:border-fresh-300 hover:text-fresh-600'
                            }`}
                            aria-pressed={currentRating >= star}
                          >
                            {star} ⭐
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Would Recommend */}
              <div className="bg-fresh-50 border border-fresh-200 rounded-xl p-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={evaluationForm.wouldRecommend}
                    onChange={(e) => setEvaluationForm({...evaluationForm, wouldRecommend: e.target.checked})}
                    className="w-5 h-5 text-fresh-600 border-earth-300 rounded focus:ring-fresh-500"
                  />
                  <span className="font-medium text-earth-900">Saya akan merekomendasikan FreshBox ke teman/keluarga</span>
                </label>
              </div>

              {/* Issues */}
              <div>
                <label className="block text-sm font-medium text-earth-700 mb-2">Masalah yang ditemui (opsional)</label>
                <div className="flex flex-wrap gap-2">
                  {['Sayur kurang segar', 'Kemasan rusak/bocor', 'Item tidak sesuai', 'Pengiriman terlambat', 'Kurir tidak ramah', 'Harga terlalu mahal'].map(issue => (
                    <label key={issue} className="cursor-pointer">
                      <input
                        type="checkbox"
                        value={issue}
                        checked={evaluationForm.issues?.includes(issue) || false}
                        onChange={(e) => {
                          const issues = evaluationForm.issues || [];
                          if (e.target.checked) {
                            setEvaluationForm({...evaluationForm, issues: [...issues, issue]});
                          } else {
                            setEvaluationForm({...evaluationForm, issues: issues.filter(i => i !== issue)});
                          }
                        }}
                        className="sr-only"
                      />
                      <span className={`px-3 py-1.5 rounded-full text-sm border-2 cursor-pointer transition-all ${
                        evaluationForm.issues?.includes(issue)
                          ? 'bg-red-100 border-red-400 text-red-700'
                          : 'bg-white border-earth-200 text-earth-600 hover:border-red-300'
                      }`}>
                        {issue}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Comment */}
              <div>
                <label className="block text-sm font-medium text-earth-700 mb-2">Komentar Tambahan (opsional)</label>
                <textarea
                  value={evaluationForm.comment || ''}
                  onChange={(e) => setEvaluationForm({...evaluationForm, comment: e.target.value})}
                  rows={3}
                  className="w-full px-4 py-3 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all"
                  placeholder="Ceritakan pengalaman Anda..."
                />
              </div>

              {/* Submit */}
              {!allCriteriaRated && (
                <p className="text-sm text-amber-700">Beri rating untuk semua kriteria sebelum mengirim evaluasi.</p>
              )}
              <div className="flex gap-4 pt-4 border-t border-earth-200">
                <button
                  type="button"
                  onClick={() => { setShowEvaluationModal(false); setEvaluatingOrderId(null); }}
                  className="flex-1 py-3 bg-earth-100 text-earth-700 font-semibold rounded-xl hover:bg-earth-200 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!allCriteriaRated}
                  className="flex-1 py-3 bg-fresh-600 text-white font-semibold rounded-xl hover:bg-fresh-700 transition-colors flex items-center justify-center gap-2 disabled:bg-earth-300 disabled:cursor-not-allowed"
                >
                  <Star className="w-5 h-5" />
                  Kirim Evaluasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}