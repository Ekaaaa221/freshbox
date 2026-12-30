import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ShoppingCart, Trash2, Minus, Plus, Truck, CreditCard, Smartphone, Calendar, Clock, CheckCircle, ArrowLeft, ArrowRight, Tag, Sparkles, Leaf, RefreshCw, MapPin } from 'lucide-react';

const HUB_ADDRESS = 'Jl. Pradah Kalikendal, Dukuh Pakis, Surabaya';
const HUB_COORDINATES = { lat: -7.2918, lon: 112.7125 };
const NOMINATIM_ENDPOINT = import.meta.env.VITE_NOMINATIM_ENDPOINT || 'https://nominatim.openstreetmap.org/search';

const deliveryZones = [
  { id: 'near', label: 'Dekat (hingga 5 km)', fee: 10000, desc: 'Sekitar Dukuh Pakis dan kecamatan terdekat' },
  { id: 'default', label: 'Menengah (lebih dari 5 hingga 12 km)', fee: 15000, desc: 'Area tengah Surabaya' },
  { id: 'far', label: 'Jauh (lebih dari 12 km)', fee: 25000, desc: 'Area luar Surabaya tengah' },
];

const surabayaAreas = [
  { name: 'Jalan HR Muhammad', aliases: ['hr muhammad', 'h r muhammad'], lat: -7.2870, lon: 112.6890 },
  { name: 'Jalan Mayjen Sungkono', aliases: ['mayjen sungkono', 'jl mayjen sungkono'], lat: -7.2915, lon: 112.7130 },
  { name: 'Jalan Raya Darmo', aliases: ['raya darmo', 'jalan darmo'], lat: -7.2890, lon: 112.7370 },
  { name: 'Jalan Tunjungan', aliases: ['tunjungan'], lat: -7.2580, lon: 112.7390 },
  { name: 'Jalan Kertajaya', aliases: ['kertajaya'], lat: -7.2770, lon: 112.7650 },
  { name: 'Jalan Jemursari', aliases: ['jemursari'], lat: -7.3230, lon: 112.7370 },
  { name: 'Jalan Kenjeran', aliases: ['jalan kenjeran', 'jl kenjeran'], lat: -7.2460, lon: 112.7680 },
  { name: 'Pradah Kalikendal', aliases: ['pradah kalikendal', 'pradah kali kendal', 'pradah', 'jl pradah', 'jalan pradah', '60226'], lat: -7.2835, lon: 112.6882 },
  { name: 'Dukuh Pakis', aliases: ['dukuh pakis', 'dukuhpakis', '60224', '60225'], lat: -7.2968, lon: 112.7003 },
  { name: 'Dukuh Kupang', aliases: ['dukuh kupang'], lat: -7.2830, lon: 112.7130 },
  { name: 'Putat Gede', aliases: ['putat gede'], lat: -7.2805, lon: 112.6860 },
  { name: 'Gunung Sari', aliases: ['gunung sari', 'gunungsari'], lat: -7.3090, lon: 112.7070 },
  { name: 'Wiyung', aliases: ['wiyung'], lat: -7.3088, lon: 112.6971 },
  { name: 'Sawahan', aliases: ['sawahan', 'petemon'], lat: -7.2858, lon: 112.7244 },
  { name: 'Wonokromo', aliases: ['wonokromo', 'darmo', 'ngagel', 'jagir'], lat: -7.2914, lon: 112.7378 },
  { name: 'Tegalsari', aliases: ['tegalsari', 'keputran'], lat: -7.2677, lon: 112.7384 },
  { name: 'Gubeng', aliases: ['gubeng', 'airlangga', 'baratajaya'], lat: -7.2694, lon: 112.7578 },
  { name: 'Genteng', aliases: ['genteng', 'ketabang', 'embong kaliasin'], lat: -7.2573, lon: 112.7427 },
  { name: 'Sukomanunggal', aliases: ['sukomanunggal', 'tanjungsari'], lat: -7.2675, lon: 112.6886 },
  { name: 'Tandes', aliases: ['tandes', 'manukan', 'balongsari'], lat: -7.2572, lon: 112.6705 },
  { name: 'Sambikerep', aliases: ['sambikerep', 'lontar', 'made'], lat: -7.2890, lon: 112.6600 },
  { name: 'Lakarsantri', aliases: ['lakarsantri', 'lidah kulon', 'lidah wetan'], lat: -7.3205, lon: 112.6427 },
  { name: 'Jambangan', aliases: ['jambangan', 'pagesangan', 'kebonsari'], lat: -7.3160, lon: 112.7250 },
  { name: 'Gayungan', aliases: ['gayungan', 'menanggal'], lat: -7.3270, lon: 112.7340 },
  { name: 'Wonocolo', aliases: ['wonocolo', 'jemur wonosari', 'siwalankerto'], lat: -7.3260, lon: 112.7480 },
  { name: 'Rungkut', aliases: ['rungkut', 'medokan ayu', 'kalirungkut'], lat: -7.3230, lon: 112.7820 },
  { name: 'Sukolilo', aliases: ['sukolilo', 'keputih', 'nginden'], lat: -7.2780, lon: 112.7850 },
  { name: 'Mulyorejo', aliases: ['mulyorejo', 'many ar', 'manyar'], lat: -7.2580, lon: 112.7790 },
  { name: 'Tambaksari', aliases: ['tambaksari', 'pacar keling'], lat: -7.2450, lon: 112.7570 },
  { name: 'Kenjeran', aliases: ['kenjeran', 'tanah kali kedinding', 'bulak'], lat: -7.2180, lon: 112.7680 },
  { name: 'Semampir', aliases: ['semampir', 'ampel', 'pegirian'], lat: -7.2180, lon: 112.7410 },
  { name: 'Pabean Cantian', aliases: ['pabean cantian', 'perak utara'], lat: -7.2240, lon: 112.7360 },
  { name: 'Bubutan', aliases: ['bubutan', 'alun alun contong'], lat: -7.2450, lon: 112.7310 },
  { name: 'Krembangan', aliases: ['krembangan', 'perak barat'], lat: -7.2360, lon: 112.7230 },
  { name: 'Asemrowo', aliases: ['asemrowo', 'asem rowo'], lat: -7.2370, lon: 112.6990 },
  { name: 'Benowo', aliases: ['benowo', 'romokalisari'], lat: -7.2320, lon: 112.6480 },
  { name: 'Pakal', aliases: ['pakal', 'sumberrejo'], lat: -7.2270, lon: 112.6500 },
  { name: 'Surabaya', aliases: ['surabaya'], lat: -7.2575, lon: 112.7521 },
];

