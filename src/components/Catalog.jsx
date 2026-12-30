import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Search, Filter, ChevronDown, Leaf, Sparkles, CheckCircle, Truck, Tag } from 'lucide-react';

const categories = ['All', 'Leafy Greens', 'Fruity Vegetables', 'Herbs & Spices', 'Root & Tuber Crops'];
const sortOptions = [
  { value: 'name', label: 'Nama (A-Z)' },
  { value: 'price-asc', label: 'Harga Terendah' },
  { value: 'price-desc', label: 'Harga Tertinggi' },
  { value: 'freshness', label: 'Kesegaran' },
];

export default function Catalog({ activeTab, onTabChange }) {
  const navigate = useNavigate();
  const { produce, addToCart } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('name');
  const handleAddToCart = (item) => {
    addToCart(item, 1, 'produce');
  };

  const filteredProduce = useMemo(() => {
    let result = produce.filter(item => {
      const query = searchQuery.trim().toLowerCase();
      const categoryLabel = ({ 'Leafy Greens': 'sayuran daun', 'Fruity Vegetables': 'sayuran buah', 'Herbs & Spices': 'herbal bumbu', 'Root & Tuber Crops': 'umbi umbian' })[item.category] || item.category;
      const matchesSearch = item.name.toLowerCase().includes(query) ||
                           item.farmer.toLowerCase().includes(query) || categoryLabel.toLowerCase().includes(query);
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });

    // Sort
    switch (sortBy) {
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'freshness':
        result.sort((a, b) => b.freshness.localeCompare(a.freshness));
        break;
    }

    return result;
  }, [produce, searchQuery, selectedCategory, sortBy]);

  const getCategoryColor = (category) => {
    const colors = {
      'Leafy Greens': 'bg-green-100 text-green-700',
      'Fruity Vegetables': 'bg-orange-100 text-orange-700',
      'Herbs & Spices': 'bg-amber-100 text-amber-700',
      'Root & Tuber Crops': 'bg-brown-100 text-brown-700',
    };
    return colors[category] || 'bg-earth-100 text-earth-700';
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);
  };

  return (
    <section id="catalog" className="min-h-screen bg-earth-50" role="region" aria-label="Katalog Sayur Segar">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-[#168747] via-[#08763b] to-[#075c32] text-white overflow-hidden">
        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 py-14 md:px-8 md:py-20 xl:grid-cols-[minmax(0,1.1fr)_minmax(22rem,0.9fr)] xl:gap-16">
          <div className="max-w-[38rem]">
            <p className="mb-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-fresh-200 animate-fade-in">
              Panen pagi <span className="mx-2 text-white/50">•</span> Langsung dari petani lokal
            </p>
            <div className="flex flex-wrap items-center gap-2.5 mb-6 animate-fade-in">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm">
                <Leaf className="w-3.5 h-3.5" /> Sayur segar harian
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm">
                <Truck className="w-3.5 h-3.5" /> Diantar di hari yang sama
              </span>
            </div>
            <h1 className="mb-7 max-w-[22ch] font-heading text-4xl font-semibold leading-[1.15] tracking-[-0.02em] text-balance animate-slide-in md:text-5xl xl:text-[3.25rem]">
              Sayur segar, langsung <span className="xl:block">dari <span className="text-fresh-200">petani lokal.</span></span>
            </h1>
            <p className="mb-8 max-w-[58ch] text-base leading-[1.65] text-fresh-100 md:text-[17px] animate-slide-in" style={{ animationDelay: '100ms' }}>
              Sayur panen pagi dari petani lokal, dikemas dengan baik dan diantar ke depan pintu Anda. Belanja segar, adil, sekaligus mendukung petani Indonesia.
            </p>
            <div className="flex flex-wrap items-center gap-3 animate-slide-in" style={{ animationDelay: '200ms' }}>
              <button
                onClick={() => document.getElementById('catalog-products')?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-fresh-800 shadow-lg shadow-black/10 transition-all hover:-translate-y-0.5 hover:bg-fresh-50 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-fresh-700"
              >
                <Sparkles className="w-4 h-4" /> Jelajahi katalog
              </button>
              <button
                onClick={() => navigate('/bundles')}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-fresh-700"
              >
                <Tag className="w-4 h-4" /> Lihat paket hemat
              </button>
            </div>
          </div>

          {/* Stats Grid - fixed layout with proper spacing and no overlap */}
          <div className="relative z-10 w-full">
                  <div className="grid grid-cols-2 gap-4 animate-fade-in md:gap-5">
                    {[
                      { label: 'Petani Mitra', value: '50+', icon: Leaf },
                      { label: 'Varietas Sayur', value: '100+', icon: Sparkles },
                      { label: 'Pengiriman/Hari', value: '200+', icon: Truck },
                      { label: 'Pelanggan Puas', value: '98%', icon: CheckCircle },
                    ].map((stat, i) => (
                      <div key={stat.label} className="flex min-h-40 flex-col rounded-2xl border border-white/15 bg-white/[0.09] p-4 text-left backdrop-blur-sm transition-colors hover:bg-white/[0.13] sm:min-h-44 sm:p-5 md:p-6 animate-fade-in" style={{ animationDelay: `${300 + i * 100}ms` }}>
                        <stat.icon className="mb-auto h-5 w-5 text-fresh-200" />
                        <p className="mt-5 font-heading tabular-nums text-[2rem] font-semibold leading-none tracking-[-0.035em] text-white md:text-4xl">{stat.value}</p>
                        <p className="mt-2 min-h-8 text-xs font-medium leading-5 tracking-[0.01em] text-fresh-100/90 md:text-sm">{stat.label}</p>
                      </div>
                    ))}
                  </div>
          </div>
        </div>
      </div>

      {/* Catalog Content */}
      <div id="catalog-products" className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16 relative z-10">
        {/* Search & Filters */}
        <div className="mb-8 animate-fade-in">
          <div className="flex flex-col md:flex-row gap-4 md:items-end">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-earth-400" aria-hidden="true" />
              <input
                type="search"
                placeholder="Cari sayur, petani, atau kategori..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-white border border-earth-200 rounded-xl text-earth-900 placeholder-earth-400 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all"
                aria-label="Cari sayur"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="appearance-none pl-4 pr-10 py-3.5 bg-white border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all cursor-pointer min-w-[180px]"
                aria-label="Filter kategori"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-earth-400 pointer-events-none" aria-hidden="true" />
            </div>

            {/* Sort */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none pl-4 pr-10 py-3.5 bg-white border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all cursor-pointer min-w-[160px]"
                aria-label="Urutkan"
              >
                {sortOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-earth-400 pointer-events-none" aria-hidden="true" />
            </div>

          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-earth-600 text-sm">
            Menampilkan <span className="font-semibold text-fresh-700">{filteredProduce.length}</span> dari {produce.length} produk
          </p>
          <div className="flex items-center gap-2 text-sm text-earth-500" aria-label="Filter katalog aktif">
            <Filter className="w-4 h-4" />
            <span>{selectedCategory === 'All' ? 'Semua kategori' : `Kategori: ${selectedCategory}`}</span>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProduce.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" role="list" aria-label="Daftar sayur segar">
            {filteredProduce.map((item, index) => (
              <article
                key={item.id}
                className="group relative isolate bg-white rounded-2xl shadow-sm border border-earth-100 overflow-hidden hover:shadow-xl hover:border-fresh-200 transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
                role="listitem"
              >
                {/* Product Image */}
                <div className="relative aspect-[4/3] bg-gradient-to-br from-[#eff8ef] to-[#e6f0e5] flex items-center justify-center overflow-hidden">
                  <span className="pointer-events-none text-6xl md:text-7xl group-hover:scale-110 transition-transform duration-300" aria-hidden="true">{item.image}</span>

                  {/* Freshness Badge */}
                  <div className="absolute top-3 left-3">
                    <span className="px-2 py-1 bg-white/95 backdrop-blur-sm rounded-full text-xs font-semibold text-fresh-700 flex items-center gap-1">
                      <Leaf className="w-3 h-3" />
                      {item.freshness === 'Fresh' ? 'Segar' : item.freshness}
                    </span>
                  </div>

                  {/* Category Badge */}
                  <div className="absolute top-3 right-3">
                    <span className={`px-2 py-1 bg-white/95 backdrop-blur-sm rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}>
                      {item.category}
                    </span>
                  </div>

                </div>

                {/* Product Info */}
                <div className="relative z-20 p-4 md:p-5">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-heading font-semibold text-earth-900 text-base md:text-lg line-clamp-1 flex-1">{item.name}</h3>
                  </div>

                  <p className="text-earth-500 text-xs mb-3 flex items-center gap-1">
                    <span className="w-3 h-3" /> {item.farmer}
                  </p>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-heading text-xl font-bold text-fresh-700">{formatPrice(item.price)}</span>
                      <span className="text-earth-500 text-sm ml-1">/{item.unit}</span>
                    </div>

                    {/* Quick Add Button */}
                    <button
                      onClick={() => handleAddToCart(item)}
                      disabled={item.stock <= 0}
                      className="relative z-30 inline-flex min-w-11 min-h-11 items-center justify-center p-2 bg-fresh-50 text-fresh-700 rounded-xl hover:bg-fresh-100 active:scale-95 transition focus:outline-none focus:ring-2 focus:ring-fresh-500 disabled:opacity-40 disabled:cursor-not-allowed"
                      aria-label={`Tambah 1 ${item.unit} ${item.name}`}
                    >
                      <svg className="pointer-events-none w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                    </button>
                  </div>

                  {/* Stock Indicator */}
                  <div className="mt-3 pt-3 border-t border-earth-100 flex items-center justify-between">
                    <span className="text-xs text-earth-500 flex items-center gap-1">
                      {item.stock > 10 ? (
                        <>
                          <span className="w-2 h-2 bg-fresh-500 rounded-full" />
                          Stok tersedia: {item.stock} {item.unit}
                        </>
                      ) : item.stock > 0 ? (
                        <>
                          <span className="w-2 h-2 bg-amber-500 rounded-full" />
                          Sisa {item.stock} {item.unit}
                        </>
                      ) : (
                        <>
                          <span className="w-2 h-2 bg-red-500 rounded-full" />
                          Habis
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 animate-fade-in">
            <Search className="w-16 h-16 mx-auto text-earth-300 mb-4" />
            <h3 className="font-heading text-xl text-earth-700 mb-2">Tidak ada sayur ditemukan</h3>
            <p className="text-earth-500 mb-6">Coba ubah kata kunci pencarian atau filter kategori</p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
              className="px-4 py-2 bg-fresh-600 text-white rounded-xl font-medium hover:bg-fresh-700 transition-colors"
            >
              Reset Filter
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
