/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Toaster } from 'sonner';
import { Navigation } from './pages/components/Navigation';

// Lazy load pages for performance
const Home = React.lazy(() => import('./pages/Home'));
const Shop = React.lazy(() => import('./pages/Shop'));
const Cart = React.lazy(() => import('./pages/Cart'));
const Checkout = React.lazy(() => import('./pages/Checkout'));
const Track = React.lazy(() => import('./pages/Track'));
const Admin = React.lazy(() => import('./Admin'));
const Login = React.lazy(() => import('./pages/Login'));

const Profile = React.lazy(() => import('./pages/Profile'));

import { useStore } from './store/useStore';
import { Zap } from 'lucide-react';

import { Bell, MessageCircle } from 'lucide-react';

function MainLayout({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = React.useState<any>(null);
  const [showChat, setShowChat] = React.useState(false);
  const { user } = useStore();

  React.useEffect(() => {
    fetch("/api/settings").then(res => res.json()).then(setSettings);
  }, []);

  if (settings?.isMaintenance) {
    return (
      <div className="h-screen w-screen bg-black flex flex-col items-center justify-center text-center p-12">
        <Zap size={64} className="text-primary mb-8 animate-pulse" />
        <h1 className="text-4xl font-black italic uppercase tracking-tighter mb-4">Under Maintenance</h1>
        <p className="text-white/40 max-w-md font-medium">Our hub is currently being optimized for superior performance. Please check back soon.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {settings?.announcement && (
        <div className="bg-primary text-black py-2 px-6 text-center text-[10px] font-black uppercase tracking-[0.3em] sticky top-0 z-[60]">
          {settings.announcement}
        </div>
      )}
      <Navigation />
      <main className="flex-grow">
        <Suspense fallback={
          <div className="flex h-screen items-center justify-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        }>
          {children}
        </Suspense>
      </main>

      {/* Floating Chat Support */}
      {user && (
        <div className="fixed bottom-8 right-8 z-50">
          {showChat ? (
            <div className="glass-card w-80 h-96 p-0 flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden animate-in slide-in-from-bottom-5">
              <div className="bg-primary p-4 flex justify-between items-center text-black">
                <span className="font-black italic tracking-tighter text-sm uppercase">SMI LIVE SUPPORT</span>
                <button onClick={() => setShowChat(false)} className="hover:rotate-90 transition-transform">
                  <Zap size={18} fill="currentColor" />
                </button>
              </div>
              <div className="flex-grow p-4 overflow-y-auto text-xs space-y-4 bg-black/40">
                <div className="bg-white/5 p-3 rounded-lg max-w-[80%]">
                  Hello! How can we assist with your electronic needs today?
                </div>
              </div>
              <div className="p-4 border-t border-white/5 bg-black/60">
                <input 
                  type="text" placeholder="Type a message..." 
                  className="bg-white/5 text-[10px] py-2 px-4 rounded-full w-full border-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>
          ) : (
            <button 
              onClick={() => setShowChat(true)}
              className="w-16 h-16 bg-primary text-black rounded-full shadow-[0_0_30px_rgba(242,125,38,0.4)] flex items-center justify-center hover:scale-110 transition-all hover:rotate-12"
            >
              <MessageCircle size={28} />
            </button>
          )}
        </div>
      )}

      <footer className="py-20 px-6 border-t border-white/5 bg-black">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-16 text-left">
          <div className="md:col-span-2">
            <h2 className="text-2xl font-black tracking-tighter text-primary mb-6 uppercase">SMI<span className="text-white"> ELECTRO HUB</span></h2>
            <p className="text-white/40 max-w-sm text-sm leading-relaxed mb-6">
              Superior Modern Integrity. We provide high-end electronic solutions for the modern age, focusing on quality and digital excellence.
            </p>
            <div className="flex space-x-4 opacity-40 hover:opacity-100 transition-opacity">
              <span className="text-xs uppercase tracking-widest font-bold font-mono">EST. 2026</span>
              <span className="text-xs uppercase tracking-widest font-bold font-mono">DHAKA, BD</span>
            </div>
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] mb-6 text-white/50">Navigation</h3>
            <ul className="space-y-4 text-sm font-bold uppercase tracking-tighter text-white/40">
              <li><Link to="/" className="hover:text-primary transition-colors">Origins</Link></li>
              <li><Link to="/shop" className="hover:text-primary transition-colors">The Hub</Link></li>
              <li><Link to="/track" className="hover:text-primary transition-colors">Tracking</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] mb-6 text-white/50">Account</h3>
            <ul className="space-y-4 text-sm font-bold uppercase tracking-tighter text-white/40">
              <li><Link to="/login" className="hover:text-primary transition-colors">Portal Access</Link></li>
              <li><Link to="/cart" className="hover:text-primary transition-colors">Your Selection</Link></li>
              <li><Link to="/admin" className="hover:text-primary transition-colors">System Admin</Link></li>
            </ul>
          </div>
        </div>
        <div className="text-center text-[10px] font-black uppercase tracking-[0.5em] text-white/20">
          &copy; 2026 SMI ELECTRO HUB. ALL RIGHTS RESERVED.
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/track" element={<Track />} />
          <Route path="/track/:id" element={<Track />} />
          <Route path="/admin/*" element={<Admin />} />
          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </MainLayout>
      <Toaster position="bottom-right" theme="dark" closeButton />
    </Router>
  );
}
