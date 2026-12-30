import { Leaf, Truck, Shield, RotateCcw, Users, Camera, MessageSquare, Mail, MapPin, Phone, Clock } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    product: [
      { label: 'Katalog Sayur', href: '#catalog' },
      { label: 'Paket Siap Masak', href: '#bundles' },
      { label: 'Berlangganan Harian', href: '#subscription' },
      { label: 'Berlangganan Mingguan', href: '#subscription' },
      { label: 'Untuk Usaha Kuliner', href: '#subscription' },
    ],
    support: [
      { label: 'Cara Pemesanan', href: '#' },
      { label: 'Area Pengiriman', href: '#' },
      { label: 'Kebijakan Pengembalian', href: '#' },
      { label: 'FAQ', href: '#' },
      { label: 'Hubungi Kami', href: '#' },
    ],
    company: [
      { label: 'Tentang FreshBox', href: '#' },
      { label: 'Petani Mitra Kami', href: '#' },
      { label: 'Karir', href: '#' },
      { label: 'Blog & Resep', href: '#' },
      { label: 'Mitra & Afiliasi', href: '#' },
    ],
  };

  const benefits = [
    { icon: Truck, title: 'Gratis Ongkir', desc: 'Min. belanja Rp150.000' },
    { icon: Leaf, title: 'Panen Pagi', desc: 'Dipetik & diantar hari yang sama' },
    { icon: Shield, title: 'Garansi Segar', desc: 'Ganti rugi jika tidak segar' },
    { icon: RotateCcw, title: 'Langganan Fleksibel', desc: 'Harian atau mingguan, cancel kapan saja' },
  ];

  const socialLinks = [
    { icon: Users, href: '#', label: 'Facebook' },
    { icon: Camera, href: '#', label: 'Instagram' },
    { icon: MessageSquare, href: '#', label: 'Twitter' },
    { icon: Mail, href: 'mailto:hello@freshbox.id', label: 'Email' },
  ];

  const contactInfo = [
    { icon: MapPin, text: 'Jl. Raya Lembang No. 123, Bandung 40391' },
    { icon: Phone, text: '0812-3456-7890 (WhatsApp)' },
    { icon: Mail, text: 'hello@freshbox.id' },
    { icon: Clock, text: 'Senin - Sabtu: 06.00 - 20.00 WIB' },
  ];

  return (
    <footer className="bg-earth-900 text-earth-100" role="contentinfo">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 md:gap-12 mb-12">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-fresh-600 rounded-xl flex items-center justify-center">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <span className="font-heading font-bold text-2xl text-white">FreshBox</span>
            </div>
            <p className="text-earth-400 text-sm leading-relaxed mb-6 max-w-xs">
              Sayur segar langsung dari petani lokal ke meja makan Anda.
              Mendukung pertanian berkelanjutan & pemberdayaan petani Indonesia.
            </p>

            {/* Benefits */}
            <div className="grid grid-cols-2 gap-3">
              {benefits.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-2">
                  <Icon className="w-5 h-5 text-fresh-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-white text-xs font-medium">{title}</p>
                    <p className="text-earth-500 text-xs">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Product Links */}
          <nav aria-label="Produk">
            <h3 className="font-heading font-semibold text-white mb-4">Produk</h3>
            <ul className="space-y-2">
              {footerLinks.product.map(link => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-earth-400 hover:text-fresh-300 text-sm transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Support Links */}
          <nav aria-label="Dukungan">
            <h3 className="font-heading font-semibold text-white mb-4">Dukungan</h3>
            <ul className="space-y-2">
              {footerLinks.support.map(link => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-earth-400 hover:text-fresh-300 text-sm transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Company Links */}
          <nav aria-label="Perusahaan">
            <h3 className="font-heading font-semibold text-white mb-4">Perusahaan</h3>
            <ul className="space-y-2">
              {footerLinks.company.map(link => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-earth-400 hover:text-fresh-300 text-sm transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h3 className="font-heading font-semibold text-white mb-4">Kontak Kami</h3>
            <address className="not-italic space-y-3 text-sm text-earth-400">
              {contactInfo.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <item.icon className="w-5 h-5 text-fresh-400 mt-0.5 flex-shrink-0" />
                  <span>{item.text}</span>
                </div>
              ))}
            </address>

            {/* Social Links */}
            <div className="mt-6 flex gap-3">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  className="w-9 h-9 rounded-lg bg-earth-800 flex items-center justify-center text-earth-400 hover:bg-fresh-600 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-fresh-500"
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-earth-800 mb-8" />

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-earth-500">
          <p className="text-center md:text-left">
            &copy; {currentYear} FreshBox. Hak cipta dilindungi undang-undang.
          </p>

          <div className="flex items-center gap-4 md:gap-6">
            <a href="#" className="hover:text-fresh-300 transition-colors">Kebijakan Privasi</a>
            <a href="#" className="hover:text-fresh-300 transition-colors">Syarat & Ketentuan</a>
            <a href="#" className="hover:text-fresh-300 transition-colors">Cookie Policy</a>
          </div>

          <p className="text-center md:text-right text-xs">
            Dibangun dengan ❤️ untuk petani & keluarga Indonesia
          </p>
        </div>
      </div>
    </footer>
  );
}