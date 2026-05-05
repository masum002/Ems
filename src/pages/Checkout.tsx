import React, { useState } from "react";
import { motion } from "motion/react";
import { CreditCard, Smartphone, CheckCircle2, ChevronRight } from "lucide-react";
import { useStore } from "../store/useStore";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const Checkout = () => {
  const { cart, clearCart, user } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<"bKash" | "Nagad">("bKash");
  const [settings, setSettings] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: user?.email || "",
    division: "",
    district: "",
    upazila: "",
    houseRoad: "",
    transactionId: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [shippingCharge, setShippingCharge] = useState(0);

  React.useEffect(() => {
    fetch("/api/settings")
      .then(res => res.json())
      .then(setSettings);
  }, []);

  React.useEffect(() => {
    if (formData.division && settings?.shippingCharges?.[formData.division] !== undefined) {
      setShippingCharge(settings.shippingCharges[formData.division]);
    }
  }, [formData.division, settings]);

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discountAmount = total * (discount / 100);
  const finalTotal = (total - discountAmount) + shippingCharge;

  const applyCoupon = async () => {
    try {
      const res = await fetch("/api/coupons");
      const coupons = await res.json();
      const found = coupons.find((c: any) => c.code === coupon.toUpperCase());
      
      if (found) {
        setDiscount(found.discount);
        toast.success(`${found.discount}% Discount Applied!`);
      } else {
        toast.error("Invalid coupon code");
      }
    } catch {
      toast.error("Failed to verify coupon");
    }
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.division || !formData.district || !formData.upazila || !formData.houseRoad) {
      return toast.error("Please fill all shipping details");
    }
    setStep(2);
    window.scrollTo(0, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.transactionId) return toast.error("Transaction ID is required");
    
    setIsSubmitting(true);
    const fullAddress = `${formData.houseRoad}, ${formData.upazila}, ${formData.district}, ${formData.division}`;
    
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: formData.name,
          email: formData.email || user?.email,
          products: cart.map(item => ({
            productId: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity
          })),
          totalAmount: finalTotal,
          originalTotal: total,
          discountAmount: discountAmount,
          discountPercentage: discount,
          shippingCharge: shippingCharge,
          paymentMethod,
          transactionId: formData.transactionId,
          address: fullAddress,
          detailedAddress: {
            division: formData.division,
            district: formData.district,
            upazila: formData.upazila,
            houseRoad: formData.houseRoad
          }
        }),
      });

      if (res.ok) {
        const order = await res.json();
        toast.success("Order placed successfully!");
        clearCart();
        navigate(`/track/${order._id}`);
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || "Failed to place order.");
      }
    } catch (err) {
      toast.error("An error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) return null;

  const currentAccount = settings?.accounts?.[paymentMethod] || { number: "017XXXXXXXX", type: "Personal" };

  return (
    <div className="py-12 px-6 md:px-12 max-w-4xl mx-auto">
      {/* Progress Bar */}
      <div className="flex items-center justify-center space-x-4 mb-16">
        <div className={`flex items-center space-x-2 ${step === 1 ? 'text-primary' : 'text-white/20'}`}>
          <span className={`w-8 h-8 rounded-full flex items-center justify-center font-black italic border-2 ${step === 1 ? 'border-primary' : 'border-white/10'}`}>01</span>
          <span className="text-[10px] font-black uppercase tracking-widest italic">Hub Info</span>
        </div>
        <div className="w-12 h-[1px] bg-white/10" />
        <div className={`flex items-center space-x-2 ${step === 2 ? 'text-primary' : 'text-white/20'}`}>
          <span className={`w-8 h-8 rounded-full flex items-center justify-center font-black italic border-2 ${step === 2 ? 'border-primary' : 'border-white/10'}`}>02</span>
          <span className="text-[10px] font-black uppercase tracking-widest italic">Verification</span>
        </div>
      </div>

      <div className="space-y-12">
        {step === 1 ? (
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-12">
            <h1 className="text-4xl font-black italic tracking-tighter uppercase text-center md:text-left">HUB DESTINATION</h1>
            
            <form onSubmit={handleNextStep} className="space-y-8">
              <div className="glass-card p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Receiver Name</label>
                    <input 
                      type="text" required placeholder="Full Name" 
                      value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Email Address</label>
                    <input 
                      type="email" required placeholder="Email for tracking" 
                      value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Division</label>
                    <select 
                      required
                      value={formData.division} 
                      onChange={e => setFormData({...formData, division: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary outline-none"
                    >
                      <option value="" disabled className="bg-black">Select Division</option>
                      {["Dhaka", "Chattogram", "Rajshahi", "Khulna", "Barishal", "Sylhet", "Rangpur", "Mymensingh"].map(d => (
                        <option key={d} value={d} className="bg-black">{d}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">District</label>
                    <input 
                      type="text" required placeholder="e.g. Dhaka" 
                      value={formData.district} onChange={e => setFormData({...formData, district: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Upazila / Area</label>
                    <input 
                      type="text" required placeholder="e.g. Dhanmondi" 
                      value={formData.upazila} onChange={e => setFormData({...formData, upazila: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40">House No. / Road No. / Detailed Address</label>
                  <textarea 
                    placeholder="Provide exact location details for fast delivery" required rows={3}
                    value={formData.houseRoad} onChange={e => setFormData({...formData, houseRoad: e.target.value})}
                  />
                </div>
              </div>

              {/* Order Review Snippet */}
              <div className="glass-card p-8 space-y-6">
                <h2 className="text-xl font-bold italic tracking-tighter uppercase text-white/30">Order Selection</h2>
                <div className="space-y-4 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                  {cart.map(item => (
                    <div key={item.id} className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/5">
                      <div className="flex items-center space-x-4">
                        <img src={item.image} alt={item.name} className="w-12 h-12 rounded-xl object-cover" />
                        <div>
                          <p className="font-bold text-xs">{item.name}</p>
                          <p className="text-white/40 text-[8px] uppercase font-black">QTY: {item.quantity}</p>
                        </div>
                      </div>
                      <span className="font-mono text-primary text-xs font-bold">৳{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row gap-6 items-end justify-between">
                  <div className="w-full md:w-64 relative">
                    <input 
                      type="text" placeholder="PROMO CODE?" 
                      value={coupon} onChange={e => setCoupon(e.target.value)}
                      className="w-full pl-6 pr-20 uppercase font-black italic tracking-tighter text-xs"
                    />
                    <button 
                      onClick={applyCoupon} 
                      type="button" 
                      className="absolute right-1 top-1 bottom-1 bg-primary text-black px-3 rounded-lg text-[8px] font-black uppercase"
                    >
                      APPLY
                    </button>
                  </div>
                  <div className="w-full md:w-64 space-y-1">
                    <div className="flex justify-between text-[10px] text-white/40 uppercase font-bold">
                      <span>Subtotal</span>
                      <span>৳{total.toFixed(2)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-[10px] text-green-500 font-black uppercase">
                        <span>-{discount}% Promo</span>
                        <span>-৳{discountAmount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[10px] text-white/40 uppercase font-bold">
                      <span>Shipping</span>
                      <span className={shippingCharge > 0 ? "text-white" : "text-primary italic"}>
                        {shippingCharge > 0 ? `৳${shippingCharge.toFixed(2)}` : "FREE"}
                      </span>
                    </div>
                    <div className="flex justify-between text-2xl font-black italic pt-2 border-t border-white/10 uppercase tracking-tighter text-primary">
                      <span>Total</span>
                      <span>৳{finalTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <button className="w-full bg-white text-black font-black py-5 rounded-2xl flex items-center justify-center space-x-3 hover:scale-[1.01] transition-all uppercase tracking-tighter italic">
                <span>Continue to Verification</span>
                <ChevronRight size={20} />
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-12">
            <h1 className="text-4xl font-black italic tracking-tighter uppercase text-center md:text-left">PAYMENT VERIFICATION</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="glass-card p-8 space-y-6">
                  <p className="text-[10px] text-white/40 uppercase font-black tracking-widest text-center">Select Hub Wallet</p>
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => setPaymentMethod("bKash")}
                      className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center space-y-3 ${paymentMethod === 'bKash' ? 'border-[#E2136E] bg-[#E2136E]/10' : 'border-white/5 bg-white/2 hover:border-white/20'}`}
                    >
                      <div className="w-12 h-12 rounded-full bg-[#E2136E] flex items-center justify-center text-white font-bold italic shadow-[0_0_20px_rgba(226,19,110,0.3)]">bk</div>
                      <span className="text-[10px] font-black uppercase tracking-widest">bKash</span>
                    </button>
                    <button 
                      onClick={() => setPaymentMethod("Nagad")}
                      className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center space-y-3 ${paymentMethod === 'Nagad' ? 'border-[#EA1D2C] bg-[#EA1D2C]/10' : 'border-white/5 bg-white/2 hover:border-white/20'}`}
                    >
                      <div className="w-12 h-12 rounded-full bg-[#EA1D2C] flex items-center justify-center text-white font-bold italic shadow-[0_0_20px_rgba(234,29,44,0.3)]">ng</div>
                      <span className="text-[10px] font-black uppercase tracking-widest">Nagad</span>
                    </button>
                  </div>

                  <div className={`p-6 rounded-2xl border border-white/5 text-center space-y-2 transition-colors ${paymentMethod === 'bKash' ? 'bg-[#E2136E]/5' : 'bg-[#EA1D2C]/5'}`}>
                    <p className="text-[10px] text-primary font-black uppercase tracking-tighter">Send Total Amount to Hub Wallet</p>
                    <p className="text-3xl font-black italic tracking-widest font-mono">{currentAccount.number}</p>
                    <div className="flex items-center justify-center space-x-2">
                       <span className="px-2 py-0.5 bg-white/10 rounded text-[8px] font-black uppercase">{paymentMethod}</span>
                       <span className="px-2 py-0.5 bg-primary/20 text-primary rounded text-[8px] font-black uppercase">{currentAccount.type}</span>
                    </div>
                  </div>
                </div>

                <div className="glass-card p-8 space-y-4">
                  <h3 className="text-[10px] font-black uppercase text-primary italic">Rapid Payment Rule:</h3>
                  <div className="space-y-3 text-[10px] font-bold text-white/40 uppercase leading-relaxed font-mono">
                    <p>1. Dial *247# or open mobile app</p>
                    <p>2. Select "{currentAccount.type === 'Agent' ? 'Cash Out' : 'Send Money'}"</p>
                    <p>3. Enter wallet: {currentAccount.number}</p>
                    <p>4. Amount: <span className="text-white">৳{finalTotal.toFixed(2)}</span></p>
                    <p>5. Paste TrxID below to finalize</p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <form onSubmit={handleSubmit} className="glass-card p-8 space-y-8 h-full flex flex-col">
                  <div className="flex-grow space-y-6">
                    <h2 className="text-xl font-bold italic tracking-tighter uppercase text-white/30 text-center">Hub Receipt</h2>
                    
                    <div className="bg-black/40 p-6 rounded-2xl border border-white/5 space-y-3 font-mono">
                      <div className="flex justify-between text-[10px] text-white/30 truncate">
                         <span>DESTINATION:</span>
                         <span className="text-white text-right">{formData.upazila}, {formData.district}</span>
                      </div>
                      <div className="flex justify-between text-[10px] text-white/30">
                         <span>WALLET:</span>
                         <span className="text-primary">{paymentMethod} ({currentAccount.type})</span>
                      </div>
                      <div className="pt-3 border-t border-white/5 flex justify-between text-lg font-black text-white italic">
                         <span className="text-[10px] uppercase text-white/30 mt-1">AMOUNT DUE:</span>
                         <span>৳{finalTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-4">
                      <label className="text-[10px] font-black uppercase tracking-widest text-primary text-center block">Enter Mobile Transaction ID</label>
                      <input 
                        type="text" required placeholder="e.g. 9B28X7..." 
                        className="w-full font-mono text-primary bg-white/5 uppercase text-center py-4 text-xl tracking-widest border-primary/20"
                        value={formData.transactionId} onChange={e => setFormData({...formData, transactionId: e.target.value.toUpperCase()})}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <button 
                      disabled={isSubmitting}
                      className="w-full bg-primary text-black font-black py-6 rounded-2xl flex items-center justify-center space-x-3 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 text-xl tracking-tighter italic"
                    >
                      <span>{isSubmitting ? "SYNCING..." : "FINALIZE HUB ORDER"}</span>
                      {!isSubmitting && <CheckCircle2 size={24} />}
                    </button>
                    <button 
                      type="button"
                      onClick={() => setStep(1)}
                      className="w-full text-[10px] font-black uppercase text-white/20 hover:text-white transition-colors"
                    >
                      Back to Ship Details
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Checkout;
