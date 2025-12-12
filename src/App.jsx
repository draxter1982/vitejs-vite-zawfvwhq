import React, { useState, useEffect } from 'react';
// IMPORT STANDARD (Berfungsi dengan package.json yang anda ada)
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously, onAuthStateChanged } from "firebase/auth";
import { getFirestore, collection, addDoc, deleteDoc, doc, onSnapshot } from "firebase/firestore";

// =================================================================================
// KONFIGURASI FIREBASE
// =================================================================================
const firebaseConfig = {
  apiKey: "AIzaSyDwxX32stYhMtB7A6r9vzTEsByW_P8QJ04",
  authDomain: "koperasi-sdara.firebaseapp.com",
  projectId: "koperasi-sdara",
  storageBucket: "koperasi-sdara.firebasestorage.app",
  messagingSenderId: "498304409752",
  appId: "1:498304409752:web:7314c9e808812555b930ed"
};

// Inisialisasi App dengan kawalan ralat
let app, auth, db;
try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (error) {
  console.error("Ralat Inisialisasi Firebase:", error);
}

const appId = (typeof __app_id !== 'undefined') ? __app_id : 'koperasi_v1';

// =================================================================================
// KOMPONEN IKON (SVG) - Tiada dependency luar diperlukan
// =================================================================================
const Icon = ({ path, className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>{path}</svg>
);

const Icons = {
  Dashboard: (props) => <Icon {...props} path={<><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></>} />,
  Plus: (props) => <Icon {...props} path={<><circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/></>} />,
  LogOut: (props) => <Icon {...props} path={<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></>} />,
  Wallet: (props) => <Icon {...props} path={<><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></>} />,
  Building: (props) => <Icon {...props} path={<><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></>} />,
  FileText: (props) => <Icon {...props} path={<><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></>} />,
  Trash: (props) => <Icon {...props} path={<><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></>} />,
  Save: (props) => <Icon {...props} path={<><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></>} />,
  Download: (props) => <Icon {...props} path={<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></>} />,
  Chart: (props) => <Icon {...props} path={<><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></>} />,
  Loader: (props) => <Icon {...props} className={`${props.className} animate-spin`} path={<><path d="M21 12a9 9 0 1 1-6.219-8.56"/></>} />,
  Alert: (props) => <Icon {...props} path={<><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></>} />,
  Link: (props) => <Icon {...props} path={<><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></>} />,
  Settings: (props) => <Icon {...props} path={<><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.35a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></>} />
};

export default function KoperasiApp() {
  // --- STATE ---
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [isAppLoggedIn, setIsAppLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [notification, setNotification] = useState(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [transactions, setTransactions] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Default close on mobile
  
  const [formData, setFormData] = useState({
    date: new Date().toISOString().slice(0, 10), // Default hari ini
    item: '',
    unit: '',
    category: 'Kokurikulum',
    amount: ''
  });

  // --- AUTH & DATA ---
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (!auth) throw new Error("Firebase tidak dapat diinisialisasi.");
        await signInAnonymously(auth);
      } catch (err) {
        console.error("Ralat Auth:", err);
        let errorTitle = "Ralat Sambungan", errorMessage = err.message;
        
        if (err.code === 'auth/configuration-not-found') {
          errorTitle = "Tetapan Diperlukan";
          errorMessage = "Sila aktifkan 'Anonymous Sign-in' di Firebase Console.";
        } else if (err.code === 'auth/api-key-not-valid. Please pass a valid API key.') {
          errorTitle = "API Key Tidak Sah";
          errorMessage = "Sila semak semula API Key.";
        }

        setAuthError({ title: errorTitle, message: errorMessage, code: err.code || 'unknown' });
        setIsLoading(false);
      }
    };
    
    initAuth();
    
    if (auth) {
      return onAuthStateChanged(auth, (u) => {
        if (u) { setFirebaseUser(u); setAuthError(null); }
        setIsLoading(false);
      });
    } else { setIsLoading(false); }
  }, []);

  useEffect(() => {
    if (!firebaseUser || !db) return;
    const colRef = collection(db, 'artifacts', appId, 'public', 'data', 'transaksi');
    return onSnapshot(colRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      data.sort((a, b) => new Date(b.date) - new Date(a.date)); // Susun ikut tarikh
      setTransactions(data);
    }, (error) => {
      if (error.code === 'permission-denied') showNotification("Tiada kebenaran membaca data.", "error");
    });
  }, [firebaseUser]);

  // --- ACTIONS ---
  const showNotification = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (username === 'admin' && password === '1234') {
      setIsAppLoggedIn(true);
      showNotification("Selamat datang ke Sistem Koperasi!");
    } else {
      showNotification("Nama pengguna atau kata laluan salah.", "error");
    }
  };

  const handleLogout = () => {
    setIsAppLoggedIn(false); setUsername(''); setPassword(''); setActiveTab('dashboard');
  };

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.date || !formData.item || !formData.amount) {
      showNotification("Sila isi semua maklumat penting.", "error");
      return;
    }
    if (!firebaseUser) return showNotification("Sistem terputus dari database.", "error");

    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'transaksi'), {
        ...formData,
        amount: parseFloat(formData.amount),
        createdAt: new Date().toISOString(),
        createdBy: username
      });
      setFormData({ date: new Date().toISOString().slice(0, 10), item: '', unit: '', category: 'Kokurikulum', amount: '' });
      showNotification("Data berjaya disimpan!", "success");
      setActiveTab('list');
    } catch (err) {
      showNotification("Ralat menyimpan data.", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Padam rekod ini?")) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'transaksi', id));
      showNotification("Rekod dipadam.", "success");
    } catch (err) {
      showNotification("Gagal memadam.", "error");
    }
  };

  const handleExportData = () => {
    const blob = new Blob([JSON.stringify(transactions, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `Backup_${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    showNotification("Data dimuat turun.", "success");
  };

  // --- CALCULATIONS ---
  const totalSumbangan = transactions.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  const categories = ['Kokurikulum', 'Derma', 'Keceriaan', 'Aset', 'Pengurusan', 'Keraian'];
  const categoryTotals = categories.map(cat => ({
    name: cat,
    total: transactions.filter(t => t.category === cat).reduce((acc, curr) => acc + (curr.amount || 0), 0)
  }));
  const maxTotal = Math.max(...categoryTotals.map(c => c.total), 1);

  // --- RENDER ---

  // Skrin Ralat Auth
  if (authError) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 font-sans">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-lg w-full text-center border border-red-100">
        <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
          <Icons.Settings className="w-10 h-10 text-red-500" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{authError.title}</h2>
        <p className="text-gray-500 mb-6">{authError.message}</p>
        <a href={`https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/providers`} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center w-full bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 transition shadow-lg hover:shadow-red-200">
          Baiki di Firebase Console <Icons.Link className="w-4 h-4 ml-2" />
        </a>
      </div>
    </div>
  );

  // Skrin Loading
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center">
        <Icons.Loader className="w-12 h-12 animate-spin text-blue-600 mb-4" />
        <p className="text-slate-500 font-medium animate-pulse">Menyambung ke Awan...</p>
      </div>
    </div>
  );

  // Skrin Login
  if (!isAppLoggedIn) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4 font-sans">
      {notification && (
        <div className={`absolute top-6 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-full shadow-xl text-white text-sm font-bold flex items-center gap-2 animate-bounce ${notification.type === 'error' ? 'bg-red-500' : 'bg-green-500'}`}>
          {notification.type === 'error' ? <Icons.Alert className="w-4 h-4"/> : <div className="w-2 h-2 bg-white rounded-full"/>}
          {notification.msg}
        </div>
      )}
      <div className="bg-white p-10 rounded-3xl shadow-2xl w-full max-w-md border border-slate-100">
        <div className="text-center mb-8">
          <div className="bg-blue-600 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-200">
            <Icons.Building className="text-white w-10 h-10" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Sistem Koperasi</h2>
          <p className="text-slate-500 mt-2 font-medium">Log masuk pentadbir</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Nama Pengguna</label>
            <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Kata Laluan</label>
            <input type="password" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="1234" />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-300 transform hover:-translate-y-0.5">
            Log Masuk Sistem
          </button>
        </form>
      </div>
    </div>
  );

  // Skrin Utama (Dashboard)
  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden">
      {/* Toast */}
      {notification && (
        <div className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-xl shadow-2xl text-white font-semibold flex items-center gap-3 transition-all transform ${notification.type === 'error' ? 'bg-red-500' : 'bg-emerald-500'}`}>
          {notification.type === 'error' ? <Icons.Alert className="w-5 h-5"/> : <div className="w-2 h-2 bg-white rounded-full"/>}
          {notification.msg}
        </div>
      )}

      {/* Sidebar Desktop */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:block shadow-2xl`}>
        <div className="flex flex-col h-full">
          <div className="p-8 border-b border-slate-800">
            <div className="flex items-center gap-3 text-blue-400 mb-1">
              <Icons.Building className="w-8 h-8" />
              <span className="font-bold text-xl tracking-tight text-white">KoperasiAdmin</span>
            </div>
            <p className="text-xs text-slate-500 pl-11">Sistem Pengurusan Dana</p>
          </div>
          
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {[
              { id: 'dashboard', icon: <Icons.Dashboard size={20} />, label: 'Rumusan Utama' },
              { id: 'entry', icon: <Icons.Plus size={20} />, label: 'Rekod Baru' },
              { id: 'list', icon: <Icons.FileText size={20} />, label: 'Sejarah Transaksi' },
            ].map((menu) => (
              <button 
                key={menu.id}
                onClick={() => { setActiveTab(menu.id); if(window.innerWidth < 1024) setIsSidebarOpen(false); }}
                className={`flex items-center gap-3 w-full p-4 rounded-xl transition-all duration-200 font-medium ${activeTab === menu.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50 translate-x-2' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                {menu.icon}
                <span>{menu.label}</span>
              </button>
            ))}
          </nav>
          
          <div className="p-4 border-t border-slate-800 space-y-2 bg-slate-900/50">
             <button onClick={handleExportData} className="flex items-center gap-3 text-emerald-400 hover:bg-slate-800 w-full p-3 rounded-lg transition-colors font-medium text-sm">
              <Icons.Download size={18} /> Eksport Data
            </button>
            <button onClick={handleLogout} className="flex items-center gap-3 text-red-400 hover:bg-slate-800 w-full p-3 rounded-lg transition-colors font-medium text-sm">
              <Icons.LogOut size={18} /> Log Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay Mobile */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setIsSidebarOpen(false)}></div>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 relative">
        {/* Header Mobile */}
        <div className="lg:hidden bg-white p-4 shadow-sm flex items-center justify-between z-20">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
            <Icons.Dashboard className="w-6 h-6" />
          </button>
          <span className="font-bold text-slate-800">Sistem Koperasi</span>
          <div className="w-10"></div>
        </div>

        <div className="flex-1 overflow-auto p-4 lg:p-10 scroll-smooth">
          <div className="max-w-6xl mx-auto space-y-8">
            
            {/* VIEW: DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div className="space-y-8 animate-fade-in">
                <header className="flex justify-between items-end pb-2 border-b border-slate-200">
                  <div>
                    <h2 className="text-3xl font-extrabold text-slate-800">Dashboard Kewangan</h2>
                    <p className="text-slate-500 mt-1">Ringkasan dana dan perbelanjaan terkini.</p>
                  </div>
                  <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-semibold">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                    Online
                  </div>
                </header>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Card 1 */}
                  <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-6 rounded-2xl shadow-xl shadow-blue-200 text-white relative overflow-hidden group">
                    <div className="absolute right-0 top-0 opacity-10 transform translate-x-2 -translate-y-2 group-hover:scale-110 transition-transform duration-500">
                      <Icons.Wallet size={120} />
                    </div>
                    <p className="text-blue-100 font-medium mb-1">Jumlah Keseluruhan</p>
                    <h3 className="text-4xl font-bold tracking-tight">RM {totalSumbangan.toLocaleString(undefined, {minimumFractionDigits: 2})}</h3>
                    <div className="mt-4 inline-flex items-center bg-white/20 px-3 py-1 rounded-lg text-sm backdrop-blur-sm">
                      <span className="font-medium">+ Terkini</span>
                    </div>
                  </div>

                  {/* Card 2 */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div>
                      <p className="text-slate-500 font-medium mb-1 uppercase text-xs tracking-wider">Bilangan Transaksi</p>
                      <h3 className="text-3xl font-bold text-slate-800">{transactions.length}</h3>
                    </div>
                    <div className="mt-4 flex items-center text-slate-400 text-sm">
                      <Icons.FileText size={16} className="mr-2" /> Rekod disimpan
                    </div>
                  </div>

                  {/* Card 3 */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div>
                      <p className="text-slate-500 font-medium mb-1 uppercase text-xs tracking-wider">Kategori Aktif</p>
                      <h3 className="text-3xl font-bold text-slate-800">
                        {categoryTotals.sort((a,b) => b.total - a.total)[0]?.name || '-'}
                      </h3>
                    </div>
                    <div className="mt-4 flex items-center text-slate-400 text-sm">
                      <Icons.Chart size={16} className="mr-2" /> Tabung paling tinggi
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Analysis Bar */}
                  <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                    <h3 className="text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
                      <Icons.Chart className="text-blue-600" /> Analisis Tabung
                    </h3>
                    <div className="space-y-6">
                      {categoryTotals.map(cat => (
                        <div key={cat.name} className="group">
                          <div className="flex justify-between text-sm mb-2 font-medium">
                            <span className="text-slate-600 group-hover:text-blue-600 transition-colors">{cat.name}</span>
                            <span className="text-slate-900">RM {cat.total.toLocaleString()}</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                            <div 
                              className="bg-blue-600 h-3 rounded-full transition-all duration-1000 ease-out group-hover:bg-blue-500 relative" 
                              style={{ width: `${(cat.total / maxTotal) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick Table */}
                  <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
                    <h3 className="text-xl font-bold mb-6 text-slate-800">Perincian Pantas</h3>
                    <div className="flex-1 overflow-auto pr-2">
                      <table className="w-full">
                        <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wider sticky top-0">
                          <tr>
                            <th className="p-3 text-left rounded-l-lg">Tabung</th>
                            <th className="p-3 text-right rounded-r-lg">Jumlah (RM)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {categoryTotals.map((cat) => (
                            <tr key={cat.name} className="hover:bg-slate-50 transition-colors">
                              <td className="p-4 font-medium text-slate-700">{cat.name}</td>
                              <td className="p-4 text-right font-bold text-slate-900">{cat.total.toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW: ENTRY FORM */}
            {activeTab === 'entry' && (
              <div className="max-w-2xl mx-auto animate-fade-in">
                <div className="bg-white p-8 md:p-10 rounded-3xl shadow-xl shadow-slate-200 border border-slate-100">
                  <div className="mb-8 flex items-center gap-4 border-b border-slate-100 pb-6">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                      <Icons.Plus size={32} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-slate-800">Rekod Transaksi Baru</h2>
                      <p className="text-slate-500 text-sm">Masukkan butiran sumbangan di bawah.</p>
                    </div>
                  </div>
                  
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700">Tarikh</label>
                        <input type="date" required name="date" value={formData.date} onChange={handleInputChange} className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700">Jumlah (RM)</label>
                        <div className="relative">
                          <span className="absolute left-4 top-3.5 text-slate-400 font-bold">RM</span>
                          <input type="number" required step="0.01" name="amount" value={formData.amount} onChange={handleInputChange} className="w-full p-3 pl-12 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono font-medium" placeholder="0.00" />
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Kategori Tabung</label>
                      <div className="relative">
                        <select name="category" value={formData.category} onChange={handleInputChange} className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none appearance-none transition-all cursor-pointer">
                          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                        <div className="absolute right-4 top-4 pointer-events-none text-slate-500">
                          <svg width="12" height="8" viewBox="0 0 12 8" fill="none"><path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Unit Memohon</label>
                      <input type="text" required name="unit" value={formData.unit} onChange={handleInputChange} className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" placeholder="Contoh: Kelab Guru" />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Perkara / Tujuan</label>
                      <textarea required name="item" value={formData.item} onChange={handleInputChange} rows="3" className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none" placeholder="Tujuan sumbangan..." />
                    </div>

                    <div className="pt-4">
                      <button type="submit" className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-200 transform hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-2">
                        <Icons.Save size={24} /> Simpan Rekod
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* VIEW: LIST */}
            {activeTab === 'list' && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-fade-in flex flex-col h-[calc(100vh-140px)]">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">Sejarah Transaksi</h2>
                    <p className="text-slate-500 text-sm mt-1">Senarai lengkap rekod keluar masuk.</p>
                  </div>
                  <span className="px-4 py-1 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-600 shadow-sm">
                    {transactions.length} Rekod
                  </span>
                </div>
                
                <div className="overflow-auto flex-1">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-bold sticky top-0 z-10 shadow-sm">
                      <tr>
                        <th className="p-5 w-32">Tarikh</th>
                        <th className="p-5">Butiran</th>
                        <th className="p-5 text-center">Unit</th>
                        <th className="p-5 text-right">Jumlah</th>
                        <th className="p-5 text-center w-20">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {transactions.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="p-12 text-center text-slate-400 flex flex-col items-center justify-center">
                            <Icons.FileText size={48} className="mb-4 opacity-20" />
                            Tiada rekod dijumpai. Sila tambah rekod baru.
                          </td>
                        </tr>
                      ) : (
                        transactions.map((t) => (
                          <tr key={t.id} className="hover:bg-blue-50/30 transition-colors group">
                            <td className="p-5 text-sm text-slate-600 font-mono whitespace-nowrap align-top">{t.date}</td>
                            <td className="p-5 align-top">
                              <span className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-slate-100 text-slate-600 mb-2 border border-slate-200">
                                {t.category}
                              </span>
                              <p className="text-slate-800 font-semibold">{t.item}</p>
                              <p className="text-xs text-slate-400 mt-1">Oleh: {t.createdBy || 'Admin'}</p>
                            </td>
                            <td className="p-5 text-sm text-center text-slate-600 align-top">
                              <span className="bg-slate-100 px-3 py-1 rounded-full text-xs font-medium">{t.unit}</span>
                            </td>
                            <td className="p-5 text-right align-top">
                              <span className="font-bold text-slate-800 text-lg tracking-tight">RM {t.amount ? t.amount.toFixed(2) : '0.00'}</span>
                            </td>
                            <td className="p-5 text-center align-top">
                              <button 
                                onClick={() => handleDelete(t.id)} 
                                className="text-slate-300 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                                title="Padam Rekod"
                              >
                                <Icons.Trash size={18} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}