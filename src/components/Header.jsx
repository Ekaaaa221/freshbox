import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ShoppingCart, Menu, X, Leaf, Truck, RotateCcw, Package, ClipboardList, BarChart2 } from 'lucide-react';

const navItems = [
  { id: 'catalog', label: 'Katalog', icon: Leaf },
  { id: 'bundles', label: 'Paket siap masak', icon: Package },
  { id: 'subscription', label: 'Berlangganan', icon: RotateCcw },
  { id: 'cart', label: 'Keranjang', icon: ShoppingCart },
  { id: 'orders', label: 'Pesanan', icon: ClipboardList },
  { id: 'operations', label: 'Operasional', icon: BarChart2 },
];

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { getCartCount, cart } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const routeByTab = { catalog: '/', bundles: '/bundles', subscription: '/subscription', cart: '/cart', orders: '/orders', operations: '/operations' };
  const activeTab = Object.keys(routeByTab).find((tab) => routeByTab[tab] === location.pathname) || 'catalog';
  const cartCount = getCartCount();

  const handleTabChange = (tabId) => {
    navigate(routeByTab[tabId] || '/');
    setMobileMenuOpen(false);
    // Scroll to top when changing tabs
    window.scrollTo(0, 0);
  };

  return (
    <>
      {/* Top Bar */}
      <div className="bg-fresh-600 text-white py-2 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex min-h-9 items-center justify-between gap-4 text-xs font-medium tracking-[0.01em] md:text-[13px]">
          <div className="flex items-center gap-4 md:gap-6">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5" />
              Gratis ongkir min. belanja Rp150.000
            </span>
            <span className="hidden items-center gap-1.5 md:inline-flex">
              <Leaf className="h-3.5 w-3.5" />
              Panen pagi, diantar siang
            </span>
          </div>
          <div className="hidden items-center gap-3 text-[11px] text-white/85 lg:flex">
            <span>📱 WhatsApp: 0812-3456-7890</span>
            <span>📧 hello@freshbox.id</span>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-earth-200 shadow-sm">
        <nav className="max-w-7xl mx-auto px-4 md:px-8" aria-label="Main navigation">
          <div className="flex h-[4.25rem] items-center justify-between md:h-[4.5rem]">
            {/* Logo */}
            <button
              onClick={() => handleTabChange('catalog')}
              className="flex items-center gap-2 text-fresh-700 hover:text-fresh-600 transition-colors focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:ring-offset-2 rounded-lg"
              aria-label="FreshBox - Beranda"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-fresh-600 shadow-sm shadow-fresh-900/15">
                <Leaf className="h-[18px] w-[18px] text-white" />
              </div>
              <span className="font-heading text-[1.35rem] font-semibold tracking-[-0.045em] text-balance md:text-2xl">FreshBox</span>
            </button>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-0.5">
              {navItems.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => handleTabChange(id)}
                  className={`relative inline-flex min-h-10 items-center whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-medium tracking-[-0.01em] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:ring-offset-2 lg:px-3.5 ${
                    activeTab === id
                      ? 'bg-fresh-50 text-fresh-700'
                      : 'text-earth-600 hover:text-fresh-700 hover:bg-fresh-50'
                  }`}
                  aria-current={activeTab === id ? 'page' : undefined}
                >
                  <Icon className="mr-1.5 h-4 w-4 shrink-0" />
                  {label}
                  {id === 'cart' && cartCount > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-fresh-600 px-1 text-[10px] font-semibold tabular-nums text-white ring-2 ring-white">
                      {cartCount > 99 ? '99+' : cartCount}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-earth-600 hover:bg-earth-100 transition-colors focus:outline-none focus:ring-2 focus:ring-fresh-500"
              aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Navigation Dropdown */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-earth-200 animate-slide-in">
              <div className="flex flex-col gap-1">
                {navItems.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => handleTabChange(id)}
                    className={`flex min-h-12 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium tracking-[-0.01em] transition-colors ${
                      activeTab === id
                        ? 'bg-fresh-50 text-fresh-700'
                        : 'text-earth-600 hover:bg-earth-50 hover:text-fresh-700'
                    }`}
                    aria-current={activeTab === id ? 'page' : undefined}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{label}</span>
                    {id === 'cart' && cartCount > 0 && (
                      <span className="ml-auto bg-fresh-600 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                        {cartCount > 99 ? '99+' : cartCount}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Active Tab Indicator */}
      <div className="bg-fresh-50 border-b border-earth-100 px-4 py-2 md:hidden">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-medium text-fresh-700 flex items-center gap-1">
            <span className="w-2 h-2 bg-fresh-500 rounded-full" />
            Tab aktif: <span className="capitalize">{navItems.find(n => n.id === activeTab)?.label}</span>
          </p>
        </div>
      </div>
    </>
  );
}
