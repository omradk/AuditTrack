import React, { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, auth } from '../services/firebase';
import { Lock, Mail, LayoutGrid, Loader2, AlertCircle } from 'lucide-react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true); // Toggle between Login and Signup
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      console.error(err);
      let msg = "Bir hata oluştu.";
      
      // Firebase Error Code Handling
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        msg = "E-posta adresi veya şifre hatalı. Hesabınız yoksa lütfen 'Kayıt Ol' seçeneğini kullanın.";
      } else if (err.code === 'auth/email-already-in-use') {
        msg = "Bu e-posta adresi zaten kullanımda. Giriş yapmayı deneyin.";
      } else if (err.code === 'auth/weak-password') {
        msg = "Şifre çok zayıf. En az 6 karakter kullanın.";
      } else if (err.code === 'auth/invalid-email') {
        msg = "Geçersiz e-posta adresi formatı.";
      } else if (err.code === 'auth/too-many-requests') {
        msg = "Çok fazla başarısız deneme. Lütfen biraz bekleyin.";
      }
      
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFC107] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 px-8 py-10 text-center relative overflow-hidden">
           <div className="relative z-10">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-[#FFC107] rounded-2xl shadow-lg mb-4 text-slate-900">
                    <LayoutGrid className="w-8 h-8" />
                </div>
                <h1 className="text-2xl font-bold text-white tracking-tight">AuditTrack</h1>
                <p className="text-slate-400 text-sm mt-2 font-medium">Atıksu Denetim Yönetimi</p>
           </div>
           
           {/* Decorative circles */}
           <div className="absolute top-0 left-0 w-32 h-32 bg-white/5 rounded-full -translate-x-10 -translate-y-10 blur-xl"></div>
           <div className="absolute bottom-0 right-0 w-40 h-40 bg-indigo-500/20 rounded-full translate-x-10 translate-y-10 blur-xl"></div>
        </div>

        {/* Form */}
        <div className="p-8">
          <h2 className="text-xl font-bold text-slate-800 mb-6 text-center">
            {isLogin ? 'Oturum Aç' : 'Hesap Oluştur'}
          </h2>

          {error && (
            <div className="mb-6 p-3 bg-rose-50 border border-rose-100 rounded-lg flex items-start gap-3 text-rose-600 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">E-posta</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="email"
                  required
                  className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFC107] focus:bg-white transition-all font-medium"
                  placeholder="isim@sirket.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Şifre</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="password"
                  required
                  className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFC107] focus:bg-white transition-all font-medium"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold text-slate-900 bg-[#FFC107] hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-400 disabled:opacity-70 disabled:cursor-not-allowed transition-all mt-4"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isLogin ? 'Giriş Yap' : 'Kayıt Ol')}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => { setIsLogin(!isLogin); setError(null); }}
              className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
            >
              {isLogin ? (
                <>Hesabınız yok mu? <span className="text-indigo-600 font-bold">Kayıt Olun</span></>
              ) : (
                <>Zaten hesabınız var mı? <span className="text-indigo-600 font-bold">Giriş Yapın</span></>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};