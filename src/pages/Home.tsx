import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, ShoppingBag, ShieldCheck, Truck, Zap, Cpu, Globe, Plus, ShoppingCart } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../store/useStore";
import { toast } from "sonner";

const Home = () => {
  const [settings, setSettings] = React.useState<any>(null);
  const [products, setProducts] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const { addToCart } = useStore();
  const navigate = useNavigate();

  React.useEffect(() => {
    Promise.all([
      fetch("/api/settings").then(res => res.json()),
      fetch("/api/products").then(res => res.json())
    ]).then(([s, p]) => {
      setSettings(s);
      setProducts(p);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const topSelling = products.slice(0, 4); // Simulate top selling
  const categories = Array.from(new Set(products.map(p => p.category)));

  const handleAddToCart = (p: any) => {
    addToCart(p);
    toast.success(`Added ${p.name} to cart!`);
  };

  const handleBuyNow = (p: any) => {
    addToCart(p);
    navigate("/checkout");
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center px-6 md:px-12 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent z-10" />
          <img 
            src="https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&q=80&w=2000" 
            alt="Hero SMI" 
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative z-20 max-w-3xl">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1 }}
          >
            <div className="inline-block px-3 py-1 bg-primary/20 border border-primary/30 rounded-full mb-6">
              <span className="text-primary text-[10px] font-black uppercase tracking-[0.3em]">Superior Modern Integrity</span>
            </div>
            <h1 className="text-6xl md:text-9xl font-black tracking-tightest leading-[0.9] mb-8 uppercase">
              {settings?.heroText?.split(".")[0] || "SMI"} <br />
              <span className="text-primary">{settings?.heroText?.split(".")[1] || "ELECTRO"}</span> <br />
              <span className="text-white italic">{settings?.heroText?.split(".")[2] || "HUB."}</span>
            </h1>
            <p className="text-lg text-white/50 mb-10 max-w-lg leading-relaxed font-medium">
              We empower your digital world with precision-engineered electronics. 
              Modern tech solutions driven by superior integrity and unparalleled performance.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/shop">
                <button className="bg-primary hover:bg-primary/90 text-black font-black py-5 px-10 rounded-full flex items-center space-x-3 transition-all transform hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(242,125,38,0.4)]">
                  <span>EXPLORE TECH</span>
                  <ArrowRight size={22} />
                </button>
              </Link>
              <Link to="/track">
                <button className="glass hover:bg-white/10 text-white font-bold py-5 px-10 rounded-full transition-all border border-white/10">
                  TRACK SHIPMENT
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
        
        {/* Floating Accent */}
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none hidden lg:block translate-y-20 translate-x-10">
           <Zap size={600} className="text-primary" />
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-10 bg-white/[0.02] border-y border-white/5">
        <div className="px-6 md:px-12 flex flex-wrap justify-center md:justify-between items-center gap-8 opacity-40 grayscale hover:grayscale-0 transition-all">
          <div className="flex items-center space-x-2 font-black italic text-xl tracking-tighter">
            <Cpu className="text-primary" /> <span>INTEL CORE</span>
          </div>
          <div className="flex items-center space-x-2 font-black italic text-xl tracking-tighter">
            <Globe className="text-primary" /> <span>NATIONWIDE</span>
          </div>
          <div className="flex items-center space-x-2 font-black italic text-xl tracking-tighter">
            <Zap className="text-primary" /> <span>ULTRA CHARGE</span>
          </div>
          <div className="flex items-center space-x-2 font-black italic text-xl tracking-tighter">
            <ShieldCheck className="text-primary" /> <span>VERIFIED PRO</span>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            { icon: <Zap />, title: "Superior Efficiency", desc: "Our products are selected for maximum performance and power integrity." },
            { icon: <Cpu />, title: "Modern Architecture", desc: "Stay ahead with the latest in electronic hardware and smart components." },
            { icon: <ShieldCheck />, title: "Total Integrity", desc: "Every transaction and product is backed by our SMI quality guarantee." },
          ].map((f, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="group"
            >
              <div className="mb-6 w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-black transition-all rotate-3 group-hover:rotate-0">
                {f.icon}
              </div>
              <h3 className="text-2xl font-black mb-4 tracking-tight uppercase italic">{f.title}</h3>
              <p className="text-white/40 leading-relaxed text-sm">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Top Selling Section */}
      <section className="py-24 px-6 md:px-12 bg-black/40">
        <div className="flex justify-between items-end mb-12">
          <div>
            <span className="text-primary text-[10px] font-black uppercase tracking-[0.4em] mb-4 block">Crowd Favorites</span>
            <h2 className="text-5xl font-black italic tracking-tighter leading-tight uppercase">
              TOP SELLING <br />
              <span className="text-white/20">RELEASES.</span>
            </h2>
          </div>
          <Link to="/shop">
             <button className="text-sm font-black uppercase tracking-widest border-b-2 border-primary pb-2 hover:text-primary transition-colors cursor-pointer">View All Hub Items</button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {topSelling.map((p) => (
            <motion.div
              key={p._id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-card group"
            >
              <div className="relative aspect-[4/5] rounded-t-2xl overflow-hidden bg-white/5">
                <img 
                  src={p.image} 
                  alt={p.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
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
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleBuyNow(p)}
                    disabled={p.stock <= 0}
                    className="flex-grow bg-white text-black text-[10px] font-black py-2 rounded-lg hover:bg-primary transition-all uppercase tracking-tighter disabled:opacity-50 disabled:grayscale"
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Categorized Products Display */}
      {categories.map((cat: any) => (
        <section key={cat} className="py-24 px-6 md:px-12 border-t border-white/5">
          <div className="mb-12">
            <span className="text-primary text-[10px] font-black uppercase tracking-[0.4em] mb-4 block">Browse by {cat}</span>
            <h2 className="text-4xl font-black italic tracking-tighter leading-tight uppercase">
              {cat} <span className="text-white/20">COLLECTION</span>
            </h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.filter(p => p.category === cat).slice(0, 4).map((p) => (
              <motion.div
                key={p._id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="glass-card group"
              >
                <div className="relative aspect-[4/5] rounded-t-2xl overflow-hidden bg-white/5">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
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
                    className="w-full bg-white text-black text-[10px] font-black py-2 rounded-lg hover:bg-primary transition-all uppercase tracking-tighter disabled:opacity-50"
                  >
                    Buy Now
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      ))}

      {/* Category Selection */}
      <section className="py-24 px-6 md:px-12 bg-black">
        <div className="mb-16">
          <span className="text-primary text-[10px] font-black uppercase tracking-[0.4em] mb-4 block">Our Inventories</span>
          <h2 className="text-5xl font-black italic tracking-tighter leading-tight uppercase">
            CHOOSE YOUR <br />
            <span className="text-white/20">EQUIPMENT.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { name: "COMPUTING", tagline: "Pro Workstations", img: "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&q=80&w=600" },
            { name: "SMART HOME", tagline: "Automate Life", img: "https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&q=80&w=600" },
            { name: "COMPONENTS", tagline: "Build The Future", img: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=600" },
            { name: "ACCESSORIES", tagline: "Perfect Pairing", img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600" },
          ].map((cat, i) => (
            <Link key={i} to={`/shop?category=${cat.name.toLowerCase().replace(" ", "")}`} className="group relative h-[450px] rounded-3xl overflow-hidden shadow-2xl">
              <img 
                src={cat.img} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 grayscale group-hover:grayscale-0 opacity-50 group-hover:opacity-100" 
                alt={cat.name}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-8">
                <span className="text-primary text-[10px] font-bold uppercase tracking-widest block mb-2">{cat.tagline}</span>
                <span className="text-3xl font-black italic tracking-tighter block uppercase mb-4">{cat.name}</span>
                <div className="w-10 h-1 bg-primary group-hover:w-full transition-all duration-500" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-6 md:px-12 text-center relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20">
           <div className="absolute inset-0 bg-primary/20 blur-[120px] rounded-full translate-y-1/2" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto">
          <h2 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase mb-2">READY TO HUB?</h2>
          <p className="text-lg text-white/50 mb-12 uppercase tracking-[0.2em] font-medium italic">Join the next generation of electronic excellence.</p>
          <Link to="/login">
            <button className="bg-white text-black font-black py-6 px-12 rounded-full hover:bg-primary transition-all uppercase tracking-tighter flex items-center mx-auto space-x-3 group text-xl">
              <span>CREATE ACCOUNT</span>
              <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
            </button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
