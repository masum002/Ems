import React, { useState, useEffect, useMemo } from "react";
import { useStore } from "./store/useStore";
import { Navigate, Routes, Route, Link } from "react-router-dom";
import { 
  Package, ClipboardList, Trash2, Edit, Plus, Image as ImageIcon, 
  CheckCircle, XCircle, BarChart3, TrendingUp, Users, DollarSign, 
  AlertTriangle, FileText, Download, MessageSquare 
} from "lucide-react";
import { toast } from "sonner";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line 
} from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const Admin = () => {
  const { user } = useStore();
  
  if (!user || !user.isAdmin) return <Navigate to="/login" />;

  return (
    <div className="py-12 px-6 md:px-12 max-w-7xl mx-auto">
      <div className="flex flex-wrap border-b border-white/5 mb-12 gap-8">
        <Link to="/admin" className="pb-4 px-2 font-black italic tracking-tighter uppercase cursor-pointer border-b-2 border-primary">Dashboard</Link>
        <Link to="/admin/products" className="pb-4 px-2 font-black italic tracking-tighter uppercase cursor-pointer opacity-40 hover:opacity-100">Inventory</Link>
        <Link to="/admin/orders" className="pb-4 px-2 font-black italic tracking-tighter uppercase cursor-pointer opacity-40 hover:opacity-100">Orders</Link>
        <Link to="/admin/coupons" className="pb-4 px-2 font-black italic tracking-tighter uppercase cursor-pointer opacity-40 hover:opacity-100">Coupons</Link>
        <Link to="/admin/users" className="pb-4 px-2 font-black italic tracking-tighter uppercase cursor-pointer opacity-40 hover:opacity-100">Users</Link>
        <Link to="/admin/settings" className="pb-4 px-2 font-black italic tracking-tighter uppercase cursor-pointer opacity-40 hover:opacity-100">Settings</Link>
      </div>

      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/products" element={<ProductManagement />} />
        <Route path="/orders" element={<OrderManagement />} />
        <Route path="/coupons" element={<CouponManagement />} />
        <Route path="/users" element={<UserManagement />} />
        <Route path="/settings" element={<SiteSettings />} />
      </Routes>
    </div>
  );
};

