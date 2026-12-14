"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getSupabase, isSupabaseConfigured } from "./supabase";

export interface User { name: string; email: string }
interface Auth {
  user: User | null; loading: boolean; demo: boolean;
  login: (email: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
}
const Ctx = createContext<Auth | null>(null);
const KEY = "ims_demo_user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const sb = getSupabase();
    if (sb) {
      sb.auth.getSession().then(({ data }) => {
        const u = data.session?.user;
        setUser(u ? { name: (u.user_metadata?.name as string) || (u.email ?? "Pengguna").split("@")[0], email: u.email ?? "" } : null);
        setLoading(false);
      });
      const { data: sub } = sb.auth.onAuthStateChange((_e, s) => {
        const u = s?.user;
        setUser(u ? { name: (u.user_metadata?.name as string) || (u.email ?? "Pengguna").split("@")[0], email: u.email ?? "" } : null);
      });
      return () => sub.subscription.unsubscribe();
    }
    try { const s = localStorage.getItem(KEY); if (s) setUser(JSON.parse(s)); } catch {}
    setLoading(false);
  }, []);

  const login: Auth["login"] = async (email, password) => {
    const sb = getSupabase();
    if (sb) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      return error ? "Email atau kata sandi salah." : null;
    }
    const u = { name: email.split("@")[0] || "Admin", email };
    localStorage.setItem(KEY, JSON.stringify(u)); setUser(u); return null;
  };
  const logout = async () => {
    const sb = getSupabase();
    if (sb) await sb.auth.signOut(); else localStorage.removeItem(KEY);
    setUser(null);
  };
  return <Ctx.Provider value={{ user, loading, demo: !isSupabaseConfigured, login, logout }}>{children}</Ctx.Provider>;
}
export const useAuth = () => { const c = useContext(Ctx); if (!c) throw new Error("AuthProvider belum terpasang"); return c; };