function estimateFromCoordinates(lat, lon, name) {
  const toRadians = (value) => (value * Math.PI) / 180;
  const latDistance = toRadians(lat - HUB_COORDINATES.lat);
  const lonDistance = toRadians(lon - HUB_COORDINATES.lon);
  const a = Math.sin(latDistance / 2) ** 2
    + Math.cos(toRadians(HUB_COORDINATES.lat)) * Math.cos(toRadians(lat)) * Math.sin(lonDistance / 2) ** 2;
  const distanceKm = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const zone = distanceKm <= 5 ? 'near' : distanceKm <= 12 ? 'default' : 'far';

  return { name, distanceKm, zone };
}

function estimateDeliveryLocation(address) {
  const normalizedAddress = address.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  if (!normalizedAddress) return null;

  const match = surabayaAreas
    .filter((area) => area.name !== 'Surabaya')
    .find((area) => area.aliases.some((alias) => normalizedAddress.includes(alias)))
    || (normalizedAddress.includes('surabaya')
      ? surabayaAreas.find((area) => area.name === 'Surabaya')
      : null);
  if (!match) return null;

  return estimateFromCoordinates(match.lat, match.lon, match.name);
}

function geocodeCacheKey(address) {
  let hash = 2166136261;
  for (const character of address.toLowerCase().trim()) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return `freshbox-geocode:${(hash >>> 0).toString(16)}`;
}

function ShippingEstimate({ address, estimate, selectedZone, shipping, resolved, addressReady, lookupStatus, lookupError, onDetectAgain }) {
  const zone = deliveryZones.find((item) => item.id === selectedZone) || deliveryZones[1];

  return (
    <div className="rounded-2xl border border-earth-200 bg-earth-50 p-4">
      <p className="text-sm font-semibold text-earth-900">Dikirim dari Hub FreshBox</p>
      <p className="mt-1 text-sm text-earth-600">{HUB_ADDRESS}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          {resolved ? (
            <>
              <p className="font-semibold text-fresh-700">{estimate.name} · sekitar {estimate.distanceKm.toFixed(1)} km</p>
              <p className="mt-1 text-xs text-earth-500">Estimasi jarak garis lurus dari hub</p>
            </>
          ) : (
            <>
              <p className="font-medium text-earth-700">{addressReady ? 'Alamat diterima, titik belum dikenali' : 'Menunggu alamat untuk menghitung jarak & ongkir'}</p>
              <p className="mt-1 text-xs text-earth-500">{addressReady ? 'Jarak belum tersedia; tarif dasar Surabaya dipakai otomatis.' : 'Masukkan alamat lengkap (minimal 8 karakter) untuk menghitung ongkir.'}</p>
            </>
          )}
        </div>
        <div className="text-right">
          {resolved ? (
            <>
              <p className="text-xs text-earth-500">Tier {zone.label}</p>
              <p className="font-heading text-lg font-bold text-fresh-700">{shipping === 0 ? 'GRATIS' : new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(shipping)}</p>
            </>
          ) : addressReady ? (
            <>
              <p className="text-xs text-earth-500">Tarif dasar otomatis</p>
              <p className="font-heading text-lg font-bold text-fresh-700">{shipping === 0 ? 'GRATIS' : new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(shipping)}</p>
            </>
          ) : <p className="font-medium text-earth-500">Ongkir menunggu alamat</p>}
          {resolved && shipping === 0 && <p className="text-xs text-earth-500">Gratis ongkir untuk belanja minimal Rp150.000</p>}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" onClick={onDetectAgain} disabled={!address.trim() || lookupStatus === 'loading'} className="inline-flex items-center gap-1.5 text-sm font-medium text-fresh-700 hover:text-fresh-800 disabled:cursor-not-allowed disabled:opacity-50">
          <RefreshCw className={`h-4 w-4 ${lookupStatus === 'loading' ? 'animate-spin' : ''}`} /> {lookupStatus === 'loading' ? 'Mencari alamat…' : 'Deteksi Ulang'}
        </button>
      </div>
      {lookupError && <p className="mt-2 text-xs text-amber-700">{lookupError} Tarif tetap dihitung dari estimator lokal.</p>}
      <p className="mt-2 text-xs text-earth-500">Pencocokan lokal berjalan otomatis. Deteksi online mengirim alamat ke OpenStreetMap Nominatim. <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a></p>
    </div>
  );
}

function FulfillmentToggle({ value, onChange }) {
  const options = [
    { id: 'delivery', label: 'Diantar ke Alamat', icon: Truck, detail: 'Ongkir dihitung otomatis' },
    { id: 'pickup', label: 'Ambil di Tempat', icon: MapPin, detail: 'Gratis di Hub FreshBox' },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Pilih metode pemenuhan pesanan">
      {options.map(({ id, label, icon: Icon, detail }) => (
        <button key={id} type="button" role="radio" aria-checked={value === id} onClick={() => onChange(id)} className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${value === id ? 'border-fresh-500 bg-fresh-50 ring-2 ring-fresh-100' : 'border-earth-200 bg-white hover:border-fresh-300'}`}>
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${value === id ? 'bg-fresh-600 text-white' : 'bg-earth-100 text-earth-600'}`}><Icon className="h-5 w-5" /></span>
          <span><span className="block text-sm font-semibold text-earth-900">{label}</span><span className="mt-0.5 block text-xs text-earth-500">{detail}</span></span>
          {value === id && <CheckCircle className="ml-auto h-5 w-5 shrink-0 text-fresh-600" />}
        </button>
      ))}
    </div>
  );
}

