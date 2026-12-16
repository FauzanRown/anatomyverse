import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

export default function Layout() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main id="main" className="flex-1">
        {/* key per halaman → animasi masuk halus setiap pindah halaman */}
        <div key={pathname} className="page-in">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
}
