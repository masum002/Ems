import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "motion/react";
import { Search, Package, CheckCircle, Clock, Truck, Box } from "lucide-react";

const Track = () => {
  const { id } = useParams();
  const [orderIdInput, setOrderIdInput] = useState(id || "");
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
       fetchOrder(id);
    }
  }, [id]);

  const fetchOrder = async (orderId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/track/${orderId}`);
      if (res.ok) {
        setOrder(await res.json());
      } else {
        setOrder(null);
      }
    } catch (err) {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderIdInput) fetchOrder(orderIdInput);
  };

  const steps = [
    { label: "Pending", icon: <Clock size={16} />, status: ["Pending", "Processing", "Shipped", "Delivered"] },
    { label: "Payment Verified", icon: <CheckCircle size={16} />, status: ["Processing", "Shipped", "Delivered"] },
    { label: "Processing", icon: <Box size={16} />, status: ["Processing", "Shipped", "Delivered"] },
    { label: "Shipped", icon: <Truck size={16} />, status: ["Shipped", "Delivered"] },
    { label: "Delivered", icon: <Package size={16} />, status: ["Delivered"] },
  ];

  const getStatusIndex = (status: string) => {
    if (status === "Pending") return 0;
    if (status === "Processing") return 2;
    if (status === "Shipped") return 3;
    if (status === "Delivered") return 4;
    return -1;
  };

  const currentStatusIndex = order ? getStatusIndex(order.status) : -1;

  return (
    <div className="py-12 px-6 md:px-12 max-w-4xl mx-auto">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-black italic tracking-tighter uppercase mb-4">LIVE TRACKING</h1>
        <p className="text-white/40 max-w-md mx-auto">Enter your Order ID to see real-time updates on your purchase aesthetic.</p>
      </div>

      <form onSubmit={handleSearch} className="relative mb-16">
        <input 
          type="text" 
          placeholder="Order ID (e.g. 64b2...)" 
          className="w-full pl-6 pr-40 py-5 text-lg font-mono rounded-2xl glass border-primary/20"
          value={orderIdInput}
          onChange={(e) => setOrderIdInput(e.target.value)}
        />
        <button className="absolute right-2 top-2 bottom-2 bg-primary text-black font-black px-8 rounded-xl flex items-center hover:bg-primary/90 transition-all uppercase text-sm">
          <span>TRACK</span>
          <Search size={18} className="ml-2" />
        </button>
      </form>

      {loading ? (
        <div className="flex justify-center p-20">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : order ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-10"
        >
          <div className="flex justify-between items-start mb-12 border-b border-white/5 pb-8">
            <div>
              <h2 className="text-sm font-bold text-white/40 uppercase tracking-widest mb-1">ORDER ID</h2>
              <p className="font-mono text-primary">{order._id}</p>
            </div>
            <div className="text-right">
              <h2 className="text-sm font-bold text-white/40 uppercase tracking-widest mb-1">CURRENT STATUS</h2>
              <p className="font-black italic text-2xl">{order.status.toUpperCase()}</p>
            </div>
          </div>

          {/* Stepped UI */}
          <div className="flex justify-between mb-20 relative overflow-x-auto pb-4 px-4 min-w-[600px] md:min-w-0">
            {steps.map((step, i) => {
              const isComplete = steps[i].status.includes(order.status);
              const isActive = order.status === step.label || (order.status === "Processing" && i === 1);
              
              return (
                <div key={i} className={`step-item ${isComplete ? 'step-complete' : ''} ${isActive ? 'step-active' : ''}`}>
                  <div className="step-circle group">
                    <div className={`${isComplete ? 'text-black' : 'text-white/40'} group-hover:scale-110 transition-transform`}>
                      {step.icon}
                    </div>
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-tighter text-center mt-2 ${isComplete ? 'text-white' : 'text-white/20'}`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
             <h3 className="font-bold text-sm uppercase tracking-widest mb-4 opacity-50">Order Summary</h3>
             <div className="space-y-3">
               {order.products.map((p: any, i: number) => (
                 <div key={i} className="flex justify-between items-center text-sm">
                   <p>{p.quantity}x {p.name}</p>
                   <p className="font-mono">৳{(p.price * p.quantity).toFixed(2)}</p>
                 </div>
               ))}
               <div className="flex justify-between items-center pt-4 border-t border-white/5 font-black text-lg lg:text-xl italic">
                 <span>TOTAL PAID</span>
                 <span className="text-primary">৳{order.totalAmount.toFixed(2)}</span>
               </div>
             </div>
          </div>
        </motion.div>
      ) : orderIdInput && !loading ? (
        <div className="text-center py-20 glass-card">
           <p className="text-white/40 italic">No order found with this ID. Double check your receipt.</p>
        </div>
      ) : null}
    </div>
  );
};

export default Track;
