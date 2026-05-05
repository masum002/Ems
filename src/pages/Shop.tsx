import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Filter, ShoppingCart, Plus } from "lucide-react";
import { useStore } from "../store/useStore";
import { toast } from "sonner";
import { useSearchParams, useNavigate } from "react-router-dom";

const Shop = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToCart } = useStore();
  
  const categoryFilter = searchParams.get("category");

  useEffect(() => {
    fetch(`/api/products${categoryFilter ? `?category=${categoryFilter}` : ""}`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [categoryFilter]);

  const handleAddToCart = (p: any) => {
    addToCart(p);
    toast.success(`Added ${p.name} to cart!`);
  };

  const handleBuyNow = (p: any) => {
    addToCart(p);
    navigate("/checkout");
  };

  return (
    <div className="py-12 px-6 md:px-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-black italic tracking-tighter mb-2">
            COLLECTION <span className="text-primary">{categoryFilter ? `/ ${categoryFilter.toUpperCase()}` : ""}</span>
          </h1>
          <p className="text-white/40 text-sm">Showing {products.length} result(s)</p>
        </div>

        <div className="flex w-full md:w-auto space-x-2">
          <div className="relative flex-grow md:w-64">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input 
              type="text" 
              placeholder="Search products..." 
              className="w-full pl-12 pr-4 py-3 text-sm" 
            />
          </div>
          <button className="glass p-3 rounded-lg hover:bg-white/10">
            <Filter size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {loading ? (
          Array(8).fill(0).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-white/5 h-80 rounded-2xl mb-4" />
              <div className="h-4 bg-white/5 w-2/3 mb-2 rounded" />
              <div className="h-4 bg-white/5 w-1/3 rounded" />
            </div>
          ))
        ) : products.length > 0 ? (
          <AnimatePresence mode="popLayout">
            {products.map((p) => (
              <motion.div
                key={p._id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="glass-card group"
              >
                <div className="relative aspect-[4/5] rounded-t-2xl overflow-hidden bg-white/5">
                  <img 
                    src={p.image} 
                    alt={p.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="bg-black/50 backdrop-blur-md text-[10px] uppercase tracking-widest px-2 py-1 rounded text-white/70">
                      {p.category}
                    </span>
                  </div>
                  <button 
                    onClick={() => handleAddToCart(p)}
                    className="absolute bottom-4 right-4 bg-white text-black p-3 rounded-full opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-primary"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-bold truncate max-w-[70%]">{p.name}</h3>
                    <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${p.stock > 0 ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                      {p.stock > 0 ? `${p.stock} In Stock` : 'Out of Stock'}
                    </span>
                  </div>
                  <p className="text-primary font-mono text-lg mb-4">৳{p.price.toFixed(2)}</p>
                  <button 
                    onClick={() => handleBuyNow(p)}
                    disabled={p.stock <= 0}
                    className="w-full bg-white text-black text-[10px] font-black py-2 rounded-lg hover:bg-primary transition-all uppercase tracking-tighter disabled:opacity-50 disabled:grayscale"
                  >
                    Buy Now
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        ) : (
          <div className="col-span-full py-20 text-center glass-card">
            <ShoppingCart size={48} className="mx-auto mb-4 text-white/20" />
            <p className="text-white/40">No products found in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Shop;