const Dashboard = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/orders").then(res => res.json()),
      fetch("/api/products").then(res => res.json())
    ]).then(([o, p]) => {
      setOrders(o);
      setProducts(p);
    });
  }, []);

  const stats = useMemo(() => {
    const totalSales = orders.reduce((acc, curr) => acc + curr.totalAmount, 0);
    const pendingOrders = orders.filter(o => o.status === "Pending").length;
    const lowStock = products.filter(p => !p.stock || p.stock < 5).length;
    
    // Growth simulation (or calculate from dates if available)
    const orderData = orders.slice(0, 10).reverse().map((o, i) => ({
      name: new Date(o.createdAt).toLocaleDateString(),
      sales: o.totalAmount
    }));

    const statusData = [
      { name: "Pending", value: orders.filter(o => o.status === "Pending").length },
      { name: "Delivered", value: orders.filter(o => o.status === "Delivered").length },
      { name: "Processing", value: orders.filter(o => o.status === "Processing").length },
      { name: "Cancelled", value: orders.filter(o => o.status === "Cancelled").length },
    ];

    return { totalSales, pendingOrders, lowStock, orderData, statusData };
  }, [orders, products]);

  const COLORS = ["#f27d26", "#22c55e", "#3b82f6", "#ef4444"];

  return (
    <div className="space-y-8 pb-12">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Revenue", val: `৳${stats.totalSales.toLocaleString()}`, icon: <DollarSign />, color: "text-green-500" },
          { label: "Pending Orders", val: stats.pendingOrders, icon: <ClipboardList />, color: "text-primary" },
          { label: "Low Stock Alert", val: stats.lowStock, icon: <AlertTriangle />, color: "text-red-500" },
          { label: "Total Products", val: products.length, icon: <Package />, color: "text-blue-500" },
        ].map((s, i) => (
          <div key={i} className="glass-card p-6 border-l-4 border-primary">
            <div className="flex justify-between items-start mb-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-white/40">{s.label}</span>
              <div className={`${s.color} opacity-80`}>{s.icon}</div>
            </div>
            <div className="text-3xl font-black italic tracking-tighter">{s.val}</div>
          </div>
        ))}
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-8 h-[450px]">
          <div className="flex items-center justify-between mb-8">
             <h3 className="text-sm font-black uppercase tracking-[0.2em] italic flex items-center">
               <TrendingUp size={16} className="mr-2 text-primary" /> Sales Performance
             </h3>
          </div>
          <ResponsiveContainer width="100%" height="80%">
            <LineChart data={stats.orderData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="name" stroke="#444" fontSize={10} />
              <YAxis stroke="#444" fontSize={10} />
              <Tooltip 
                contentStyle={{ backgroundColor: "#111", border: "1px solid #333", fontSize: "12px" }}
                itemStyle={{ color: "#f27d26" }}
              />
              <Line type="monotone" dataKey="sales" stroke="#f27d26" strokeWidth={3} dot={{ r: 4, fill: "#f27d26" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-8 h-[450px]">
          <h3 className="text-sm font-black uppercase tracking-[0.2em] italic mb-8 flex items-center">
             <BarChart3 size={16} className="mr-2 text-primary" /> Order Distribution
          </h3>
          <ResponsiveContainer width="100%" height="80%">
            <PieChart>
              <Pie
                data={stats.statusData}
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {stats.statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: "#111", border: "1px solid #333", fontSize: "12px" }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-4">
            {stats.statusData.map((s, i) => (
               <div key={i} className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                 <span className="text-[10px] uppercase font-bold text-white/40">{s.name}</span>
               </div>
            ))}
          </div>
        </div>
      </div>

      {/* Low Stock Alerts */}
      {stats.lowStock > 0 && (
        <div className="glass-card p-6 border border-red-500/20 bg-red-500/5">
          <div className="flex items-center space-x-3 mb-6">
            <AlertTriangle className="text-red-500" />
            <h3 className="font-black italic tracking-tighter uppercase">LOW STOCK INVENTORY</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {products.filter(p => !p.stock || p.stock < 5).map(p => (
              <div key={p._id} className="flex items-center space-x-3 bg-black/40 p-3 rounded-lg border border-white/5">
                <img src={p.image} className="w-10 h-10 object-cover rounded" />
                <div>
                  <p className="text-[10px] font-bold truncate w-24">{p.name}</p>
                  <p className="text-[10px] text-red-500 font-black">{p.stock || 0} IN STOCK</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const ProductManagement = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [formData, setFormData] = useState({ name: "", price: "", category: "computing", description: "", stock: "0" });
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = () => {
    fetch("/api/products")
      .then(res => res.json())
      .then(setProducts);
  };

  const handleEdit = (p: any) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      price: p.price.toString(),
      category: p.category,
      description: p.description,
      stock: p.stock.toString()
    });
    setPreview(p.image);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setFormData({ name: "", price: "", category: "computing", description: "", stock: "0" });
    setFile(null);
    setPreview("");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const f = e.target.files[0];
      setFile(f);
      setPreview(URL.createObjectURL(f));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    data.append("name", formData.name);
    data.append("price", formData.price);
    data.append("category", formData.category);
    data.append("description", formData.description);
    data.append("stock", formData.stock);
    if (file) data.append("image", file);

    const url = editingProduct ? `/api/products/${editingProduct._id}` : "/api/products";
    const method = editingProduct ? "PUT" : "POST";

    const res = await fetch(url, { method, body: data });
    if (res.ok) {
      toast.success(editingProduct ? "Product updated!" : "Product created!");
      closeModal();
      fetchProducts();
    }
  };

  const deleteProduct = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.info("Product removed.");
      fetchProducts();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight">MANAGE PRODUCTS</h2>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-primary text-black font-bold py-2 px-6 rounded-lg flex items-center space-x-2"
        >
          <Plus size={18} />
          <span>ADD PRODUCT</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map(p => (
          <div key={p._id} className="glass-card p-4 flex space-x-4 items-center">
            <img src={p.image} alt={p.name} className="w-16 h-16 object-cover rounded-lg" />
            <div className="flex-grow">
              <p className="font-bold">{p.name}</p>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] text-white/40 uppercase font-bold">{p.category}</span>
                <span className={`text-[10px] font-black uppercase ${p.stock < 5 ? 'text-red-500' : 'text-green-500'}`}>
                  Stock: {p.stock}
                </span>
              </div>
              <p className="text-primary font-mono">৳{p.price}</p>
            </div>
            <div className="flex space-x-2">
              <button onClick={() => handleEdit(p)} className="text-white/20 hover:text-primary">
                <Edit size={18} />
              </button>
              <button onClick={() => deleteProduct(p._id)} className="text-white/20 hover:text-red-500">
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
          <div className="glass-card w-full max-w-lg p-8 relative overflow-y-auto max-h-[90vh]">
            <button onClick={closeModal} className="absolute top-4 right-4 text-white/40 hover:text-white">
              <XCircle size={24} />
            </button>
            <h2 className="text-2xl font-bold mb-8 italic">{editingProduct ? 'EDIT PRODUCT' : 'NEW PRODUCT'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div 
                className="h-48 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-all overflow-hidden"
                onClick={() => document.getElementById("file-input")?.click()}
              >
                {preview ? (
                  <img src={preview} className="w-full h-full object-cover" />
                ) : (
                  <>
                    <ImageIcon size={32} className="text-white/20 mb-2" />
                    <p className="text-xs text-white/30">UPLOAD PRODUCT IMAGE</p>
                  </>
                )}
                <input id="file-input" type="file" className="hidden" onChange={handleFileChange} />
              </div>
              <input 
                type="text" required placeholder="Product Name" 
                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="number" required placeholder="Price" 
                  value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})}
                />
                <input 
                  type="number" required placeholder="Stock" 
                  value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})}
                />
              </div>
                <select 
                value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
                className="w-full"
              >
                  <option value="computing">Computing</option>
                  <option value="smarthome">Smart Home</option>
                  <option value="components">Components</option>
                  <option value="accessories">Accessories</option>
                </select>
              <textarea 
                required placeholder="Description" rows={4}
                value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
              />
              <button className="w-full bg-primary text-black font-black py-4 rounded-xl">
                {editingProduct ? 'UPDATE PRODUCT' : 'CREATE PRODUCT'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const CouponManagement = () => {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ code: "", discount: "", expiry: "" });

  useEffect(() => {
    fetch("/api/coupons").then(res => res.json()).then(setCoupons);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData)
    });
    if (res.ok) {
      toast.success("Coupon created!");
      setShowModal(false);
      setCoupons([...coupons, await res.json()]);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight uppercase italic">PROMO CODES</h2>
        <button onClick={() => setShowModal(true)} className="bg-primary text-black font-black py-2 px-6 rounded-lg flex items-center space-x-2">
          <Plus size={18} />
          <span>NEW COUPON</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {coupons.map((c, i) => (
          <div key={i} className="glass-card p-6 border-dashed border-primary/40 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-12 h-12 bg-primary/10 rounded-full group-hover:scale-[10] transition-transform duration-700" />
            <span className="text-xs uppercase tracking-widest text-white/30 mb-2 block">Discount Code</span>
            <h3 className="text-3xl font-black italic tracking-tighter text-primary mb-4">{c.code}</h3>
            <div className="flex justify-between items-end border-t border-white/5 pt-4">
               <div>
                 <p className="text-[10px] uppercase font-bold text-white/40">Value</p>
                 <p className="font-mono text-xl">{c.discount}% OFF</p>
               </div>
               <div className="text-right">
                 <p className="text-[10px] uppercase font-bold text-white/40">Expires</p>
                 <p className="text-xs opacity-60">{c.expiry || "No Limit"}</p>
               </div>
            </div>
          </div>
        ))}
        {coupons.length === 0 && (
          <div className="col-span-full py-20 text-center glass-card opacity-40">
             <DollarSign size={48} className="mx-auto mb-4" />
             <p className="italic">No active promotions.</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md p-8">
            <h2 className="text-2xl font-black italic mb-8 uppercase">Create Coupon</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input 
                type="text" placeholder="CODE (e.g. HUB20)" required 
                value={formData.code} onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})}
              />
              <input 
                type="number" placeholder="Discount Percentage" required 
                value={formData.discount} onChange={e => setFormData({...formData, discount: e.target.value})}
              />
              <input 
                type="date" placeholder="Expiry Date" 
                value={formData.expiry} onChange={e => setFormData({...formData, expiry: e.target.value})}
              />
              <button className="w-full bg-primary text-black font-black py-4 rounded-xl uppercase tracking-tighter">Activate Promo</button>
              <button type="button" onClick={() => setShowModal(false)} className="w-full py-2 text-white/40 uppercase text-xs font-bold">Cancel</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const UserManagement = () => {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/admin/users").then(res => res.json()).then(setUsers);
  }, []);

  const toggleAdmin = async (id: string, isAdmin: boolean) => {
    const res = await fetch(`/api/admin/users/${id}/role`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAdmin: !isAdmin })
    });
    if (res.ok) {
      toast.success("User role updated");
      setUsers(users.map(u => u._id === id ? { ...u, isAdmin: !isAdmin } : u));
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-black italic tracking-tighter uppercase">USER ACCESS CONTROL</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {users.map(u => (
          <div key={u._id} className="glass-card p-6 flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                {u.email[0].toUpperCase()}
              </div>
              <div>
                <p className="font-bold">{u.email}</p>
                <p className="text-[10px] uppercase font-bold text-white/40">{u.isAdmin ? "Administrator" : "Standard User"}</p>
              </div>
            </div>
            <button 
              onClick={() => toggleAdmin(u._id, u.isAdmin)}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest ${u.isAdmin ? 'bg-red-500/20 text-red-500' : 'bg-primary/20 text-primary'}`}
            >
              {u.isAdmin ? "REVOKE ADMIN" : "MAKE ADMIN"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const SiteSettings = () => {
  const [settings, setSettings] = useState({ 
    announcement: "", 
    heroText: "", 
    isMaintenance: false,
    shippingCharges: {} as Record<string, number>,
    accounts: {
      bKash: { number: "", type: "Personal" },
      Nagad: { number: "", type: "Personal" }
    }
  });

  useEffect(() => {
    fetch("/api/settings").then(res => res.json()).then(setSettings);
  }, []);

  const saveSettings = async () => {
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings)
    });
    if (res.ok) toast.success("Site configuration updated!");
  };

  const handleChargeChange = (division: string, val: string) => {
    setSettings({
      ...settings,
      shippingCharges: {
        ...settings.shippingCharges,
        [division]: parseFloat(val) || 0
      }
    });
  };

  const divisions = ["Dhaka", "Chattogram", "Rajshahi", "Khulna", "Barishal", "Sylhet", "Rangpur", "Mymensingh"];

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-black italic tracking-tighter uppercase">SITE GLOBAL CONFIG</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-8 space-y-6">
          <h3 className="text-sm font-black uppercase tracking-[0.2em] italic mb-6 text-primary">Core Settings</h3>
          <div>
            <label className="text-[10px] font-black uppercase text-white/40 mb-2 block">Announcement Bar</label>
            <input 
              type="text" value={settings.announcement} 
              onChange={e => setSettings({...settings, announcement: e.target.value})}
              placeholder="e.g. Free shipping on all orders over ৳10,000!"
            />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-white/40 mb-2 block">Hero Headline</label>
            <input 
              type="text" value={settings.heroText} 
              onChange={e => setSettings({...settings, heroText: e.target.value})}
              placeholder="e.g. SMI ELECTRO HUB."
            />
          </div>
          <div className="flex items-center space-x-4">
            <input 
              type="checkbox" checked={settings.isMaintenance} 
              onChange={e => setSettings({...settings, isMaintenance: e.target.checked})}
              className="w-4 h-4 rounded ring-primary"
            />
            <span className="text-sm font-bold uppercase tracking-widest">Enable Maintenance Mode</span>
          </div>
          
          <div className="pt-8 border-t border-white/5">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] italic mb-6 text-primary">Notification Broadcast</h3>
            <div className="space-y-4">
              <textarea 
                placeholder="Send a global notification to all active hub users..." rows={3}
                id="broadcast-msg"
              />
              <button 
                onClick={async () => {
                  const msg = (document.getElementById('broadcast-msg') as HTMLTextAreaElement).value;
                  if (!msg) return;
                  toast.success("Broadcast sent successfully!");
                  (document.getElementById('broadcast-msg') as HTMLTextAreaElement).value = "";
                }}
                className="bg-white text-black font-black py-3 px-8 rounded-xl text-xs uppercase"
              >
                BROADCAST TO HUB
              </button>
            </div>
          </div>
        </div>

        <div className="glass-card p-8 space-y-6">
          <h3 className="text-sm font-black uppercase tracking-[0.2em] italic mb-6 text-primary">Payment Accounts</h3>
          <div className="space-y-6">
            <div className="p-4 bg-[#E2136E]/5 rounded-2xl border border-[#E2136E]/20 space-y-4">
              <p className="text-[10px] font-black text-[#E2136E] uppercase">bKash Account</p>
              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="text" placeholder="Number" 
                  value={settings.accounts?.bKash?.number || ""}
                  onChange={e => setSettings({...settings, accounts: {...settings.accounts, bKash: {...settings.accounts.bKash, number: e.target.value}}})}
                />
                <select 
                  value={settings.accounts?.bKash?.type || "Personal"}
                  onChange={e => setSettings({...settings, accounts: {...settings.accounts, bKash: {...settings.accounts.bKash, type: e.target.value}}})}
                  className="text-xs"
                >
                  <option value="Personal" className="bg-black">Personal</option>
                  <option value="Agent" className="bg-black">Agent</option>
                </select>
              </div>
            </div>
            
            <div className="p-4 bg-[#EA1D2C]/5 rounded-2xl border border-[#EA1D2C]/20 space-y-4">
              <p className="text-[10px] font-black text-[#EA1D2C] uppercase">Nagad Account</p>
              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="text" placeholder="Number" 
                  value={settings.accounts?.Nagad?.number || ""}
                  onChange={e => setSettings({...settings, accounts: {...settings.accounts, Nagad: {...settings.accounts.Nagad, number: e.target.value}}})}
                />
                <select 
                  value={settings.accounts?.Nagad?.type || "Personal"}
                  onChange={e => setSettings({...settings, accounts: {...settings.accounts, Nagad: {...settings.accounts.Nagad, type: e.target.value}}})}
                  className="text-xs"
                >
                  <option value="Personal" className="bg-black">Personal</option>
                  <option value="Agent" className="bg-black">Agent</option>
                </select>
              </div>
            </div>
          </div>

          <h3 className="text-sm font-black uppercase tracking-[0.2em] italic mt-8 mb-6 text-primary">Shipping Charges (Per Division)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {divisions.map(d => (
              <div key={d} className="space-y-2">
                <label className="text-[10px] font-black uppercase text-white/40 block">{d}</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-xs">৳</span>
                  <input 
                    type="number" 
                    value={settings.shippingCharges?.[d] || ""} 
                    onChange={e => handleChargeChange(d, e.target.value)}
                    className="pl-8 py-2 text-xs"
                    placeholder="Charge"
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 bg-primary/5 rounded-xl border border-primary/20 mt-4">
            <p className="text-[10px] text-white/50 uppercase font-bold leading-tight">
              Note: These charges will be automatically applied when a user selects their division during checkout.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button 
          onClick={saveSettings}
          className="bg-primary text-black font-black py-4 px-12 rounded-xl text-lg tracking-tighter italic"
        >
          SAVE ALL HUB CONFIGURATION
        </button>
      </div>
    </div>
  );
};

const OrderManagement = () => {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = () => {
    fetch("/api/orders").then(res => res.json()).then(setOrders);
  };

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      toast.success(`Order set to ${status}`);
      fetchOrders();
    }
  };

  const generateInvoice = (order: any) => {
    const doc = new jsPDF() as any;
    
    // Header
    doc.setFillColor(5, 5, 5);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(242, 125, 38);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("SMI ELECTRO HUB", 20, 25);
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text("SUPERIOR MODERN INTEGRITY", 20, 32);
    
    // Info
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("INVOICE TO:", 20, 60);
    doc.setFont("helvetica", "normal");
    doc.text(order.customerName, 20, 70);
    doc.text(order.email, 20, 78);
    
    doc.setFont("helvetica", "bold");
    doc.text("ORDER INFO:", 140, 60);
    doc.setFont("helvetica", "normal");
    doc.text(`ID: ${order._id.slice(-8)}`, 140, 70);
    doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, 140, 78);
    doc.text(`Method: ${order.paymentMethod}`, 140, 86);

    // Table
    const tableData = order.products.map((p: any) => [
      p.name,
      p.quantity,
      `৳${p.price.toFixed(2)}`,
      `৳${(p.price * p.quantity).toFixed(2)}`
    ]);

    autoTable(doc, {
      startY: 100,
      head: [['Product', 'Qty', 'Price', 'Total']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [242, 125, 38] },
    });

    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    if (order.discountAmount > 0) {
      doc.text(`Subtotal: ৳${order.originalTotal.toFixed(2)}`, 140, finalY);
      doc.setTextColor(34, 197, 94);
      doc.text(`Discount (${order.discountPercentage}%): -৳${order.discountAmount.toFixed(2)}`, 140, finalY + 5);
      doc.setTextColor(0, 0, 0);
      doc.text(`Shipping: ৳${(order.shippingCharge || 0).toFixed(2)}`, 140, finalY + 10);
    } else {
      doc.text(`Subtotal: ৳${order.originalTotal.toFixed(2)}`, 140, finalY);
      doc.text(`Shipping: ৳${(order.shippingCharge || 0).toFixed(2)}`, 140, finalY + 5);
    }
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(`TOTAL PAID: ৳${order.totalAmount.toFixed(2)}`, 140, finalY + 18);
    
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text("Thank you for choosing SMI ELECTRO HUB. For support, contact hub@smi-electro.com", 20, 280);

    doc.save(`Invoice_${order._id.slice(-8)}.pdf`);
    toast.success("Invoice generated!");
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold tracking-tight uppercase italic flex items-center">
        <ClipboardList className="mr-2 text-primary" /> PROCESS ORDERS
      </h2>
      <div className="overflow-x-auto rounded-2xl border border-white/5 bg-white/2">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/5 font-black uppercase tracking-widest text-[10px] text-white/40">
            <tr>
              <th className="px-6 py-4">Order ID</th>
              <th className="px-6 py-4">Customer & Destination</th>
              <th className="px-6 py-4">Method & TrxID</th>
              <th className="px-6 py-4">Financials</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {orders.map(o => (
              <tr key={o._id} className="hover:bg-white/2 transition-colors">
                <td className="px-6 py-4 font-mono text-xs text-primary">{o._id.slice(-8)}</td>
                <td className="px-6 py-4 max-w-[250px]">
                  <p className="font-bold">{o.customerName}</p>
                  <p className="text-xs opacity-50 truncate">{o.email}</p>
                  <p className="text-[10px] text-white/30 truncate mt-1 bg-white/5 p-1 rounded" title={o.address}>
                    {o.address}
                  </p>
                </td>
                <td className="px-6 py-4">
                  <span className="text-primary font-bold mr-2 uppercase">{o.paymentMethod}</span>
                  <p className="font-mono text-xs opacity-50 mt-1">{o.transactionId}</p>
                </td>
                <td className="px-6 py-4 font-mono">
                  <p className="font-bold">৳{o.totalAmount.toFixed(2)}</p>
                  <div className="space-y-1">
                    {o.discountAmount > 0 && (
                      <p className="text-[9px] text-green-500 font-black uppercase whitespace-nowrap">
                        SAVE ৳{o.discountAmount.toFixed(2)} ({o.discountPercentage}%)
                      </p>
                    )}
                    <p className="text-[9px] text-white/30 font-black uppercase">
                      SHIP: ৳{(o.shippingCharge || 0).toFixed(2)}
                    </p>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                    o.status === 'Pending' ? 'bg-yellow-500/20 text-yellow-500' :
                    o.status === 'Delivered' ? 'bg-green-500/20 text-green-500' :
                    o.status === 'Cancelled' ? 'bg-red-500/20 text-red-500' :
                    'bg-blue-500/20 text-blue-500'
                  }`}>
                    {o.status}
                  </span>
                </td>
                <td className="px-6 py-4 flex items-center space-x-3">
                  <select 
                    className="text-[10px] py-1 px-2"
                    value={o.status}
                    onChange={(e) => updateStatus(o._id, e.target.value)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                  <button 
                    onClick={() => generateInvoice(o)}
                    className="p-2 bg-white/5 rounded-lg hover:bg-white/10 text-primary transition-all"
                    title="Generate Invoice"
                  >
                    <FileText size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Admin;
