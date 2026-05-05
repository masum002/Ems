import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Trash2, ShoppingBag, ArrowRight, Minus, Plus } from "lucide-react";
import { useStore } from "../store/useStore";
import { Link, useNavigate } from "react-router-dom";

const Cart = () => {
  const { cart, removeFromCart, updateQuantity } = useStore();
  const navigate = useNavigate();

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <div className="py-12 px-6 md:px-12 max-w-6xl mx-auto">
      <div className="flex items-center space-x-4 mb-12">
        <h1 className="text-4xl font-black italic tracking-tighter uppercase">YOUR BAG</h1>
        <span className="text-white/40 text-lg">({cart.length})</span>
      </div>

      {cart.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-6">
            <AnimatePresence>
              {cart.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="glass-card p-4 flex space-x-6 items-center"
                >
                  <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-grow">
                    <h3 className="font-bold text-lg">{item.name}</h3>
                    <p className="text-primary font-mono">৳{item.price.toFixed(2)}</p>
                    <div className="flex items-center space-x-4 mt-2">
                       <div className="flex items-center bg-white/5 rounded-full px-3 py-1 scale-90">
                         <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 hover:text-primary"><Minus size={14} /></button>
                         <span className="mx-3 text-sm font-bold">{item.quantity}</span>
                         <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 hover:text-primary"><Plus size={14} /></button>
                       </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold mb-4 font-mono">৳{(item.price * item.quantity).toFixed(2)}</p>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="text-white/30 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Checkout Summary */}
          <div className="space-y-6">
            <div className="glass-card p-8 sticky top-32">
              <h2 className="text-xl font-bold mb-6 tracking-tight">ORDER SUMMARY</h2>
              <div className="space-y-4 text-sm mb-6 pb-6 border-b border-white/5">
                <div className="flex justify-between">
                  <span className="text-white/50">Subtotal</span>
                  <span>৳{total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/50">Estimated Shipping</span>
                  <span className="text-green-500">FREE</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/50">Tax</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>
              <div className="flex justify-between font-bold text-xl mb-8">
                <span>TOTAL</span>
                <span className="text-primary font-mono">৳{total.toFixed(2)}</span>
              </div>
              <button 
                onClick={() => navigate("/checkout")}
                className="w-full bg-white text-black font-black py-4 rounded-full flex items-center justify-center space-x-2 hover:bg-primary transition-all uppercase tracking-tighter"
              >
                <span>CHECKOUT NOW</span>
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-20 text-center glass-card">
          <ShoppingBag size={64} className="mx-auto mb-6 text-white/10" />
          <h2 className="text-2xl font-bold mb-4">YOUR BAG IS EMPTY</h2>
          <p className="text-white/40 mb-8 max-w-sm mx-auto">
            Looks like you haven't added anything to your bag yet. Start browsing 
            our collection to find something interesting.
          </p>
          <Link to="/shop">
            <button className="bg-primary text-black font-bold py-3 px-8 rounded-full hover:scale-105 transition-transform">
              GO TO SHOP
            </button>
          </Link>
        </div>
      )}
    </div>
  );
};

export default Cart;
