import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, LogOut, LayoutDashboard, Search, User } from "lucide-react";
import { useStore } from "../../store/useStore";

export const Navigation = () => {
  const { cart, user, setUser } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    setUser(null);
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b border-white/5 py-4 px-6 md:px-12 flex justify-between items-center">
      <Link to="/" className="text-2xl font-bold tracking-tighter text-primary">
        SMI<span className="text-white"> ELECTRO HUB</span>
      </Link>

      <div className="hidden md:flex space-x-8 text-sm font-medium uppercase tracking-widest opacity-70 hover:opacity-100">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <Link to="/shop" className="hover:text-primary transition-colors">Shop</Link>
        <Link to="/track" className="hover:text-primary transition-colors">Track</Link>
      </div>

      <div className="flex items-center space-x-6">
        <Link to="/cart" className="relative p-2 hover:bg-white/5 rounded-full transition-all">
          <ShoppingCart size={20} />
          {cart.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-primary text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
              {cart.reduce((acc, item) => acc + item.quantity, 0)}
            </span>
          )}
        </Link>
        
        {user ? (
          <div className="flex items-center space-x-4">
            <Link to="/profile" className="p-2 hover:bg-white/5 rounded-full transition-all">
              <User size={20} />
            </Link>
            {user.isAdmin && (
              <Link to="/admin" className="p-2 hover:bg-white/5 rounded-full transition-all text-primary">
                <LayoutDashboard size={20} />
              </Link>
            )}
            <button onClick={handleLogout} className="p-2 hover:bg-white/5 rounded-full transition-all text-red-500">
              <LogOut size={20} />
            </button>
          </div>
        ) : (
          <Link to="/login" className="p-2 hover:bg-white/5 rounded-full transition-all">
            <User size={20} />
          </Link>
        )}
      </div>
    </nav>
  );
};
