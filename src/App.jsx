import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Catalog from './components/Catalog';
import Bundles from './components/Bundles';
import Subscription from './components/Subscription';
import Cart from './components/Cart';
import Orders from './components/Orders';
import Operations from './components/Operations';
import CartToast from './components/CartToast';

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-earth-50">
          <Header />
          <main className="flex-1 w-full">
            <Routes>
              <Route path="/" element={<Catalog />} />
              <Route path="/bundles" element={<Bundles />} />
              <Route path="/subscription" element={<Subscription />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/operations" element={<Operations />} />
            </Routes>
          </main>
          <Footer />
          <CartToast />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