function PickupDetails() {
  return (
    <div className="rounded-2xl border border-fresh-200 bg-fresh-50 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-fresh-800"><MapPin className="h-4 w-4" /> Hub FreshBox — Ambil Gratis</p>
      <p className="mt-1 text-sm text-earth-700">{HUB_ADDRESS}</p>
      <p className="mt-2 text-xs text-earth-600">Jam pengambilan: Senin–Sabtu, 06.00–20.00 WIB. Tidak perlu mengisi alamat pengiriman.</p>
    </div>
  );
}

const deliverySlots = [
  { id: 'morning', label: 'Pagi (07:00 - 10:00)', icon: '🌅' },
  { id: 'afternoon', label: 'Siang (11:00 - 14:00)', icon: '☀️' },
  { id: 'evening', label: 'Sore (15:00 - 18:00)', icon: '🌆' },
];

const paymentMethods = [
  { id: 'cod', label: 'Bayar di Tempat (COD)', icon: Truck, desc: 'Bayar tunai/QRIS saat sayur tiba' },
  { id: 'transfer', label: 'Transfer Bank', icon: CreditCard, desc: 'BCA / Mandiri / BNI / BRI' },
  { id: 'ewallet', label: 'E-Wallet', icon: Smartphone, desc: 'GoPay / OVO / DANA / ShopeePay' },
];

