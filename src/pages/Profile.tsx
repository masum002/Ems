import React, { useEffect, useState } from "react";
import { useStore } from "../store/useStore";
import { useNavigate, Link } from "react-router-dom";
import { User, Package, MapPin, Mail, Calendar, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";

const Profile = () => {
  const { user, setUser } = useStore();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    // Fetch user-specific orders (simple filter for now)
    fetch("/api/orders")
      .then(res => res.json())
      .then(data => {
        setOrders(data.filter((o: any) => o.email === user.email));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="py-12 px-6 md:px-12 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row gap-12">
        {/* Sidebar Profile Card */}
        <div className="w-full md:w-80 shrink-0">
          <div className="glass-card p-8 text-center sticky top-32">
            <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 text-primary border-2 border-primary/20">
              <User size={48} />
            </div>
            <h2 className="text-xl font-black italic tracking-tighter uppercase mb-2">
              {user.email.split("@")[0]}
            </h2>
            <p className="text-white/40 text-xs mb-8 uppercase tracking-widest">{user.isAdmin ? "System Administrator" : "Verified Customer"}</p>
            
            <div className="space-y-4 text-left border-t border-white/5 pt-6">
              <div className="flex items-center space-x-3 text-sm">
                <Mail size={16} className="text-primary" />
                <span className="truncate opacity-70">{user.email}</span>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <Calendar size={16} className="text-primary" />
                <span className="opacity-70">Member since 2026</span>
              </div>
            </div>

            <button 
              onClick={() => { setUser(null); navigate("/"); }}
              className="w-full mt-8 py-3 rounded-xl bg-white/5 hover:bg-red-500/20 hover:text-red-500 transition-all font-bold text-sm uppercase tracking-widest"
            >
              Log Out
            </button>
          </div>
        </div>

        {/* Main Content: Order History */}
        <div className="flex-grow">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-black italic tracking-tighter uppercase">ORDER HISTORY</h1>
            <div className="px-4 py-1 bg-white/5 rounded-full text-[10px] font-black uppercase tracking-widest opacity-50">
              {orders.length} ORDERS TOTAL
            </div>
          </div>

          <div className="space-y-6">
            {loading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="h-40 glass-card animate-pulse shadow-xl" />
              ))
            ) : orders.length > 0 ? (
              orders.map((order) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={order._id} 
                  className="glass-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
                >
                  <div>
                    <div className="flex items-center space-x-3 mb-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter ${
                        order.status === "Delivered" ? "bg-green-500/20 text-green-500" :
                        order.status === "Cancelled" ? "bg-red-500/20 text-red-500" :
                        "bg-primary/20 text-primary"
                      }`}>
                        {order.status}
                      </span>
                      <span className="text-xs font-mono text-white/30">#{order._id.slice(-8)}</span>
                    </div>
                    <p className="text-sm text-white/60 mb-1">{new Date(order.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
                    <div className="flex items-center space-x-2 text-primary font-black italic tracking-tighter text-xl">
                      <span>৳{order.totalAmount.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 w-full md:w-auto">
                    <Link to={`/track/${order._id}`} className="flex-grow md:flex-grow-0">
                      <button className="w-full px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold uppercase tracking-widest transition-all">
                        Track Details
                      </button>
                    </Link>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="glass-card p-20 text-center border-dashed border-white/10">
                <Package size={48} className="mx-auto mb-4 text-white/10" />
                <p className="text-white/40 italic uppercase tracking-widest text-sm">No orders recorded yet.</p>
                <Link to="/shop">
                  <button className="mt-6 text-primary font-black italic hover:underline">Start Shopping &rarr;</button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
