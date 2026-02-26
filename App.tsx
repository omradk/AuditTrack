import React, { useState, useEffect } from 'react';
import { Company, DocStatus, DischargeType, getRequiredDocuments, CompanyStatus } from './types';
import { Dashboard } from './components/Dashboard';
import { CompanyDetail } from './components/CompanyDetail';
import { Analytics } from './components/Analytics';
import { LayoutGrid, BarChart3, LayoutDashboard, Loader2, Users } from 'lucide-react';
import { 
  auth, 
  onAuthStateChanged, 
  signInAnonymously,
  User, 
  subscribeToCompanies, 
  saveCompanyToFirebase, 
  deleteCompanyFromFirebase 
} from './services/firebase';

type ViewState = 'dashboard' | 'analytics';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');

  // 1. Auth Listener: Otomatik Anonim Giriş
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setAuthLoading(false);
      } else {
        // Kullanıcı yoksa anonim giriş dene
        signInAnonymously(auth).catch((error) => {
          console.error("Anonim giriş yapılamadı:", error);
          setAuthLoading(false);
        });
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. Data Listener: Kullanıcı giriş yapmışsa verileri Firestore'dan dinle
  useEffect(() => {
    if (!user) {
      setCompanies([]);
      return;
    }

    const unsubscribe = subscribeToCompanies((updatedCompanies) => {
      setCompanies(updatedCompanies);
    });

    return () => unsubscribe();
  }, [user]);

  // Yeni Firma Ekleme
  const handleAddCompany = async (name: string, email: string, auditId: string, openingDate: Date, deadlineDate: Date) => {
    const defaultType = DischargeType.INDIRECT_PRE;
    const defaultLowVolume = false;

    const newCompany: Company = {
      id: crypto.randomUUID(),
      auditId: auditId,
      name,
      email,
      dischargeType: defaultType,
      status: CompanyStatus.NO_DOCS,
      isLowVolume: defaultLowVolume,
      lastUpdated: new Date(),
      auditOpeningDate: openingDate,
      deadlineDate: deadlineDate,
      documents: getRequiredDocuments(defaultType, defaultLowVolume)
    };

    await saveCompanyToFirebase(newCompany);
  };

  // Firma Güncelleme
  const handleUpdateCompany = async (updatedCompany: Company) => {
    // Optimistic update: Update local state immediately so UI feels snappy
    setCompanies(prev => prev.map(c => c.id === updatedCompany.id ? updatedCompany : c));
    
    try {
      await saveCompanyToFirebase(updatedCompany);
    } catch (error) {
      console.error("Firma güncellenirken hata oluştu:", error);
      // Revert or handle error if needed - the onSnapshot listener will eventually sync back with server truth
    }
  };

  // Firma Silme
  const handleDeleteCompany = async (id: string) => {
    if (confirm('Bu firmayı silmek istediğinize emin misiniz? Bu işlem geri alınamaz.')) {
        await deleteCompanyFromFirebase(id);
        if (selectedCompanyId === id) setSelectedCompanyId(null);
    }
  };

  // Yükleniyor Ekranı
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FFC107] flex items-center justify-center">
        <div className="flex flex-col items-center">
          <Loader2 className="w-10 h-10 animate-spin text-slate-900 mb-4" />
          <p className="text-slate-800 font-semibold">Sisteme bağlanılıyor...</p>
        </div>
      </div>
    );
  }

  const selectedCompany = companies.find(c => c.id === selectedCompanyId);

  const renderContent = () => {
    if (selectedCompany) {
      return (
        <CompanyDetail 
          company={selectedCompany} 
          onUpdate={handleUpdateCompany}
          onBack={() => setSelectedCompanyId(null)}
        />
      );
    }
    
    if (currentView === 'analytics') {
      return <Analytics companies={companies} />;
    }

    return (
      <Dashboard 
        companies={companies} 
        onSelectCompany={(c) => setSelectedCompanyId(c.id)}
        onAddCompany={handleAddCompany}
        onDeleteCompany={handleDeleteCompany}
      />
    );
  };

  return (
    <div className="min-h-screen bg-[#FFC107] text-slate-900 font-sans pb-20">
        {/* Navigation Bar */}
        <nav className="bg-white/90 backdrop-blur-md border-b border-white/20 sticky top-0 z-30 transition-all shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center cursor-pointer group" onClick={() => { setSelectedCompanyId(null); setCurrentView('dashboard'); }}>
                        <div className="flex-shrink-0 flex items-center transition-transform group-hover:scale-105">
                            <div className="bg-slate-900 text-[#FFC107] p-2 rounded-xl shadow-lg mr-3">
                              <LayoutGrid className="w-5 h-5" />
                            </div>
                            <div>
                              <span className="font-bold text-xl tracking-tight text-slate-900">AuditTrack</span>
                              <span className="text-xs block text-slate-600 font-medium">Atıksu Denetim Sistemi</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* View Switcher */}
                        {!selectedCompany && (
                            <div className="flex items-center space-x-1 mr-2">
                                <button
                                    onClick={() => setCurrentView('dashboard')}
                                    className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                        currentView === 'dashboard' 
                                        ? 'bg-slate-900 text-white shadow-md' 
                                        : 'text-slate-600 hover:bg-slate-100'
                                    }`}
                                >
                                    <LayoutDashboard className="w-4 h-4 mr-2" />
                                    Panel
                                </button>
                                <button
                                    onClick={() => setCurrentView('analytics')}
                                    className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                        currentView === 'analytics' 
                                        ? 'bg-slate-900 text-white shadow-md' 
                                        : 'text-slate-600 hover:bg-slate-100'
                                    }`}
                                >
                                    <BarChart3 className="w-4 h-4 mr-2" />
                                    Analiz
                                </button>
                            </div>
                        )}

                        {/* User Area */}
                        <div className="flex items-center pl-4 border-l border-slate-200 gap-2">
                           <div className="flex items-center text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg text-xs font-medium">
                              <Users className="w-4 h-4 mr-1.5" />
                              {user?.isAnonymous ? 'Ortak Erişim' : user?.email || 'Kullanıcı'}
                           </div>
                        </div>
                    </div>
                </div>
            </div>
        </nav>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {renderContent()}
        </main>
    </div>
  );
};

export default App;