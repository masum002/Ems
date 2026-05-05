import React, { useState } from "react";
import { motion } from "motion/react";
import { useStore } from "../store/useStore";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { signInWithGoogle } from "../lib/firebase";

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { setUser } = useStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok) {
        if (isLogin) {
          setUser({ ...data.user, token: data.token });
          toast.success("Welcome back!");
          navigate(data.user.isAdmin ? "/admin" : "/");
        } else {
          toast.success("Account created! Please login.");
          setIsLogin(true);
        }
      } else {
        toast.error(data.error || "Authentication failed");
      }
    } catch (err) {
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const googleUser = await signInWithGoogle();
      if (googleUser && googleUser.email) {
        const res = await fetch("/api/auth/google-sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: googleUser.email }),
        });
        
        const data = await res.json();
        if (res.ok) {
          setUser({ ...data.user, token: data.token });
          toast.success("Logged in with Google!");
          navigate(data.user.isAdmin ? "/admin" : "/");
        } else {
          toast.error(data.error || "Google sync failed");
        }
      }
    } catch (error: any) {
      if (error.code !== "auth/popup-closed-by-user") {
        toast.error("Google authentication failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card w-full max-w-md p-8 md:p-12"
      >
        <div className="text-center mb-10">
          <h1 className="text-3xl font-black italic tracking-tighter uppercase mb-2">
            {isLogin ? "WELCOME BACK" : "JOIN THE CLUB"}
          </h1>
          <p className="text-white/40 text-sm">
            {isLogin ? "Sign in to manage your aesthetic orders" : "Register for a new LuxeCommerce account"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-primary">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
              <input 
                type="email" required placeholder="name@example.com" className="w-full pl-12"
                value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-primary">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
              <input 
                type={showPassword ? "text" : "password"} required placeholder="••••••••" className="w-full pl-12 pr-12"
                value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button 
            disabled={loading}
            className="w-full bg-white text-black font-black py-4 rounded-xl hover:bg-primary transition-all disabled:opacity-50 uppercase tracking-tighter flex items-center justify-center space-x-2"
          >
            <span>{loading ? "PROCESSING..." : isLogin ? "SIGN IN" : "CREATE ACCOUNT"}</span>
          </button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/5"></div>
            </div>
            <div className="relative flex justify-center text-[10px] items-center uppercase tracking-[0.2em] font-black text-white/20">
              <span className="bg-card-dark px-4">OR CONTINUE WITH</span>
            </div>
          </div>

          <button 
            type="button"
            disabled={loading}
            onClick={handleGoogleLogin}
            className="w-full glass text-white font-bold py-4 rounded-xl hover:bg-white/10 transition-all disabled:opacity-50 flex items-center justify-center space-x-3 group"
          >
            <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span className="uppercase tracking-tighter">Google Workspace</span>
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-white/5 text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm font-bold text-white/40 hover:text-primary transition-colors"
          >
            {isLogin ? "New here? Create an account" : "Already have an account? Sign in"}
          </button>
        </div>

        {isLogin && (
          <div className="mt-6 p-4 bg-primary/5 rounded-xl border border-primary/20 text-[10px] text-white/50 text-center uppercase tracking-widest leading-relaxed">
            System Admin: <span className="text-primary">mahfujar003@gmail.com</span>. Please use this email for administrative access.
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Login;
