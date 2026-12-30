import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ShoppingBag, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const formatPrice = (price) => new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
}).format(price);

export default function CartToast() {
  const navigate = useNavigate();
  const { cartToast, clearCartToast, getCartCount, getCartTotal } = useApp();
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef(null);
  const pausedRef = useRef(false);

  useEffect(() => {
    if (!cartToast) {
      setVisible(false);
      return undefined;
    }

    setVisible(false);
    const frame = window.requestAnimationFrame(() => setVisible(true));
    if (!pausedRef.current) timeoutRef.current = window.setTimeout(clearCartToast, 4800);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timeoutRef.current);
    };
  }, [cartToast?.id, clearCartToast]);

  const pauseDismiss = () => {
    pausedRef.current = true;
    window.clearTimeout(timeoutRef.current);
  };

  const resumeDismiss = () => {
    pausedRef.current = false;
    window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(clearCartToast, 4800);
  };

  const openCart = () => {
    clearCartToast();
    navigate('/cart');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-[100] flex w-[min(24rem,calc(100vw-2rem))] -translate-x-1/2 justify-center sm:bottom-6">
      {cartToast && (
        <section
          role="status"
          aria-live="polite"
          onMouseEnter={pauseDismiss}
          onMouseLeave={resumeDismiss}
          onFocus={pauseDismiss}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) resumeDismiss();
          }}
          className={`pointer-events-auto w-full overflow-hidden rounded-[1.35rem] border border-white/80 bg-white/85 p-4 text-earth-900 shadow-[0_18px_55px_rgba(22,44,30,0.2)] backdrop-blur-md transition-all duration-300 ease-out dark:border-white/15 dark:bg-earth-900/85 dark:text-white ${visible ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-4 scale-[0.98] opacity-0'}`}
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-fresh-100 text-fresh-700 dark:bg-fresh-900/50 dark:text-fresh-200">
              {cartToast.item.image ? <span className="text-2xl" aria-hidden="true">{cartToast.item.image}</span> : <Check className="h-5 w-5" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{cartToast.item.name} ditambahkan</p>
                  <p className="mt-0.5 text-xs text-earth-500 dark:text-earth-300">{cartToast.quantity} × {formatPrice(cartToast.item.price)} · {cartToast.item.type === 'bundle' ? 'Paket siap masak' : 'Sayur segar'}</p>
                </div>
                <button type="button" onClick={clearCartToast} className="-mr-1 -mt-1 rounded-full p-1.5 text-earth-400 transition hover:bg-earth-100 hover:text-earth-700 focus:outline-none focus:ring-2 focus:ring-fresh-500 dark:hover:bg-white/10 dark:hover:text-white" aria-label="Tutup notifikasi">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="my-3 h-px bg-earth-200/80 dark:bg-white/15" />
          <div className="flex items-end justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs text-earth-500 dark:text-earth-300">{getCartCount()} item di keranjang</p>
              <p className="text-sm font-bold">Total belanja {formatPrice(getCartTotal())}</p>
            </div>
            <button type="button" onClick={openCart} className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-fresh-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-fresh-700 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:ring-offset-2">
              <ShoppingBag className="h-4 w-4" /> Lihat Keranjang
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
