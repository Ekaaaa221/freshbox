import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { RotateCcw, Calendar, Users, Building2, Home, Utensils, Truck, CreditCard, CheckCircle, AlertCircle, Minus, Plus, X, ArrowRight, Sparkles } from 'lucide-react';

const buyerTypes = [
  { id: 'household', label: 'Rumah Tangga', icon: Home, desc: 'Untuk kebutuhan keluarga sehari-hari' },
  { id: 'student', label: 'Mahasiswa / Kos', icon: Users, desc: 'Paket hemat untuk 1-2 orang' },
  { id: 'worker', label: 'Pekerja Sibuk', icon: Building2, desc: 'Paket praktis untuk profesional' },
  { id: 'warung', label: 'Warung Makan', icon: Utensils, desc: 'Volume besar untuk usaha kuliner kecil' },
  { id: 'catering', label: 'Catering', icon: Utensils, desc: 'Supply rutin untuk bisnis catering' },
  { id: 'restaurant', label: 'Restoran', icon: Building2, desc: 'Volume besar untuk restoran' },
];

const frequencies = [
  { id: 'daily', label: 'Harian', desc: 'Diantar setiap hari kerja', priceMultiplier: 1 },
  { id: 'weekly', label: 'Mingguan', desc: 'Diantar 1x per minggu', priceMultiplier: 0.9 },
];