export default function Cart() {
  const navigate = useNavigate();
  const lastNominatimRequest = useRef(0);
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    getCartTotal,
    getCartCount,
    calculateShipping,
    createOrder
  } = useApp();

  const [step, setStep] = useState('cart');
  const [fulfillment, setFulfillment] = useState(() => localStorage.getItem('freshbox-fulfillment') || 'delivery');
  const [onlineEstimate, setOnlineEstimate] = useState(null);
  const [lookupRequest, setLookupRequest] = useState(null);
  const [lookupStatus, setLookupStatus] = useState('idle');
  const [lookupError, setLookupError] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [deliverySlot, setDeliverySlot] = useState('morning');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    buyerType: 'household',
    address: localStorage.getItem('freshbox-delivery-address') || '',
    notes: '',
  });
  const [order, setOrder] = useState(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => localStorage.setItem('freshbox-fulfillment', fulfillment), [fulfillment]);
  useEffect(() => localStorage.setItem('freshbox-delivery-address', formData.address), [formData.address]);

  useEffect(() => {
    if (!lookupRequest?.address) return undefined;

    let cancelled = false;
    const controller = new AbortController();
    const cacheKey = geocodeCacheKey(lookupRequest.address);
    const timer = window.setTimeout(async () => {
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const result = JSON.parse(cached);
          if (!cancelled) {
            setOnlineEstimate({ address: lookupRequest.address, result });
            setLookupStatus('success');
            setLookupError('');
          }
          return;
        }

        const waitForRateLimit = Math.max(0, 1100 - (Date.now() - lastNominatimRequest.current));
        if (waitForRateLimit) await new Promise((resolve) => window.setTimeout(resolve, waitForRateLimit));
        if (cancelled) return;

        const params = new URLSearchParams({
          format: 'jsonv2',
          limit: '1',
          countrycodes: 'id',
          bounded: '1',
          viewbox: '112.55,-7.15,112.85,-7.40',
          'accept-language': 'id',
          q: `${lookupRequest.address}, Surabaya, Indonesia`,
        });
        lastNominatimRequest.current = Date.now();
        const response = await fetch(`${NOMINATIM_ENDPOINT}?${params}`, { signal: controller.signal });
        if (!response.ok) throw new Error('Layanan peta sedang tidak tersedia.');
        const results = await response.json();
        if (!results.length) throw new Error('Alamat belum ditemukan oleh layanan peta.');

        const point = results[0];
        const result = estimateFromCoordinates(Number(point.lat), Number(point.lon), point.address?.suburb || point.address?.neighbourhood || point.address?.city_district || point.address?.city || 'Surabaya');
        localStorage.setItem(cacheKey, JSON.stringify(result));
        if (!cancelled) {
          setOnlineEstimate({ address: lookupRequest.address, result });
          setLookupStatus('success');
          setLookupError('');
        }
      } catch (error) {
        if (error.name === 'AbortError' || cancelled) return;
        setLookupStatus('error');
        setLookupError(error.message || 'Pencarian online gagal.');
      }
    }, 800);

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [lookupRequest]);

  const localEstimate = estimateDeliveryLocation(formData.address);
  const hasOnlineMatch = onlineEstimate?.address === formData.address.trim();
  const deliveryEstimate = hasOnlineMatch ? onlineEstimate.result : localEstimate;
  const addressReady = fulfillment === 'pickup' || formData.address.trim().length >= 8;
  const hasResolvedAddress = fulfillment === 'pickup' || (addressReady
    && Boolean(deliveryEstimate)
    && (hasOnlineMatch || deliveryEstimate.name !== 'Surabaya'));
  const selectedZone = fulfillment === 'pickup' ? 'pickup' : hasResolvedAddress ? deliveryEstimate.zone : 'default';
  const subtotal = getCartTotal();
  const shipping = fulfillment === 'pickup' ? 0 : addressReady ? calculateShipping(subtotal, selectedZone) : null;
  const total = subtotal + (shipping ?? 0);
  const FREE_SHIPPING_THRESHOLD = 150000;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);
  };

  const shippingLabel = shipping === null ? 'Menunggu alamat' : shipping === 0 ? 'GRATIS' : formatPrice(shipping);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };

  const getSlotLabel = (slotId) => {
    const slot = deliverySlots.find(s => s.id === slotId);
    return slot ? slot.label : slotId;
  };

  const getZoneLabel = (zoneId) => {
    if (fulfillment === 'pickup' || zoneId === 'pickup') return 'Ambil di Hub FreshBox';
    if (!addressReady) return 'Menunggu alamat';
    if (!hasResolvedAddress) return 'Tarif dasar Surabaya';
    const zone = deliveryZones.find(z => z.id === zoneId);
    const area = deliveryEstimate?.name;
    if (deliveryEstimate && area) return `${area} · ${deliveryEstimate.distanceKm.toFixed(1)} km`;
    return zone ? zone.label : zoneId;
  };

  const handleAddressChange = (address) => {
    setFormData((current) => ({ ...current, address }));
    setOnlineEstimate(null);
    setLookupRequest(null);
    setLookupStatus('idle');
    setLookupError('');
  };

  const handleDetectAgain = () => {
    const address = formData.address.trim();
    if (!address) return;
    setLookupError('');
    setLookupStatus('loading');
    setLookupRequest({ address, id: Date.now() + Math.random() });
  };

  const validateForm = () => {
    return formData.name.trim() &&
           formData.phone.trim() &&
           (fulfillment === 'pickup' || (formData.address.trim() && addressReady)) &&
           formData.phone.length >= 10;
  };

  const handleSubmitOrder = () => {
    if (!validateForm()) return;

    const orderData = {
      items: cart.map(item => ({ ...item })),
      customer: {
        name: formData.name,
        phone: formData.phone,
        buyerType: formData.buyerType,
      },
      delivery: {
        method: fulfillment,
        address: fulfillment === 'pickup' ? '' : formData.address,
        hubAddress: HUB_ADDRESS,
        date: deliveryDate,
        slot: deliverySlot,
        zone: selectedZone,
        estimatedDistanceKm: fulfillment === 'delivery' ? deliveryEstimate?.distanceKm ?? null : null,
        detectedArea: fulfillment === 'delivery' ? deliveryEstimate?.name ?? null : null,
        notes: formData.notes,
      },
      payment: {
        method: paymentMethod,
      },
    };

    const newOrder = createOrder(orderData);
    setOrder(newOrder);
    clearCart();
    setStep('confirmation');
    window.scrollTo(0, 0);
  };

  const canCheckout = cart.length > 0;

  const buyerTypes = [
    { id: 'household', label: 'Rumah Tangga', icon: '🏠' },
    { id: 'student', label: 'Mahasiswa / Kos', icon: '🎓' },
    { id: 'worker', label: 'Pekerja Sibuk', icon: '💼' },
    { id: 'warung', label: 'Warung Makan', icon: '🍽️' },
    { id: 'catering', label: 'Catering', icon: '🍲' },
    { id: 'restaurant', label: 'Restoran', icon: '🏪' },
  ];

  // Early return for confirmation
  if (step === 'confirmation' && order) {
    return (
      <section id="cart" className="min-h-screen bg-earth-50" role="region" aria-label="Konfirmasi Pesanan">
        <div className="max-w-3xl mx-auto px-4 md:px-8 py-12">
          <div className="text-center mb-8 animate-scale-in">
            <div className="w-24 h-24 bg-fresh-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-fade-in">
              <CheckCircle className="w-12 h-12 text-fresh-600" />
            </div>
            <h1 className="font-heading text-3xl md:text-4xl font-bold text-earth-900 mb-3">Pesanan Berhasil!</h1>
            <p className="text-earth-600 text-lg">Terima kasih telah berbelanja di FreshBox</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-earth-100 overflow-hidden animate-slide-in">
            <div className="bg-fresh-600 text-white p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <Leaf className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="font-heading text-xl font-bold">Digital Invoice</h2>
                    <p className="text-fresh-100 text-sm">FreshBox - Sayur Segar Langsung Dari Petani</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-fresh-100 text-xs">ID Pesanan</p>
                  <p className="font-mono font-bold text-lg">{order.id}</p>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-xl backdrop-blur-sm">
                <div className="w-3 h-3 bg-fresh-300 rounded-full animate-pulse" />
                <span className="font-semibold">Menunggu Konfirmasi</span>
                <span className="text-fresh-100 text-sm">Tim kami akan menghubungi via WhatsApp</span>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-heading font-semibold text-earth-900 mb-3 flex items-center gap-2">
                    <Smartphone className="w-5 h-5 text-fresh-600" />
                    Informasi Pelanggan
                  </h3>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-earth-500">Nama</dt>
                      <dd className="font-medium text-earth-900">{order.customer.name}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-earth-500">WhatsApp</dt>
                      <dd className="font-medium text-earth-900">{order.customer.phone}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-earth-500">Tipe Pembeli</dt>
                      <dd className="font-medium text-earth-900">
                        {buyerTypes.find(bt => bt.id === order.customer.buyerType)?.label || order.customer.buyerType}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <h3 className="font-heading font-semibold text-earth-900 mb-3 flex items-center gap-2">
                    {order.delivery.method === 'pickup' ? <MapPin className="w-5 h-5 text-fresh-600" /> : <Truck className="w-5 h-5 text-fresh-600" />}
                    {order.delivery.method === 'pickup' ? 'Detail Pengambilan' : 'Detail Pengiriman'}
                  </h3>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-earth-500">{order.delivery.method === 'pickup' ? 'Lokasi Ambil' : 'Alamat Pengiriman'}</dt>
                      <dd className="font-medium text-earth-900 text-right max-w-[240px]">{order.delivery.method === 'pickup' ? order.delivery.hubAddress || HUB_ADDRESS : order.delivery.address}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-earth-500">{order.delivery.method === 'pickup' ? 'Tanggal Ambil' : 'Tanggal Kirim'}</dt>
                      <dd className="font-medium text-earth-900">{formatDate(order.delivery.date)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-earth-500">{order.delivery.method === 'pickup' ? 'Waktu Ambil' : 'Waktu Kirim'}</dt>
                      <dd className="font-medium text-earth-900">{getSlotLabel(order.delivery.slot)}</dd>
                    </div>
                    {order.delivery.method === 'pickup' && <div className="flex justify-between">
                      <dt className="text-earth-500">Jam operasional hub</dt>
                      <dd className="font-medium text-earth-900">Senin–Sabtu, 06.00–20.00 WIB</dd>
                    </div>}
                    {order.delivery.method !== 'pickup' && <div className="flex justify-between">
                      <dt className="text-earth-500">Area</dt>
                      <dd className="font-medium text-earth-900">{order.delivery.detectedArea ? `${order.delivery.detectedArea}${order.delivery.estimatedDistanceKm != null ? ` · ${order.delivery.estimatedDistanceKm.toFixed(1)} km` : ''}` : 'Tarif dasar Surabaya'}</dd>
                    </div>}
                    {order.delivery.method !== 'pickup' && order.delivery.estimatedDistanceKm != null && (
                      <div className="flex justify-between">
                        <dt className="text-earth-500">Estimasi jarak dari hub</dt>
                        <dd className="font-medium text-earth-900">{order.delivery.estimatedDistanceKm.toFixed(1)} km</dd>
                      </div>
                    )}
                  </dl>
                </div>
              </div>

              <div>
                <h3 className="font-heading font-semibold text-earth-900 mb-3 flex items-center gap-2">
                  <Tag className="w-5 h-5 text-fresh-600" />
                  Item Pesanan
                </h3>
                <div className="border border-earth-200 rounded-xl overflow-hidden">
                  <div className="bg-earth-50 px-4 py-3 grid grid-cols-12 gap-2 text-sm font-medium text-earth-600">
                    <div className="col-span-5">Item</div>
                    <div className="col-span-2 text-center">Qty</div>
                    <div className="col-span-2 text-right">Harga</div>
                    <div className="col-span-3 text-right">Subtotal</div>
                  </div>
                  <div className="divide-y divide-earth-100">
                    {order.items.map((item, index) => (
                      <div key={index} className="px-4 py-3 grid grid-cols-12 gap-2 items-center text-sm">
                        <div className="col-span-5 flex items-center gap-3">
                          <span className="text-xl">{item.type === 'bundle' ? '📦' : '🥬'}</span>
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

              <div className="bg-fresh-50 rounded-xl p-4 border border-fresh-100">
                <h3 className="font-heading font-semibold text-earth-900 mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-fresh-600" />
                  Rincian Biaya Transparan
                </h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-earth-600">Subtotal ({order.items.reduce((count, item) => count + item.quantity, 0)} item)</dt>
                    <dd className="font-medium text-earth-900">{formatPrice(order.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                      <dt className="text-earth-600 flex items-center gap-1">
                      {order.delivery.method === 'pickup' ? <MapPin className="w-4 h-4" /> : <Truck className="w-4 h-4" />}
                      {order.delivery.method === 'pickup' ? 'Biaya Ambil di Hub' : `Biaya Pengiriman (${order.delivery.detectedArea || 'tarif dasar Surabaya'})`}
                    </dt>
                    <dd className="font-medium text-earth-900">{order.shipping === 0 ? 'GRATIS' : formatPrice(order.shipping)}</dd>
                  </div>
                  {order.delivery.method !== 'pickup' && order.shipping === 0 && (
                    <div className="flex justify-between text-fresh-700 font-medium">
                      <dt>✓ Gratis ongkir (min. belanja Rp150.000)</dt>
                      <dd>Terkena</dd>
                    </div>
                  )}
                  <div className="pt-2 border-t border-fresh-200 flex justify-between text-lg">
                    <dt className="font-bold text-earth-900">Total Bayar</dt>
                    <dd className="font-bold text-fresh-700">{formatPrice(order.total)}</dd>
                  </div>
                </dl>
              </div>

              <div>
                <h3 className="font-heading font-semibold text-earth-900 mb-3 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-fresh-600" />
                  Metode Pembayaran
                </h3>
                <div className="p-4 bg-earth-50 rounded-xl">
                  <p className="font-medium text-earth-900 capitalize">{paymentMethods.find(p => p.id === order.payment.method)?.label || order.payment.method}</p>
                  <p className="text-sm text-earth-500 mt-1">
                    {order.payment.method === 'cod'
                      ? order.delivery.method === 'pickup' ? 'Pembayaran dilakukan saat Anda mengambil pesanan di Hub FreshBox.' : 'Pembayaran dilakukan saat kurir menyerahkan sayur. Terima kasih telah mempercayai FreshBox!'
                      : 'Silakan lakukan pembayaran sesuai instruksi yang akan dikirim via WhatsApp.'}
                  </p>
                </div>
              </div>

              <div className="bg-fresh-50 border border-fresh-200 rounded-xl p-4">
                <h4 className="font-heading font-semibold text-fresh-800 mb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Langkah Selanjutnya
                </h4>
                <ol className="space-y-2 text-sm text-earth-700">
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 bg-fresh-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">1</span>
                    <span>Tim FreshBox akan menghubungi Anda via WhatsApp dalam 15 menit untuk konfirmasi</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 bg-fresh-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">2</span>
                    <span>{order.delivery.method === 'pickup' ? 'Pesanan disiapkan untuk diambil di Hub FreshBox pada jadwal pilihan Anda.' : 'Kurir akan menyiapkan sayur segar panen pagi sesuai jadwal pengiriman'}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 bg-fresh-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">3</span>
                    <span>{order.delivery.method === 'pickup' ? 'Tunjukkan ID pesanan saat tiba di hub untuk mengambil belanjaan.' : 'Sayur diantar ke alamat Anda dengan kemasan khusus menjaga kesegaran'}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 bg-fresh-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">4</span>
                    <span>Setelah terima, silakan evaluasi kesegaran sayur di halaman Pesanan</span>
                  </li>
                </ol>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-8 animate-fade-in">
            <button
              onClick={() => { setStep('cart'); setOrder(null); navigate('/orders'); }}
              className="flex-1 py-4 bg-fresh-600 text-white font-semibold rounded-xl hover:bg-fresh-700 transition-colors"
            >
              <ArrowRight className="w-5 h-5 inline-block mr-2" />
              Lacak Pesanan
            </button>
            <button
              onClick={() => { setStep('cart'); setOrder(null); navigate('/'); }}
              className="flex-1 py-4 bg-earth-100 text-earth-700 font-semibold rounded-xl hover:bg-earth-200 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 inline-block mr-2" />
              Belanja Lagi
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Render main cart/checkout UI
  let content;

  if (cart.length === 0 && step === 'cart') {
    content = (
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-24 text-center">
        <div className="inline-block p-6 bg-fresh-50 rounded-2xl mb-6">
          <ShoppingCart className="w-16 h-16 text-fresh-300 mx-auto" />
        </div>
        <h2 className="font-heading text-2xl font-bold text-earth-900 mb-3">Keranjang Kosong</h2>
        <p className="text-earth-500 mb-8 max-w-md mx-auto">Belum ada sayur di keranjang. Yuk pilih sayur segar favoritmu!</p>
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
    );
  } else if (step === 'cart') {
    content = (
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item, index) => (
              <article
                key={`${item.id}-${item.type}`}
                className="bg-white rounded-2xl shadow-sm border border-earth-100 p-4 md:p-5 animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex gap-4">
                  <div className="w-20 h-20 bg-earth-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="text-3xl md:text-4xl">{item.type === 'bundle' ? '📦' : '🥬'}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-heading font-semibold text-earth-900">{item.name}</h3>
                        <p className="text-sm text-earth-500 mt-1">{item.type === 'bundle' ? 'Paket Siap Masak' : 'Sayur Segar'}</p>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id, item.type)}
                        className="p-2 text-earth-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        aria-label={`Hapus ${item.name}`}
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center border border-earth-200 rounded-xl overflow-hidden">
                        <button
                          onClick={() => updateCartQuantity(item.id, item.type, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="px-3 py-2 text-earth-600 hover:bg-earth-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          aria-label="Kurangi"
                        >
                          <Minus className="w-5 h-5" />
                        </button>
                        <span className="px-4 py-2 font-semibold text-earth-900 min-w-[3rem] text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(item.id, item.type, item.quantity + 1)}
                          className="px-3 py-2 text-earth-600 hover:bg-earth-50 transition-colors"
                          aria-label="Tambah"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                      <span className="font-heading text-lg font-bold text-fresh-700 ml-auto">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}

            <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-5 animate-fade-in">
              <h3 className="font-heading font-semibold text-earth-900 mb-4 flex items-center gap-2">
                <Truck className="w-5 h-5 text-fresh-600" />
                Metode Pemenuhan
              </h3>
              <FulfillmentToggle value={fulfillment} onChange={setFulfillment} />
              <div className="mt-4">
                {fulfillment === 'pickup' ? <PickupDetails /> : (
                  <>
                    <label className="mb-3 block text-sm font-medium text-earth-700">
                      Alamat Pengiriman
                      <textarea value={formData.address} onChange={(event) => handleAddressChange(event.target.value)} onBlur={handleDetectAgain} rows={2} className="mt-1.5 w-full rounded-xl border border-earth-200 bg-white px-4 py-3 text-earth-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-fresh-500" placeholder="Jl. Pradah Kalikendal, Dukuh Pakis, Surabaya" />
                    </label>
                    <ShippingEstimate
                      address={formData.address}
                      estimate={deliveryEstimate}
                      selectedZone={selectedZone}
                      shipping={shipping}
                      resolved={hasResolvedAddress}
                      addressReady={addressReady}
                      lookupStatus={lookupStatus}
                      lookupError={lookupError}
                      onDetectAgain={handleDetectAgain}
                    />
                  </>
                )}
              </div>

              {fulfillment === 'delivery' && subtotal < FREE_SHIPPING_THRESHOLD && (
                <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-amber-800 font-medium">Belanja lagi untuk gratis ongkir</span>
                    <span className="font-semibold text-amber-700">{formatPrice(remainingForFreeShipping)} lagi</span>
                  </div>
                  <div className="h-2 bg-amber-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full transition-all duration-500"
                      style={{ width: `${(subtotal / FREE_SHIPPING_THRESHOLD) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-amber-600 mt-1 text-right">Minimum Rp150.000 untuk gratis ongkir</p>
                </div>
              )}
              {fulfillment === 'delivery' && subtotal >= FREE_SHIPPING_THRESHOLD && hasResolvedAddress && (
                <div className="mt-4 p-4 bg-fresh-50 border border-fresh-200 rounded-xl">
                  <div className="flex items-center gap-2 text-fresh-700 font-medium">
                    <CheckCircle className="w-5 h-5" />
                    <span>Selamat! Anda mendapat gratis ongkir 🎉</span>
                  </div>
                </div>
              )}
              {fulfillment === 'delivery' && subtotal >= FREE_SHIPPING_THRESHOLD && !hasResolvedAddress && (
                <p className="mt-4 rounded-xl border border-earth-200 bg-earth-50 p-4 text-sm text-earth-600">
                  Gratis ongkir berlaku mulai Rp150.000. {addressReady ? 'Lokasi belum dikenali; tarif dasar dipakai sampai deteksi berhasil.' : 'Ongkir final menunggu alamat lengkap.'}
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-2xl shadow-sm border border-earth-100 p-6 animate-fade-in">
              <h3 className="font-heading text-lg font-bold text-earth-900 mb-4 flex items-center gap-2">
                <Tag className="w-5 h-5 text-fresh-600" />
                Ringkasan Pesanan
              </h3>

              <dl className="space-y-3 text-sm mb-4">
                <div className="flex justify-between">
                  <dt className="text-earth-600">Subtotal ({getCartCount()} item)</dt>
                  <dd className="font-medium text-earth-900">{formatPrice(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-earth-600 flex items-center gap-1">
                    {fulfillment === 'pickup' ? <MapPin className="w-4 h-4" /> : <Truck className="w-4 h-4" />}
                    {fulfillment === 'pickup' ? 'Ambil di Tempat' : `Pengiriman (${getZoneLabel(selectedZone)})`}
                  </dt>
                  <dd className="font-medium text-earth-900">{shippingLabel}</dd>
                </div>
              </dl>

              <div className="border-t border-earth-200 pt-3 mb-4">
                <div className="flex justify-between text-lg font-bold">
                  <dt className="text-earth-900">{hasResolvedAddress ? 'Total' : addressReady ? 'Total perkiraan' : 'Total sementara'}</dt>
                  <dd className="text-fresh-700">{formatPrice(total)}</dd>
                </div>
              </div>

              {fulfillment === 'delivery' && subtotal < FREE_SHIPPING_THRESHOLD && (
                <p className="text-xs text-earth-500 text-center mb-4">
                  Tambah {formatPrice(remainingForFreeShipping)} untuk gratis ongkir
                </p>
              )}

              <button
                onClick={() => setStep('checkout')}
                disabled={!canCheckout}
                className="w-full py-3 bg-fresh-600 text-white font-semibold rounded-xl hover:bg-fresh-700 disabled:bg-earth-300 disabled:cursor-not-allowed transition-colors"
              >
                Lanjut ke Checkout
              </button>

              <p className="text-xs text-earth-500 text-center mt-4">
                <CheckCircle className="w-3 h-3 inline-block mr-1" /> Transaksi aman & terenkripsi
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  } else if (step === 'checkout') {
    content = (
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-2 mb-6">
              {[
                { id: 1, label: 'Keranjang', active: false, completed: true },
                { id: 2, label: 'Checkout', active: true, completed: false },
                { id: 3, label: 'Konfirmasi', active: false, completed: false },
              ].map(s => (
                <div key={s.id} className="flex items-center flex-1">
                  <div className="flex-1 h-1 bg-earth-200" />
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                    s.completed ? 'bg-fresh-600 text-white' : s.active ? 'bg-fresh-600 text-white' : 'bg-earth-200 text-earth-400'
                  }`}>
                    {s.completed ? <CheckCircle className="w-5 h-5" /> : s.id}
                  </div>
                  <div className="flex-1 h-1 bg-earth-200" />
                </div>
              ))}
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleSubmitOrder(); }} className="space-y-6">
              <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-6">
                <h3 className="font-heading font-semibold text-earth-900 mb-4 flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-fresh-600" />
                  Informasi Pelanggan
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-earth-700 mb-1">Nama Lengkap *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required
                      className="w-full px-4 py-3 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all"
                      placeholder="Nama lengkap"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-earth-700 mb-1">Nomor WhatsApp *</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      required
                      className="w-full px-4 py-3 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all"
                      placeholder="08xx-xxxx-xxxx"
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-medium text-earth-700 mb-1">Tipe Pembeli</label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {buyerTypes.map(type => (
                      <label key={type.id} className={`p-3 rounded-xl border-2 cursor-pointer transition-all ${
                        formData.buyerType === type.id
                          ? 'border-fresh-500 bg-fresh-50'
                          : 'border-earth-200 hover:border-fresh-300'
                      }`}>
                        <input
                          type="radio"
                          name="buyerType"
                          value={type.id}
                          checked={formData.buyerType === type.id}
                          onChange={() => setFormData({...formData, buyerType: type.id})}
                          className="sr-only"
                        />
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{type.icon}</span>
                          <span className="text-sm font-medium">{type.label}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-6">
                <h3 className="font-heading font-semibold text-earth-900 mb-4 flex items-center gap-2">
                  {fulfillment === 'pickup' ? <MapPin className="w-5 h-5 text-fresh-600" /> : <Truck className="w-5 h-5 text-fresh-600" />}
                  {fulfillment === 'pickup' ? 'Metode Pengambilan' : 'Detail Pengiriman'}
                </h3>
                <FulfillmentToggle value={fulfillment} onChange={setFulfillment} />
                <div className="space-y-4">
                  {fulfillment === 'pickup' ? <PickupDetails /> : (
                    <div>
                      <label className="block text-sm font-medium text-earth-700 mb-1">Alamat Lengkap *</label>
                      <textarea
                        value={formData.address}
                        onChange={(e) => handleAddressChange(e.target.value)}
                        onBlur={handleDetectAgain}
                        required
                        rows={3}
                        className="w-full px-4 py-3 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all"
                        placeholder="Contoh: Jl. Pradah Kalikendal, Dukuh Pakis, Surabaya"
                      />
                      <div className="mt-3">
                        <ShippingEstimate
                          address={formData.address}
                          estimate={deliveryEstimate}
                          selectedZone={selectedZone}
                          shipping={shipping}
                          resolved={hasResolvedAddress}
                          addressReady={addressReady}
                          lookupStatus={lookupStatus}
                          lookupError={lookupError}
                          onDetectAgain={handleDetectAgain}
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-earth-700 mb-1">{fulfillment === 'pickup' ? 'Tanggal Pengambilan *' : 'Tanggal Pengiriman *'}</label>
                      <input
                        type="date"
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-4 py-3 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-earth-700 mb-1">{fulfillment === 'pickup' ? 'Waktu Pengambilan *' : 'Waktu Pengiriman *'}</label>
                      <select
                        value={deliverySlot}
                        onChange={(e) => setDeliverySlot(e.target.value)}
                        className="w-full px-4 py-3 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all"
                      >
                        {deliverySlots.map(slot => (
                          <option key={slot.id} value={slot.id}>{slot.icon} {slot.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-earth-700 mb-1">{fulfillment === 'pickup' ? 'Catatan untuk Tim FreshBox (Opsional)' : 'Catatan untuk Kurir (Opsional)'}</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({...formData, notes: e.target.value})}
                      rows={2}
                      className="w-full px-4 py-3 border border-earth-200 rounded-xl text-earth-900 focus:outline-none focus:ring-2 focus:ring-fresh-500 focus:border-transparent transition-all"
                      placeholder={fulfillment === 'pickup' ? 'Catatan tambahan untuk pesanan Anda' : 'Contoh: Rumah cat hijau, pagar putih, belok kanan pos 3'}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-earth-100 p-6">
                <h3 className="font-heading font-semibold text-earth-900 mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-fresh-600" />
                  Metode Pembayaran
                </h3>
                <div className="space-y-3">
                  {paymentMethods.map(method => (
                    <label key={method.id} className={`flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      paymentMethod === method.id
                        ? 'border-fresh-500 bg-fresh-50'
                        : 'border-earth-200 hover:border-fresh-300'
                    }`}>
                      <input
                        type="radio"
                        name="payment"
                        value={method.id}
                        checked={paymentMethod === method.id}
                        onChange={() => setPaymentMethod(method.id)}
                        className="sr-only"
                      />
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center mr-4 ${
                        paymentMethod === method.id ? 'bg-fresh-600 text-white' : 'bg-earth-100 text-earth-600'
                      }`}>
                        <method.icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <p className={`font-medium ${paymentMethod === method.id ? 'text-fresh-700' : 'text-earth-900'}`}>
                          {method.label}
                        </p>
                        <p className="text-sm text-earth-500">{method.desc}</p>
                      </div>
                      {paymentMethod === method.id && <CheckCircle className="w-5 h-5 text-fresh-500" />}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="flex-1 py-3 bg-earth-100 text-earth-700 font-semibold rounded-xl hover:bg-earth-200 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 inline-block mr-2" />
                  Kembali
                </button>
                <button
                  type="submit"
                  disabled={!validateForm()}
                  className="flex-1 py-3 bg-fresh-600 text-white font-semibold rounded-xl hover:bg-fresh-700 disabled:bg-earth-300 disabled:cursor-not-allowed transition-colors"
                >
                  <CheckCircle className="w-5 h-5 inline-block mr-2" />
                  Buat Pesanan
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-2xl shadow-sm border border-earth-100 p-6 animate-fade-in">
              <h3 className="font-heading font-semibold text-earth-900 mb-4 flex items-center gap-2">
                <Tag className="w-5 h-5 text-fresh-600" />
                Ringkasan Pesanan
              </h3>

              <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                {cart.map((item, index) => (
                  <div key={`${item.id}-${item.type}-${index}`} className="flex items-center gap-3 py-2 border-b border-earth-100 last:border-0">
                    <span className="text-xl">{item.type === 'bundle' ? '📦' : '🥬'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-earth-900 text-sm truncate">{item.name}</p>
                      <p className="text-xs text-earth-500">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                    </div>
                    <span className="font-semibold text-earth-900 text-sm">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <dl className="space-y-2 text-sm mb-4 border-t border-earth-200 pt-3">
                <div className="flex justify-between">
                  <dt className="text-earth-600">Subtotal</dt>
                  <dd className="font-medium text-earth-900">{formatPrice(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-earth-600 flex items-center gap-1">
                    {fulfillment === 'pickup' ? <MapPin className="w-4 h-4" /> : <Truck className="w-4 h-4" />}
                    {fulfillment === 'pickup' ? 'Ambil di Hub FreshBox' : `Pengiriman (${getZoneLabel(selectedZone)})`}
                  </dt>
                  <dd className="font-medium text-earth-900">{shippingLabel}</dd>
                </div>
              </dl>

              <div className="border-t border-earth-200 pt-3">
                <div className="flex justify-between text-lg font-bold mb-2">
                  <dt className="text-earth-900">{hasResolvedAddress ? 'Total Bayar' : addressReady ? 'Total perkiraan' : 'Total sementara'}</dt>
                  <dd className="text-fresh-700">{formatPrice(total)}</dd>
                </div>
                {fulfillment === 'delivery' && subtotal >= FREE_SHIPPING_THRESHOLD && !hasResolvedAddress && (
                  <p className="text-xs text-earth-500 text-center">Gratis ongkir berlaku mulai Rp150.000; {addressReady ? 'konfirmasi final setelah lokasi terdeteksi.' : 'ongkir final menunggu alamat lengkap.'}</p>
                )}
                {fulfillment === 'delivery' && subtotal >= FREE_SHIPPING_THRESHOLD && hasResolvedAddress && (
                  <p className="text-xs text-fresh-700 text-center flex items-center justify-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Gratis ongkir terkena
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } else {
    content = null;
  }

  return (
    <section id="cart" className="min-h-screen bg-earth-50" role="region" aria-label="Keranjang Belanja">
      <div className="bg-white border-b border-earth-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="font-heading text-2xl font-bold text-earth-900 flex items-center gap-2">
              <ShoppingCart className="w-7 h-7 text-fresh-600" />
              Keranjang Belanja
            </h1>
            {cart.length > 0 && (
              <button
                onClick={() => setShowClearConfirm(true)}
                className="text-sm text-earth-500 hover:text-red-600 transition-colors flex items-center gap-1"
              >
                <Trash2 className="w-4 h-4" />
                Kosongkan
              </button>
            )}
          </div>
        </div>
      </div>

      {content}

      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in" role="dialog" aria-modal="true">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 animate-scale-in">
            <h3 className="font-heading text-xl font-bold text-earth-900 mb-2">Kosongkan Keranjang?</h3>
            <p className="text-earth-600 mb-6">Semua item di keranjang akan dihapus. Tindakan ini tidak dapat dibatalkan.</p>
            <div className="flex gap-3">
              <button
                onClick={() => { clearCart(); setShowClearConfirm(false); }}
                className="flex-1 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors"
              >
                Ya, Kosongkan
              </button>
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 py-3 bg-earth-100 text-earth-700 font-semibold rounded-xl hover:bg-earth-200 transition-colors"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
