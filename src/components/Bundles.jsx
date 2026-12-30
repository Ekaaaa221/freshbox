import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Package, Tag, Minus, Plus, Check, Truck, Sparkles, ArrowRight } from 'lucide-react';

const bundleCategories = ['All', 'Soup', 'Stir-Fry', 'Traditional', 'Weekly', 'Bulk'];

export default function Bundles({ activeTab, onTabChange }) {
  const navigate = useNavigate();
  const { bundles, addToCart, updateCartQuantity, cart } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedBundle, setExpandedBundle] = useState(null);

  const filteredBundles = bundles.filter(bundle =>
    selectedCategory === 'All' || bundle.category === selectedCategory
  );

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);
  };

  const getSavings = (bundle) => {
    return bundle.originalPrice - bundle.price;
  };

  const getSavingsPercent = (bundle) => {
    return Math.round((getSavings(bundle) / bundle.originalPrice) * 100);
  };

  const isInCart = (bundleId) => {
    return cart.some(item => item.id === bundleId && item.type === 'bundle');
  };

  const getCartQuantity = (bundleId) => {
    const item = cart.find(item => item.id === bundleId && item.type === 'bundle');
    return item ? item.quantity : 0;
  };

  return (
    <section id="bundles" className="min-h-screen bg-earth-50" role="region" aria-label="Paket Sayuran Siap Masak">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-fresh-600 via-fresh-700 to-fresh-800 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%23ffffff%22 fill-opacity=%220.03%22%3E%3Cpath d=%22M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-50" />
        <div className="relative max-w-7xl mx-auto px-4 md:px-8 py-16 md:py-20">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-4 animate-fade-in">
              <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium backdrop-blur-sm">
                <Package className="w-4 h-4 inline-block mr-1" /> Kurasi Pakar
              </span>
              <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium backdrop-blur-sm">
                <Sparkles className="w-4 h-4 inline-block mr-1" /> Hemat Hingga 20%
              </span>
            </div>
            <h1 className="font-heading text-4xl md:text-5xl font-bold leading-tight mb-6 text-balance animate-slide-in">
              Paket Sayuran <span className="text-fresh-200">Siap Masak</span>
            </h1>
            <p className="text-fresh-100 text-lg md:text-xl mb-8 max-w-xl animate-slide-in" style={{ animationDelay: '100ms' }}>
              Kombinasi sayur segar yang sudah dikurasi untuk menu harian Anda.
              Hemat waktu belanja, hemat biaya, dan pasti segar.
            </p>
            <div className="flex flex-wrap gap-4 animate-slide-in" style={{ animationDelay: '200ms' }}>
              <button
                onClick={() => navigate('/')}
                className="px-6 py-3 bg-fresh-500/20 text-white border-2 border-white/30 font-semibold rounded-xl hover:bg-fresh-500/30 transition-all backdrop-blur-sm"
              >
                <ArrowRight className="w-5 h-5 inline-block mr-2" /> Beli Per Item
              </button>
              <button
                onClick={() => navigate('/subscription')}
                className="px-6 py-3 bg-white text-fresh-700 font-semibold rounded-xl hover:bg-fresh-50 transition-all shadow-lg"
              >
                <Sparkles className="w-5 h-5 inline-block mr-2" /> Langganan Rutin
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 -mt-10 md:-mt-12 relative z-10 mb-8 animate-fade-in">
        <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-2 md:p-3">
          <div className="flex flex-wrap gap-1 md:gap-2" role="tablist" aria-label="Kategori paket">
            {bundleCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`px-4 py-2 md:px-5 md:py-2.5 rounded-xl text-sm font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-fresh-600 text-white shadow-md'
                    : 'text-earth-600 hover:text-fresh-700 hover:bg-fresh-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bundles Grid */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBundles.map((bundle, index) => (
            <article
              key={bundle.id}
              className="group bg-white rounded-2xl shadow-sm border border-earth-100 overflow-hidden hover:shadow-xl hover:border-fresh-200 transition-all duration-300 animate-fade-in relative"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              {/* Bundle Header */}
              <div className="relative h-48 md:h-52 bg-gradient-to-br from-fresh-50 to-fresh-100 flex items-center justify-center">
                <span className="text-7xl md:text-9xl opacity-90 group-hover:scale-105 transition-transform duration-300">{bundle.image}</span>

                {/* Savings Badge */}
                <div className="absolute top-4 right-4">
                  <span className="bg-fresh-600 text-white px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    Hemat {getSavingsPercent(bundle)}%
                  </span>
                </div>

                {/* Category Tag */}
                <div className="absolute bottom-4 left-4">
                  <span className="bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-fresh-700">
                    {bundle.category}
                  </span>
                </div>
              </div>

              {/* Bundle Content */}
              <div className="p-5 md:p-6">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h3 className="font-heading text-lg md:text-xl font-bold text-earth-900 flex-1">{bundle.name}</h3>
                  {expandedBundle === bundle.id ? (
                    <button
                      onClick={() => setExpandedBundle(null)}
                      className="p-1 text-earth-400 hover:text-fresh-600 transition-colors"
                      aria-label="Tutup detail"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  ) : (
                    <button
                      onClick={() => setExpandedBundle(bundle.id)}
                      className="p-1 text-earth-400 hover:text-fresh-600 transition-colors"
                      aria-label="Lihat detail isi paket"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  )}
                </div>

                <p className="text-earth-600 text-sm mb-4 line-clamp-2">{bundle.description}</p>

                {/* Items List - Expandable */}
                <div className="mb-4 overflow-hidden transition-all duration-300">
                  <ul className="space-y-2" role="list">
                    {bundle.items.slice(0, expandedBundle === bundle.id ? bundle.items.length : 4).map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-earth-700">
                        <Check className="w-4 h-4 text-fresh-600 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                    {bundle.items.length > 4 && expandedBundle !== bundle.id && (
                      <li className="text-fresh-600 text-sm font-medium flex items-center gap-1">
                        +{bundle.items.length - 4} item lain
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </li>
                    )}
                  </ul>
                </div>

                {/* Price */}
                <div className="flex items-baseline gap-3 mb-4">
                  <span className="font-heading text-2xl font-bold text-fresh-700">{formatPrice(bundle.price)}</span>
                  <span className="text-earth-400 line-through text-lg">{formatPrice(bundle.originalPrice)}</span>
                  <span className="ml-auto text-fresh-600 text-sm font-semibold bg-fresh-50 px-2 py-1 rounded-full">
                    Hemat {formatPrice(getSavings(bundle))}
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-earth-100">
                  {isInCart(bundle.id) ? (
                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-earth-200 rounded-xl overflow-hidden">
                        <button
                          onClick={() => updateCartQuantity(bundle.id, 'bundle', getCartQuantity(bundle.id) - 1)}
                          className="px-3 py-2 text-earth-600 hover:bg-earth-50 transition-colors"
                          aria-label="Kurangi jumlah"
                        >
                          <Minus className="w-5 h-5" />
                        </button>
                        <span className="px-4 py-2 font-semibold text-earth-900 min-w-[3rem] text-center">
                          {getCartQuantity(bundle.id)}
                        </span>
                        <button
                          onClick={() => addToCart(bundle, 1, 'bundle')}
                          className="px-3 py-2 text-earth-600 hover:bg-earth-50 transition-colors"
                          aria-label="Tambah jumlah"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-fresh-700">
                        {formatPrice(bundle.price * getCartQuantity(bundle.id))}
                      </span>
                    </div>
                  ) : (
                    <button
                      onClick={() => addToCart(bundle, 1, 'bundle')}
                      className="w-full py-3 bg-fresh-600 text-white font-semibold rounded-xl hover:bg-fresh-700 transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:ring-offset-2 flex items-center justify-center gap-2"
                    >
                      <Package className="w-5 h-5" />
                      Tambah ke Keranjang
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        {filteredBundles.length === 0 && (
          <div className="text-center py-16 animate-fade-in">
            <Package className="w-16 h-16 mx-auto text-earth-300 mb-4" />
            <h3 className="font-heading text-xl text-earth-700 mb-2">Tidak ada paket di kategori ini</h3>
            <p className="text-earth-500">Silakan pilih kategori lain untuk melihat paket yang tersedia</p>
          </div>
        )}
      </div>
    </section>
  );
}