export default function Subscription({ activeTab, onTabChange }) {
  const { bundles, createSubscription, subscriptions, addToCart } = useApp();

  const [buyerType, setBuyerType] = useState('household');
  const [frequency, setFrequency] = useState('weekly');
  const [selectedBundleId, setSelectedBundleId] = useState('');
  const [deliveryDay, setDeliveryDay] = useState('monday');
  const [deliveryTime, setDeliveryTime] = useState('morning');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [showConfirm, setShowConfirm] = useState(false);
  const [newSubscription, setNewSubscription] = useState(null);

  const selectedBundle = bundles.find(b => b.id === selectedBundleId);
  const selectedBuyerType = buyerTypes.find(bt => bt.id === buyerType);
  const selectedFrequency = frequencies.find(f => f.id === frequency);

  const weeklyPrice = useMemo(() => {
    if (!selectedBundle) return 0;
    const basePrice = selectedBundle.price;
    const multiplier = frequency === 'daily' ? 5 : 1; // 5 working days vs 1 week
    return basePrice * multiplier;
  }, [selectedBundle, frequency]);

  const monthlyPrice = weeklyPrice * 4;
  const savings = frequency === 'weekly' ? Math.round(weeklyPrice * 0.1) : 0;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);
  };

  const handleSubscribe = () => {
    if (!selectedBundleId) return;

    const sub = createSubscription({
      buyerType,
      frequency,
      bundleId: selectedBundleId,
      deliveryDay,
      deliveryTime,
      paymentMethod,
    });

    setNewSubscription(sub);
    setShowConfirm(true);
  };

  const getDayLabel = (day) => {
    const days = {
      monday: 'Senin', tuesday: 'Selasa', wednesday: 'Rabu',
      thursday: 'Kamis', friday: 'Jumat', saturday: 'Sabtu'
    };
    return days[day] || day;
  };

  const getTimeLabel = (time) => {
    const times = { morning: 'Pagi (07:00-10:00)', afternoon: 'Siang (11:00-14:00)', evening: 'Sore (15:00-18:00)' };
    return times[time] || time;
  };

  const getPaymentLabel = (method) => {
    const methods = { cod: 'Bayar di Tempat (COD)', transfer: 'Transfer Bank', ewallet: 'E-Wallet' };
    return methods[method] || method;
  };

  return (
    <section id="subscription" className="min-h-screen bg-earth-50" role="region" aria-label="Berlangganan Sayur Rutin">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-fresh-600 via-fresh-700 to-fresh-800 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%23ffffff%22 fill-opacity=%220.03%22%3E%3Cpath d=%22M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-50" />
        <div className="relative max-w-7xl mx-auto px-4 md:px-8 py-16 md:py-20">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-4 animate-fade-in">
              <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium backdrop-blur-sm">
                <RotateCcw className="w-4 h-4 inline-block mr-1" /> Langganan Otomatis
              </span>
              <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium backdrop-blur-sm">
                <Sparkles className="w-4 h-4 inline-block mr-1" /> Hemat 10% Mingguan
              </span>
            </div>
            <h1 className="font-heading text-4xl md:text-5xl font-bold leading-tight mb-6 text-balance animate-slide-in">
              Berlangganan Sayur <span className="text-fresh-200">Rutin & Hemat</span>
            </h1>
            <p className="text-fresh-100 text-lg md:text-xl mb-8 max-w-xl animate-slide-in" style={{ animationDelay: '100ms' }}>
              Atur jadwal pengiriman sayur segar sesuai kebutuhan. Harian untuk restoran, mingguan untuk rumah tangga.
              Cancel kapan saja, tanpa biaya tersembunyi.
            </p>
            <div className="flex flex-wrap gap-4 animate-slide-in" style={{ animationDelay: '200ms' }}>
              <button
                onClick={() => onTabChange('bundles')}
                className="px-6 py-3 bg-fresh-500/20 text-white border-2 border-white/30 font-semibold rounded-xl hover:bg-fresh-500/30 transition-all backdrop-blur-sm"
              >
                <ArrowRight className="w-5 h-5 inline-block mr-2" /> Beli Sekali Saja
              </button>
              <button
                onClick={() => onTabChange('cart')}
                className="px-6 py-3 bg-white text-fresh-700 font-semibold rounded-xl hover:bg-fresh-50 transition-all shadow-lg"
              >
                Lihat Keranjang
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Subscription Builder */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 -mt-10 md:-mt-12 relative z-10 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Configuration */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Buyer Type */}
            <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-6 animate-fade-in">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-fresh-100 rounded-xl flex items-center justify-center">
                  <RotateCcw className="w-5 h-5 text-fresh-700" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold text-earth-900">1. Tipe Pelanggan</h3>
                  <p className="text-earth-500 text-sm">Pilih kategori yang sesuai untuk penyesuaian paket</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3" role="radiogroup" aria-label="Tipe pelanggan">
                {buyerTypes.map(type => (
                  <button
                    key={type.id}
                    onClick={() => setBuyerType(type.id)}
                    role="radio"
                    aria-checked={buyerType === type.id}
                    className={`relative p-4 rounded-xl border-2 transition-all ${
                      buyerType === type.id
                        ? 'border-fresh-500 bg-fresh-50'
                        : 'border-earth-200 hover:border-fresh-300 hover:bg-fresh-50/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        buyerType === type.id ? 'bg-fresh-600 text-white' : 'bg-earth-100 text-earth-600'
                      }`}>
                        <type.icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 text-left">
                        <p className={`font-medium ${buyerType === type.id ? 'text-fresh-700' : 'text-earth-900'}`}>
                          {type.label}
                        </p>
                        <p className="text-xs text-earth-500">{type.desc}</p>
                      </div>
                    </div>
                    {buyerType === type.id && (
                      <CheckCircle className="absolute top-2 right-2 w-5 h-5 text-fresh-500" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Frequency */}
            <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-6 animate-fade-in">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-fresh-100 rounded-xl flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-fresh-700" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold text-earth-900">2. Frekuensi Pengiriman</h3>
                  <p className="text-earth-500 text-sm">Pilih seberapa sering sayur segar diantar ke tempat Anda</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4" role="radiogroup" aria-label="Frekuensi pengiriman">
                {frequencies.map(freq => (
                  <button
                    key={freq.id}
                    onClick={() => setFrequency(freq.id)}
                    role="radio"
                    aria-checked={frequency === freq.id}
                    className={`relative p-5 rounded-xl border-2 transition-all ${
                      frequency === freq.id
                        ? 'border-fresh-500 bg-fresh-50'
                        : 'border-earth-200 hover:border-fresh-300 hover:bg-fresh-50/50'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        frequency === freq.id ? 'bg-fresh-600 text-white' : 'bg-earth-100 text-earth-600'
                      }`}>
                        {freq.id === 'daily' ? <Calendar className="w-6 h-6" /> : <RotateCcw className="w-6 h-6" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className={`font-semibold ${frequency === freq.id ? 'text-fresh-700' : 'text-earth-900'}`}>
                            {freq.label}
                          </h4>
                          {frequency === freq.id && <CheckCircle className="w-5 h-5 text-fresh-500" />}
                        </div>
                        <p className="text-sm text-earth-600 mt-1">{freq.desc}</p>
                        {freq.id === 'weekly' && (
                          <span className="inline-block mt-2 px-2 py-1 bg-fresh-100 text-fresh-700 text-xs font-medium rounded-full">
                            Hemat 10% dari harga harian
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Bundle Selection */}
            <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-6 animate-fade-in">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-fresh-100 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-fresh-700" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold text-earth-900">3. Pilih Paket Sayur</h3>
                  <p className="text-earth-500 text-sm">Paket yang dikurasi untuk tipe pelanggan {selectedBuyerType?.label.toLowerCase()}</p>
                </div>
              </div>

              <div className="space-y-3" role="radiogroup" aria-label="Pilih paket">
                {bundles.map(bundle => (
                  <button
                    key={bundle.id}
                    onClick={() => setSelectedBundleId(bundle.id)}
                    role="radio"
                    aria-checked={selectedBundleId === bundle.id}
                    className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                      selectedBundleId === bundle.id
                        ? 'border-fresh-500 bg-fresh-50'
                        : 'border-earth-200 hover:border-fresh-300 hover:bg-fresh-50/50'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-3xl">{bundle.image}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className={`font-semibold ${selectedBundleId === bundle.id ? 'text-fresh-700' : 'text-earth-900'}`}>
                            {bundle.name}
                          </h4>
                          {selectedBundleId === bundle.id && <CheckCircle className="w-5 h-5 text-fresh-500" />}
                        </div>
                        <p className="text-sm text-earth-600 mt-1">{bundle.description}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="font-heading text-lg font-bold text-fresh-700">
                            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(bundle.price)}
                          </span>
                          <span className="text-earth-400 line-through text-sm">
                            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(bundle.originalPrice)}
                          </span>
                          <span className="text-fresh-600 text-xs font-medium bg-fresh-50 px-2 py-0.5 rounded-full">
                            Hemat {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(bundle.originalPrice - bundle.price)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 4: Delivery Schedule */}
            <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-6 animate-fade-in">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-fresh-100 rounded-xl flex items-center justify-center">
                  <Truck className="w-5 h-5 text-fresh-700" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold text-earth-900">4. Jadwal Pengiriman</h3>
                  <p className="text-earth-500 text-sm">Tentukan hari dan waktu pengiriman yang nyaman</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-earth-700 mb-2">Hari Pengiriman</label>
                  <select
                    value={deliveryDay}
                    onChange={(e) => setDeliveryDay(e.target.value)}
                    className="w-full px-4 py-3 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all"
                  >
                    <option value="monday">Senin</option>
                    <option value="tuesday">Selasa</option>
                    <option value="wednesday">Rabu</option>
                    <option value="thursday">Kamis</option>
                    <option value="friday">Jumat</option>
                    <option value="saturday">Sabtu</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-earth-700 mb-2">Waktu Pengiriman</label>
                  <select
                    value={deliveryTime}
                    onChange={(e) => setDeliveryTime(e.target.value)}
                    className="w-full px-4 py-3 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all"
                  >
                    <option value="morning">Pagi (07:00 - 10:00)</option>
                    <option value="afternoon">Siang (11:00 - 14:00)</option>
                    <option value="evening">Sore (15:00 - 18:00)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Step 5: Payment Method */}
            <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-6 animate-fade-in">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-fresh-100 rounded-xl flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-fresh-700" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold text-earth-900">5. Metode Pembayaran</h3>
                  <p className="text-earth-500 text-sm">Pilih cara pembayaran yang paling nyaman</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3" role="radiogroup" aria-label="Metode pembayaran">
                {[
                  { id: 'cod', label: 'Bayar di Tempat (COD)', desc: 'Bayar saat sayur tiba', icon: Truck },
                  { id: 'transfer', label: 'Transfer Bank', desc: 'BCA / Mandiri / BNI', icon: Building2 },
                  { id: 'ewallet', label: 'E-Wallet', desc: 'GoPay / OVO / DANA / ShopeePay', icon: CreditCard },
                ].map(method => (
                  <button
                    key={method.id}
                    onClick={() => setPaymentMethod(method.id)}
                    role="radio"
                    aria-checked={paymentMethod === method.id}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      paymentMethod === method.id
                        ? 'border-fresh-500 bg-fresh-50'
                        : 'border-earth-200 hover:border-fresh-300 hover:bg-fresh-50/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        paymentMethod === method.id ? 'bg-fresh-600 text-white' : 'bg-earth-100 text-earth-600'
                      }`}>
                        <method.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className={`font-medium ${paymentMethod === method.id ? 'text-fresh-700' : 'text-earth-900'}`}>
                          {method.label}
                        </p>
                        <p className="text-xs text-earth-500">{method.desc}</p>
                      </div>
                    </div>
                    {paymentMethod === method.id && (
                      <CheckCircle className="absolute top-2 right-2 w-5 h-5 text-fresh-500" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Subscribe Button */}
            {selectedBundleId && (
              <button
                onClick={handleSubscribe}
                className="w-full py-4 bg-fresh-600 text-white font-semibold text-lg rounded-xl hover:bg-fresh-700 transition-all shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:ring-offset-2 animate-fade-in"
                disabled={!selectedBundleId}
              >
                <RotateCcw className="w-6 h-6 inline-block mr-2" />
                Mulai Berlangganan {selectedBundle?.name} - {formatPrice(weeklyPrice)}/{frequency === 'daily' ? 'minggu' : 'minggu'}
              </button>
            )}
          </div>

          {/* Right: Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Price Summary */}
              <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-6 animate-fade-in">
                <h3 className="font-heading text-lg font-bold text-earth-900 mb-4 flex items-center gap-2">
                  <Tag className="w-5 h-5 text-fresh-600" />
                  Ringkasan Biaya
                </h3>

                {selectedBundle ? (
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-earth-600">Paket: {selectedBundle.name}</span>
                      <span className="font-medium text-earth-900">{formatPrice(selectedBundle.price)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-earth-600">Frekuensi: {selectedFrequency?.label}</span>
                      <span className="font-medium text-earth-900">
                        {frequency === 'daily' ? '5x/minggu' : '1x/minggu'}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-earth-600">Estimasi Mingguan</span>
                      <span className="font-semibold text-fresh-700">{formatPrice(weeklyPrice)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-earth-600">Estimasi Bulanan (4 minggu)</span>
                      <span className="font-semibold text-earth-900">{formatPrice(monthlyPrice)}</span>
                    </div>
                    {savings > 0 && (
                      <div className="pt-3 border-t border-earth-100 flex justify-between text-sm">
                        <span className="text-fresh-700 flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" />
                          Hemat bulanan
                        </span>
                        <span className="font-semibold text-fresh-700">{formatPrice(savings * 4)}</span>
                      </div>
                    )}
                    <div className="pt-3 border-t border-earth-100 flex justify-between text-lg">
                      <span className="font-bold text-earth-900">Total / Minggu</span>
                      <span className="font-bold text-fresh-700">{formatPrice(weeklyPrice)}</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-earth-500">
                    <RotateCcw className="w-12 h-12 mx-auto text-earth-300 mb-3" />
                    <p>Pilih paket sayur untuk melihat estimasi biaya</p>
                  </div>
                )}
              </div>

              {/* Benefits */}
              <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-6 animate-fade-in">
                <h3 className="font-heading text-lg font-bold text-earth-900 mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-fresh-600" />
                  Keuntungan Berlangganan
                </h3>
                <ul className="space-y-3">
                  {[
                    'Sayur segar panen pagi diantar langsung',
                    'Harga terkunci, tidak terpengaruh fluktuasi pasar',
                    'Jadwal fleksibel, bisa ubah hari/waktu',
                    'Cancel kapan saja tanpa biaya',
                    'Prioritas stok saat panen musim',
                    'Dukungan WhatsApp khusus pelanggan langganan',
                  ].map((benefit, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-earth-700">
                      <CheckCircle className="w-5 h-5 text-fresh-500 flex-shrink-0 mt-0.5" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Active Subscriptions Preview */}
              {subscriptions.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-6 animate-fade-in">
                  <h3 className="font-heading text-lg font-bold text-earth-900 mb-4 flex items-center gap-2">
                    <RotateCcw className="w-5 h-5 text-fresh-600" />
                    Langganan Aktif ({subscriptions.filter(s => s.status === 'Active').length})
                  </h3>
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {subscriptions.filter(s => s.status === 'Active').slice(0, 3).map(sub => (
                      <div key={sub.id} className="p-3 bg-fresh-50 rounded-xl border border-fresh-100">
                        <div className="flex justify-between">
                          <span className="font-medium text-earth-900 text-sm">{sub.bundleName}</span>
                          <span className="text-fresh-700 font-semibold text-sm">{formatPrice(sub.price)}/{sub.frequency === 'daily' ? 'hr' : 'mg'}</span>
                        </div>
                        <p className="text-xs text-earth-500 mt-1">Berikutnya: {new Date(sub.nextDelivery).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
                      </div>
                    ))}
                    {subscriptions.filter(s => s.status === 'Active').length > 3 && (
                      <button
                        onClick={() => onTabChange('orders')}
                        className="text-sm text-fresh-600 font-medium hover:underline w-full text-left mt-2"
                      >
                        Lihat semua {subscriptions.filter(s => s.status === 'Active').length} langganan →
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && newSubscription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 animate-scale-in">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-fresh-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-fresh-600" />
              </div>
              <h3 id="confirm-title" className="font-heading text-2xl font-bold text-earth-900">Berlangganan Berhasil!</h3>
              <p className="text-earth-600 mt-2">Langganan Anda telah diaktifkan</p>
            </div>

            <div className="bg-fresh-50 rounded-xl p-4 mb-6">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-earth-600">ID Langganan</span>
                  <span className="font-mono font-bold text-fresh-700">{newSubscription.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-earth-600">Paket</span>
                  <span className="font-medium text-earth-900">{newSubscription.bundleName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-earth-600">Frekuensi</span>
                  <span className="font-medium text-earth-900">{newSubscription.frequency === 'daily' ? 'Harian' : 'Mingguan'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-earth-600">Pengiriman Berikutnya</span>
                  <span className="font-medium text-earth-900">{new Date(newSubscription.nextDelivery).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-earth-600">Total / {newSubscription.frequency === 'daily' ? 'Minggu' : 'Minggu'}</span>
                  <span className="font-bold text-fresh-700">{formatPrice(newSubscription.price * (newSubscription.frequency === 'daily' ? 5 : 1))}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setShowConfirm(false); setNewSubscription(null); onTabChange('orders'); }}
                className="flex-1 py-3 bg-fresh-600 text-white font-semibold rounded-xl hover:bg-fresh-700 transition-colors"
              >
                Lihat Pesanan
              </button>
              <button
                onClick={() => { setShowConfirm(false); setNewSubscription(null); }}
                className="flex-1 py-3 bg-earth-100 text-earth-700 font-semibold rounded-xl hover:bg-earth-200 transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}