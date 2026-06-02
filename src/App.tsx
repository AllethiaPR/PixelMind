import React, { useState, useEffect, useRef } from 'react';
import JSZip from 'jszip';
import {
  Wand2,
  LayoutDashboard,
  Image as ImageIcon,
  Heart,
  Palette,
  Layers,
  Maximize2,
  GitBranch,
  History as HistoryIcon,
  BarChart3,
  FileText,
  User,
  CreditCard,
  Settings as SettingsIcon,
  LogOut,
  Share2,
  Download,
  Copy,
  RotateCcw,
  Plus,
  Search,
  Bell,
  SlidersHorizontal,
  AlertTriangle,
  Trash2,
  Camera,
  Check,
  ExternalLink,
  Lock,
  Sparkles,
  HelpCircle,
  TrendingDown,
  X,
  Languages,
  CheckCheck,
  Sliders,
  Scaling,
  Upload
} from 'lucide-react';

import { ActiveView, GeneratedImage, PromptTemplate, VisualStyle, GenerationHistoryItem } from './types';
import { VISUAL_STYLES, PROMPTS_LIBRARY, MOCK_SAMPLES } from './data';

export default function App() {
  // --- Active Tab ---
  const [activeTab, setActiveTab] = useState<ActiveView>('generate');
  const [selectedFileCode, setSelectedFileCode] = useState<'html' | 'css' | 'js'>('html');
  
  // --- Responsive States ---
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // --- API Key State ---
  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem('pixelmind_api_key') || '';
  });
  const [inputKey, setInputKey] = useState<string>('');

  // --- Image Generator States ---
  const [prompt, setPrompt] = useState<string>('');
  const [negativePrompt, setNegativePrompt] = useState<string>('');
  const [selectedStyle, setSelectedStyle] = useState<string>('Photorealistic');
  const [selectedRatio, setSelectedRatio] = useState<string>('1:1');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isZipping, setIsZipping] = useState<boolean>(false);
  const [generatedResult, setGeneratedResult] = useState<GeneratedImage | null>(null);
  const [loadingPhase, setLoadingPhase] = useState<string>('');

  // --- Collection States ---
  const [savedImages, setSavedImages] = useState<GeneratedImage[]>(() => {
    const local = localStorage.getItem('pixelmind_gallery');
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        return [];
      }
    }
    // Default initial gallery samples for a striking and rich layout from start.
    const initialSamples: GeneratedImage[] = MOCK_SAMPLES.map((s, index) => ({
      id: s.id,
      url: s.url,
      prompt: s.prompt,
      style: s.style,
      ratio: s.ratio,
      createdTime: new Date(Date.now() - index * 600000).toLocaleString('id-ID'),
      isFavorite: index % 2 === 0,
      resolution: '1024x1024'
    }));
    localStorage.setItem('pixelmind_gallery', JSON.stringify(initialSamples));
    return initialSamples;
  });

  const [totalGenerated, setTotalGenerated] = useState<number>(() => {
    return Number(localStorage.getItem('pixelmind_total_generated')) || MOCK_SAMPLES.length;
  });

  const [history, setHistory] = useState<GenerationHistoryItem[]>(() => {
    const local = localStorage.getItem('pixelmind_history');
    if (local) {
      try { return JSON.parse(local); } catch (e) { return []; }
    }
    // Pre-populate some history items
    const sampleHistory: GenerationHistoryItem[] = [
      { id: 'h1', prompt: 'Digital painting of a mysterious sorcerer under stellar skies', status: 'success', time: '2026-06-02 10:10' },
      { id: 'h2', prompt: 'Cyberpunk motorcycle parked inside an abandoned hangar', status: 'success', time: '2026-06-02 09:45' },
      { id: 'h3', prompt: 'Hyperrealistic profile of a robotic tiger with jade lights', status: 'success', time: '2026-06-02 08:30' }
    ];
    return sampleHistory;
  });

  // --- Batch Generate States ---
  const [batchPrompts, setBatchPrompts] = useState<string[]>(['', '', '', '']);
  const [batchResults, setBatchResults] = useState<{ url: string; prompt: string; style: string; ratio: string; status: string }[]>([]);
  const [isBatchGenerating, setIsBatchGenerating] = useState<boolean>(false);

  // --- Upscaler States ---
  const [upscaleImage, setUpscaleImage] = useState<string | null>(MOCK_SAMPLES[0].url);
  const [upscaleFactor, setUpscaleFactor] = useState<string>('4x');
  const [isUpscaling, setIsUpscaling] = useState<boolean>(false);
  const [upscaledResult, setUpscaledResult] = useState<string | null>(null);
  const [sliderPosition, setSliderPosition] = useState<number>(50);

  // --- Variations States ---
  const [variationBaseImage, setVariationBaseImage] = useState<string | null>(MOCK_SAMPLES[1].url);
  const [variationPrompt, setVariationPrompt] = useState<string>('');
  const [variationResults, setVariationResults] = useState<string[]>([]);
  const [isVariating, setIsVariating] = useState<boolean>(false);

  // --- Filter Category for Prompts Library ---
  const [promptCategory, setPromptCategory] = useState<'All' | 'Sci-Fi' | 'Nature' | 'Characters' | 'Architectural' | 'Abstract'>('All');

  // --- Profil States ---
  const [profileName, setProfileName] = useState<string>(() => localStorage.getItem('pixelmind_profile_name') || 'Pengguna Pro');
  const [profileRole, setProfileRole] = useState<string>(() => localStorage.getItem('pixelmind_profile_role') || 'Creative Director');
  const [profileEmail, setProfileEmail] = useState<string>(() => localStorage.getItem('pixelmind_profile_email') || 'user@pixelmind.studio');
  const [autoSaveEnabled, setAutoSaveEnabled] = useState<boolean>(true);

  // --- Visual Detailed Modal (Gallery Zoom) ---
  const [zoomImage, setZoomImage] = useState<GeneratedImage | null>(null);

  // --- Toast HUD ---
  const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'info' | 'error' }>({
    show: false,
    message: '',
    type: 'success'
  });

  // --- Effect: Save states to localStorage on change ---
  useEffect(() => {
    localStorage.setItem('pixelmind_gallery', JSON.stringify(savedImages));
  }, [savedImages]);

  useEffect(() => {
    localStorage.setItem('pixelmind_total_generated', String(totalGenerated));
  }, [totalGenerated]);

  useEffect(() => {
    localStorage.setItem('pixelmind_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('pixelmind_api_key', apiKey);
  }, [apiKey]);

  // --- Toast trigger helper ---
  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  // --- Handle Save custom API Key ---
  const handleSaveApiKey = (keyToSave?: string) => {
    const key = (keyToSave || inputKey).trim();
    if (!key) {
      showToast('API key tidak boleh kosong!', 'error');
      return;
    }
    setApiKey(key);
    setInputKey('');
    showToast('Gemini API Key tersimpan dengan sukses!', 'success');
  };

  const handleClearApiKey = () => {
    setApiKey('');
    localStorage.removeItem('pixelmind_api_key');
    showToast('Gemini API Key dihapus.', 'info');
  };

  // --- Append Prompt Word Shortcut ---
  const handleAddTag = (tag: string) => {
    setPrompt(prev => {
      const clean = prev.trim();
      if (!clean) return tag;
      if (clean.endsWith(',')) return `${clean} ${tag}`;
      return `${clean}, ${tag}`;
    });
    showToast(`Kata kunci "${tag}" ditambahkan!`, 'info');
  };

  // --- Core Image Generator ---
  const handleGenerateImage = async () => {
    if (!prompt.trim()) {
      showToast('Harap isi deskripsi prompt terlebih dahulu!', 'error');
      return;
    }

    setIsGenerating(true);
    setGeneratedResult(null);

    // Dynamic loading status simulation
    const phases = [
      'Menganalisis prompt & gaya...',
      'Merumuskan vektor noise...',
      'Menerapkan komposisi visual...',
      'Menyempurnakan detail tekstur...',
      'Hampir selesai...'
    ];
    
    let phaseIndex = 0;
    setLoadingPhase(phases[0]);
    const phaseInterval = setInterval(() => {
      if (phaseIndex < phases.length - 1) {
        phaseIndex++;
        setLoadingPhase(phases[phaseIndex]);
      }
    }, 1500);

    try {
      // Call our backend server API proxy
      const headers: HeadersInit = {
        'Content-Type': 'application/json'
      };
      
      // If we have a local key saved, inject it securely in header
      if (apiKey) {
        headers['x-gemini-key'] = apiKey;
      }

      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          prompt: prompt,
          ratio: selectedRatio,
          style: selectedStyle,
          negativePrompt: negativePrompt
        })
      });

      const data = await response.json();

      clearInterval(phaseInterval);

      if (!response.ok) {
        throw new Error(data.error || 'Terjadi kesalahan sistem.');
      }

      const newImage: GeneratedImage = {
        id: 'img_' + Date.now(),
        url: data.imageUrl,
        prompt: prompt,
        negativePrompt: negativePrompt,
        style: selectedStyle,
        ratio: selectedRatio,
        createdTime: new Date().toLocaleString('id-ID'),
        isFavorite: false,
        resolution: selectedRatio === '1:1' ? '1024x1024' : selectedRatio === '16:9' ? '1024x576' : '576x1024'
      };

      setGeneratedResult(newImage);
      setTotalGenerated(prev => prev + 1);

      // Add to session/history log
      const logItem: GenerationHistoryItem = {
        id: 'h_' + Date.now(),
        prompt: prompt,
        status: 'success',
        time: new Date().toLocaleString('id-ID')
      };
      setHistory(prev => [logItem, ...prev]);

      // Automatically add to Gallery if Auto-Save is checked
      if (autoSaveEnabled) {
        setSavedImages(prev => [newImage, ...prev]);
        showToast('Gambar sukses dibuat & disimpan otomatis ke Galeri!', 'success');
      } else {
        showToast('Gambar sukses dibuat!', 'success');
      }

    } catch (err: any) {
      clearInterval(phaseInterval);
      console.error(err);
      
      const logItem: GenerationHistoryItem = {
        id: 'h_' + Date.now(),
        prompt: prompt,
        status: 'failed',
        time: new Date().toLocaleString('id-ID'),
        error: err.message
      };
      setHistory(prev => [logItem, ...prev]);
      
      showToast(err.message || 'Gagal generate gambar.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  // --- Batch Generate Runner ---
  const handleBatchGenerate = async () => {
    const activePrompts = batchPrompts.filter(p => p.trim() !== '');
    if (activePrompts.length === 0) {
      showToast('Harap isi setidaknya satu prompt di daftar batch!', 'error');
      return;
    }

    setIsBatchGenerating(true);
    setBatchResults([]);
    showToast('Memulai antrean batch generate...', 'info');

    const results: typeof batchResults = [];

    for (let i = 0; i < activePrompts.length; i++) {
      const p = activePrompts[i];
      try {
        const headers: HeadersInit = { 'Content-Type': 'application/json' };
        if (apiKey) headers['x-gemini-key'] = apiKey;

        const response = await fetch('/api/generate-image', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            prompt: p,
            ratio: '1:1',
            style: 'Digital Art',
            negativePrompt: 'blurry, lowres'
          })
        });

        const data = await response.json();
        
        if (response.ok) {
          const newImg: GeneratedImage = {
            id: 'batch_img_' + Date.now() + '_' + i,
            url: data.imageUrl,
            prompt: p,
            style: 'Digital Art',
            ratio: '1:1',
            createdTime: new Date().toLocaleString('id-ID'),
            isFavorite: false,
            resolution: '1024x1024'
          };
          setSavedImages(prev => [newImg, ...prev]);
          results.push({ url: data.imageUrl, prompt: p, style: 'Digital Art', ratio: '1:1', status: 'Success' });
        } else {
          results.push({ url: '', prompt: p, style: 'Digital Art', ratio: '1:1', status: `Error: ${data.error}` });
        }
      } catch (err: any) {
        results.push({ url: '', prompt: p, style: 'Digital Art', ratio: '1:1', status: `Failed: ${err.message}` });
      }
      setBatchResults([...results]);
    }

    setTotalGenerated(prev => prev + activePrompts.length);
    setIsBatchGenerating(false);
    showToast('Selesai memproses antrean batch!', 'success');
  };

  // --- Image Upscaling Simulation ---
  const handleUpscale = () => {
    if (!upscaleImage) {
      showToast('Pilih gambar yang ingin di-upscale!', 'error');
      return;
    }
    setIsUpscaling(true);
    setTimeout(() => {
      // Return high fidelity simulation
      setUpscaledResult(upscaleImage);
      setIsUpscaling(false);
      showToast(`Gambar sukses di-upscale ke resolusi 4K (${upscaleFactor})!`, 'success');
    }, 2500);
  };

  // --- Image Variations Simulation ---
  const handleVariations = () => {
    if (!variationBaseImage) {
      showToast('Silahkan pilih gambar dasar!', 'error');
      return;
    }
    if (!variationPrompt.trim()) {
      showToast('Spesifikasikan perubahan yang diinginkan!', 'error');
      return;
    }

    setIsVariating(true);
    setTimeout(() => {
      // Simulate generative variation by returning another polished Unsplash image
      const samples = [
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=600',
      ];
      const randomUrl = samples[Math.floor(Math.random() * samples.length)];
      setVariationResults([randomUrl, ...variationResults]);
      setIsVariating(false);
      showToast('Variasi karya baru berhasil diciptakan!', 'success');
    }, 3000);
  };

  // --- Toggle Favorite Action ---
  const handleToggleFavorite = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSavedImages(prev =>
      prev.map(img => (img.id === id ? { ...img, isFavorite: !img.isFavorite } : img))
    );
    showToast('Status favorit diperbarui.', 'info');
  };

  // --- Save generated image manually ---
  const handleSaveGeneratedManually = () => {
    if (!generatedResult) return;
    const isExist = savedImages.find(img => img.id === generatedResult.id);
    if (isExist) {
      showToast('Gambar sudah tersimpan di Galeri.', 'info');
      return;
    }
    setSavedImages(prev => [generatedResult, ...prev]);
    showToast('Tersimpan di Galeri!', 'success');
  };

  // --- Deletion Gallery item ---
  const handleDeleteImage = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSavedImages(prev => prev.filter(img => img.id !== id));
    showToast('Gambar terhapus dari Galeri.', 'info');
  };

  const handleClearGallery = () => {
    setSavedImages([]);
    showToast('Seluruh Galeri dibersihkan!', 'info');
  };

  // --- Copy Clipboard Prompt ---
  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Prompt disalin ke clipboard!', 'success');
  };

  // --- Share WhatsApp Action ---
  const handleShareWhatsApp = (imgUrl: string, promptText: string) => {
    const defaultMsg = `Lihat gambar AI menakjubkan yang saya ciptakan di PixelMind AI Studio!\n` +
      `Prompt: "${promptText}"\n` +
      `Foto: ${imgUrl || 'Disimpan lokal'}\n` +
      `Silakan hubungi kami untuk informasi lebih lanjut.`;
    const waUrl = `https://wa.me/6282214104274?text=${encodeURIComponent(defaultMsg)}`;
    window.open(waUrl, '_blank');
  };

  // --- Download file triggers ---
  const handleDownloadImage = (base64Url: string, name: string = 'pixelmind_generation.png', e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const link = document.createElement('a');
      link.href = base64Url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Pengunduhan file dimulai!', 'success');
    } catch (e) {
      showToast('Pengunduhan gagal. Muat ulang browser dan ulangi.', 'error');
    }
  };

  // --- Download all favorites as ZIP ---
  const handleDownloadAllFavorites = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const favorites = savedImages.filter(img => img.isFavorite);
    if (favorites.length === 0) {
      showToast('Tidak ada gambar favorit untuk diunduh! Bintangi beberapa gambar terlebih dahulu.', 'error');
      return;
    }

    try {
      setIsZipping(true);
      showToast('Sedang menyiapkan gambar & mengompresi ke file ZIP...', 'info');

      const zip = new JSZip();
      let count = 0;

      for (let i = 0; i < favorites.length; i++) {
        const img = favorites[i];
        const url = img.url;
        const cleanPrompt = img.prompt ? img.prompt.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 30) : '';
        const filename = `pixelmind_${img.id || i}${cleanPrompt ? '_' + cleanPrompt : ''}.png`;

        if (url.startsWith('data:')) {
          const commaIdx = url.indexOf(',');
          if (commaIdx !== -1) {
            const base64Data = url.substring(commaIdx + 1);
            zip.file(filename, base64Data, { base64: true });
            count++;
          }
        } else if (url.startsWith('http')) {
          try {
            const res = await fetch(url);
            const blob = await res.blob();
            zip.file(filename, blob);
            count++;
          } catch (err) {
            console.error('Gagal memproses gambar:', url, err);
          }
        }
      }

      if (count > 0) {
        const content = await zip.generateAsync({ type: 'blob' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(content);
        link.download = `pixelmind_favorites_${Date.now()}.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast(`Selesai! Berhasil mengunduh ${count} gambar dalam file ZIP.`, 'success');
      } else {
        showToast('Tidak ada gambar valid yang berhasil diunduh.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Gagal memproses file zip.', 'error');
    } finally {
      setIsZipping(false);
    }
  };

  // --- Navigation sidebar button click ---
  const handleNavClick = (tab: ActiveView) => {
    setActiveTab(tab);
    setSidebarOpen(false); // Close mobile sliding workspace
  };

  // --- Search Filtering ---
  const filteredGallery = savedImages.filter(img =>
    img.prompt.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (img.style || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const favoritedGallery = savedImages.filter(img =>
    img.isFavorite && (
      img.prompt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (img.style || '').toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  // --- Library Prompts Filter ---
  const filteredPrompts = promptCategory === 'All'
    ? PROMPTS_LIBRARY
    : PROMPTS_LIBRARY.filter(p => p.category === promptCategory);

  return (
    <div className="flex flex-col min-h-screen bg-bg text-gray-100 font-sans antialiased">
      
      {/* --- HEADER --- */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-bg2/85 backdrop-blur-xl border-b border-border flex items-center justify-between px-4 z-40">
        
        {/* Left Section */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(prev => !sidebarOpen)}
            className="p-2 text-gray-400 hover:text-white transition rounded-lg hover:bg-bg3 md:hidden"
            title="Menu"
            id="toggleMenuMobile"
          >
            <SlidersHorizontal className="h-5 w-5" />
          </button>
          
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent-purple to-cyan-500 flex items-center justify-center font-mono font-bold text-white text-lg tracking-wider">
              PM
            </div>
            <div>
              <h1 className="text-base font-bold leading-none tracking-tight font-mono">
                Pixel<span className="text-accent-purple-light">Mind</span>
              </h1>
              <p className="text-[10px] text-gray-500 font-mono tracking-wider">AI Image Generator Studio</p>
            </div>
          </div>
        </div>

        {/* Center Section: Search Filter */}
        <div className="hidden md:flex items-center max-w-sm w-full relative">
          <Search className="h-4 w-4 absolute left-3 text-gray-500" />
          <input
            type="text"
            placeholder="Cari gambar, prompt, gaya..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-bg3 border border-border rounded-lg text-xs placeholder-gray-500 outline-none focus:border-accent-purple transition"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-3 text-gray-400 hover:text-white">
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2">
          
          {/* Notifications link mock */}
          <button
            onClick={() => showToast('Selamat datang kembali di PixelMind premium studio.', 'info')}
            className="relative p-2 text-gray-400 hover:text-white hover:bg-bg3 rounded-lg transition"
            title="Notifikasi"
          >
            <Bell className="h-4.5 w-4.5" />
            <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-accent-purple rounded-full"></span>
          </button>

          {/* Quick WA Link */}
          <a
            href={`https://wa.me/6282214104274?text=${encodeURIComponent('Halo Team PixelMind! Saya butuh bantuan untuk setup akun Pro...')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-xs text-emerald-400 hover:bg-emerald-500/20 transition font-medium"
            title="Hubungi WhatsApp Support"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Hubungi WA</span>
          </a>

          {/* User Initial Avatar */}
          <div
            onClick={() => setActiveTab('profile')}
            className="w-8.5 h-8.5 rounded-full bg-gradient-to-tr from-accent-purple to-pink-500 border border-border flex items-center justify-center font-bold text-xs cursor-pointer hover:opacity-90 transition text-white"
            title="Klik untuk lihat profil"
          >
            {profileName.charAt(0).toUpperCase()}
          </div>
        </div>
      </header>

      {/* --- WORKSPACE LAYOUT --- */}
      <div className="flex flex-1 pt-16 min-h-screen overflow-hidden">
        
        {/* --- SIDEBAR BACKDROP OVERLAY FOR MOBILE --- */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-30 md:hidden"
          ></div>
        )}

        {/* --- SIDEBAR NAVIGATION --- */}
        <aside className={`fixed md:static inset-y-16 left-0 w-64 bg-bg2 border-r border-border flex flex-col z-30 transition-transform duration-300 md:transform-none ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          
          {/* Active Profile HUD */}
          <div className="p-4 border-b border-border flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent-purple to-indigo-500 flex items-center justify-center font-bold text-white text-sm">
              {profileName.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-semibold truncate text-white leading-tight">{profileName}</h4>
              <p className="text-[10px] text-gray-500 font-mono truncate">{profileRole}</p>
              <span className="inline-flex items-center gap-1 text-[9px] bg-accent-purple/10 border border-accent-purple/30 text-accent-purple-light px-2 py-0.5 rounded-full mt-1.5 uppercase font-mono font-semibold tracking-wider">
                ✦ Pro Studio
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex-1 overflow-y-auto px-2 py-4 space-y-5">
            
            {/* Section: Utama */}
            <div>
              <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest px-3 mb-2">Utama</p>
              <nav className="space-y-1">
                <button
                  onClick={() => handleNavClick('generate')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition ${activeTab === 'generate' ? 'bg-accent-purple/15 text-accent-purple-light border-l-2 border-accent-purple' : 'text-gray-400 hover:text-white hover:bg-bg3'}`}
                >
                  <Wand2 className="h-4 w-4" />
                  <span>Generate Gambar</span>
                  <span className="ml-auto text-[8px] bg-accent-purple/20 border border-accent-purple/40 text-accent-purple-light px-1.5 py-0.5 rounded font-mono">AI</span>
                </button>

                <button
                  onClick={() => handleNavClick('dashboard')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition ${activeTab === 'dashboard' ? 'bg-accent-purple/15 text-accent-purple-light border-l-2 border-accent-purple' : 'text-gray-400 hover:text-white hover:bg-bg3'}`}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Dashboard</span>
                </button>

                <button
                  onClick={() => handleNavClick('gallery')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition ${activeTab === 'gallery' ? 'bg-accent-purple/15 text-accent-purple-light border-l-2 border-accent-purple' : 'text-gray-400 hover:text-white hover:bg-bg3'}`}
                >
                  <ImageIcon className="h-4 w-4" />
                  <span>Galeri Saya</span>
                  <span className="ml-auto text-[9px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-1.5 py-0.5 rounded font-mono font-bold">
                    {savedImages.length}
                  </span>
                </button>

                <button
                  onClick={() => handleNavClick('favorites')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition ${activeTab === 'favorites' ? 'bg-accent-purple/15 text-accent-purple-light border-l-2 border-accent-purple' : 'text-gray-400 hover:text-white hover:bg-bg3'}`}
                >
                  <Heart className="h-4 w-4" />
                  <span>Favorit</span>
                  <span className="ml-auto text-[9px] bg-pink-500/10 border border-pink-500/30 text-pink-400 px-1.5 py-0.5 rounded font-mono font-bold">
                    {savedImages.filter(i => i.isFavorite).length}
                  </span>
                </button>
              </nav>
            </div>

            {/* Section: Kreasi Studio */}
            <div>
              <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest px-3 mb-2">Kreasi Studio</p>
              <nav className="space-y-1">
                <button
                  onClick={() => handleNavClick('styles')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition ${activeTab === 'styles' ? 'bg-accent-purple/15 text-accent-purple-light border-l-2 border-accent-purple' : 'text-gray-400 hover:text-white hover:bg-bg3'}`}
                >
                  <Palette className="h-4 w-4" />
                  <span>Gaya Visual</span>
                </button>

                <button
                  onClick={() => handleNavClick('batch')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition ${activeTab === 'batch' ? 'bg-accent-purple/15 text-accent-purple-light border-l-2 border-accent-purple' : 'text-gray-400 hover:text-white hover:bg-bg3'}`}
                >
                  <Layers className="h-4 w-4" />
                  <span>Batch Generate</span>
                  <span className="ml-auto text-[8px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded font-mono">BETA</span>
                </button>

                <button
                  onClick={() => handleNavClick('upscale')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition ${activeTab === 'upscale' ? 'bg-accent-purple/15 text-accent-purple-light border-l-2 border-accent-purple' : 'text-gray-400 hover:text-white hover:bg-bg3'}`}
                >
                  <Maximize2 className="h-4 w-4" />
                  <span>Upscale Gambar</span>
                </button>

                <button
                  onClick={() => handleNavClick('variations')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition ${activeTab === 'variations' ? 'bg-accent-purple/15 text-accent-purple-light border-l-2 border-accent-purple' : 'text-gray-400 hover:text-white hover:bg-bg3'}`}
                >
                  <GitBranch className="h-4 w-4" />
                  <span>Variasi</span>
                </button>

                <button
                  onClick={() => handleNavClick('export_files')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition ${activeTab === 'export_files' ? 'bg-accent-purple/15 text-accent-purple-light border-l-2 border-accent-purple' : 'text-gray-400 hover:text-white hover:bg-bg3'}`}
                >
                  <FileText className="h-4 w-4" />
                  <span>Ekspor 3 File</span>
                  <span className="ml-auto text-[8px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-mono">NEW</span>
                </button>
              </nav>
            </div>

            {/* Section: Riwayat */}
            <div>
              <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest px-3 mb-2">Riwayat & Analitik</p>
              <nav className="space-y-1">
                <button
                  onClick={() => handleNavClick('history')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition ${activeTab === 'history' ? 'bg-accent-purple/15 text-accent-purple-light border-l-2 border-accent-purple' : 'text-gray-400 hover:text-white hover:bg-bg3'}`}
                >
                  <HistoryIcon className="h-4 w-4" />
                  <span>Riwayat Sesi</span>
                </button>

                <button
                  onClick={() => handleNavClick('analytics')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition ${activeTab === 'analytics' ? 'bg-accent-purple/15 text-accent-purple-light border-l-2 border-accent-purple' : 'text-gray-400 hover:text-white hover:bg-bg3'}`}
                >
                  <BarChart3 className="h-4 w-4" />
                  <span>Analitik Grafik</span>
                </button>

                <button
                  onClick={() => handleNavClick('prompts')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition ${activeTab === 'prompts' ? 'bg-accent-purple/15 text-accent-purple-light border-l-2 border-accent-purple' : 'text-gray-400 hover:text-white hover:bg-bg3'}`}
                >
                  <FileText className="h-4 w-4" />
                  <span>Perpustakaan Prompt</span>
                </button>
              </nav>
            </div>

            {/* Section: Akun */}
            <div>
              <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest px-3 mb-2">Akun</p>
              <nav className="space-y-1">
                <button
                  onClick={() => handleNavClick('profile')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition ${activeTab === 'profile' ? 'bg-accent-purple/15 text-accent-purple-light border-l-2 border-accent-purple' : 'text-gray-400 hover:text-white hover:bg-bg3'}`}
                >
                  <User className="h-4 w-4" />
                  <span>Profil Profiler</span>
                </button>

                <button
                  onClick={() => handleNavClick('billing')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition ${activeTab === 'billing' ? 'bg-accent-purple/15 text-accent-purple-light border-l-2 border-accent-purple' : 'text-gray-400 hover:text-white hover:bg-bg3'}`}
                >
                  <CreditCard className="h-4 w-4" />
                  <span>Billing & Paket</span>
                </button>

                <button
                  onClick={() => handleNavClick('settings')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition ${activeTab === 'settings' ? 'bg-accent-purple/15 text-accent-purple-light border-l-2 border-accent-purple' : 'text-gray-400 hover:text-white hover:bg-bg3'}`}
                >
                  <SettingsIcon className="h-4 w-4" />
                  <span>Sistem Pengaturan</span>
                </button>

                <button
                  onClick={() => {
                    handleClearApiKey();
                    handleClearGallery();
                    localStorage.clear();
                    window.location.reload();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Keluar & Reset Sesi</span>
                </button>
              </nav>
            </div>
          </div>

          {/* Sidebar Footer Usage Stats */}
          <div className="p-4 border-t border-border mt-auto">
            <div className="flex justify-between text-[11px] text-gray-400 font-mono mb-1.5">
              <span>Paket Kuota</span>
              <span>{Math.max(0, 100 - totalGenerated)} / 100</span>
            </div>
            <div className="h-1.5 bg-bg4 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-gradient-to-r from-accent-purple to-cyan-500 rounded-full"
                style={{ width: `${Math.min(100, Math.max(0, 100 - totalGenerated))}%` }}
              ></div>
            </div>
            <button
              onClick={() => handleNavClick('billing')}
              className="w-full py-2 bg-gradient-to-tr from-accent-purple to-indigo-600 hover:opacity-90 transition rounded-lg text-xs font-bold text-white shadow-md shadow-accent-purple/10"
            >
              ✦ Upgrade ke Pro+
            </button>
          </div>
        </aside>

        {/* --- MAIN INTERACTIVE WORKSPACE SCREEN --- */}
        <main className="flex-1 overflow-y-auto bg-bg py-6 px-4 md:px-8">
          
          {/* SECURE TOP WARNING: Missing Client Gemini API Key notification */}
          {!apiKey && activeTab === 'generate' && (
            <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0" />
                <div>
                  <h5 className="text-xs font-bold text-amber-500">Gemini API Key Kosong</h5>
                  <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">
                    Sistem dapat berjalan menggunakan backup environment key, tetapi Anda disarankan memasukkan Gemini API Key pribadi agar tidak terhambat batas rate limit.
                  </p>
                </div>
              </div>
              <div className="flex gap-2 items-center">
                <input
                  type="password"
                  placeholder="AIzaSy..."
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  className="bg-bg3 border border-border rounded-lg text-xs px-3 py-1.5 outline-none font-mono focus:border-amber-400"
                />
                <button
                  onClick={() => handleSaveApiKey()}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-bg font-bold text-xs rounded-lg transition"
                >
                  Simpan Key
                </button>
              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 1: GENERATE GAMBAR */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'generate' && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold font-sans tracking-tight">
                  Generate <span className="bg-gradient-to-r from-accent-purple-light to-cyan-400 bg-clip-text text-transparent">Gambar AI</span>
                </h2>
                <p className="text-xs text-gray-400 mt-1">Ciptakan karya visual berkualitas 4K dengan kecerdasan buatan super cepat.</p>
              </div>

              {/* Grid 2 Columns: Controls vs Screen Frame */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Columns 1: Controls Panel (span 5) */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {/* Prompt Text Entry */}
                  <div className="p-5 bg-bg2 border border-border rounded-2xl relative space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-semibold text-gray-300 font-mono">✦ Prompt Kreatif</label>
                      <span className="text-[10px] font-mono text-gray-500">{prompt.length}/500</span>
                    </div>
                    
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value.slice(0, 500))}
                      placeholder="Contoh: Lukisan cat air seekor kucing oranye berbulu lebat memakai kacamata retro bulat, duduk di atas tumpukan buku kuno, latar hangat bercahaya lilin..."
                      className="w-full bg-bg3 border border-border rounded-xl p-3 text-xs leading-relaxed text-gray-100 placeholder-gray-500 focus:border-accent-purple focus:ring-1 focus:ring-accent-purple outline-none h-32 resize-none"
                    />

                    {/* Quick Tags Append */}
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Shortcut Cepat</p>
                      <div className="flex flex-wrap gap-1.5">
                        {['photorealistic', 'ultra detailed', '8k quality', 'dynamic lighting', 'cel shading', 'anime key visual', 'cyberpunk neon', 'cinematic glow'].map((t) => (
                          <button
                            key={t}
                            onClick={() => handleAddTag(t)}
                            className="text-[10px] bg-bg3 border border-border px-2 py-1 rounded-md text-gray-400 hover:text-white hover:border-gray-500 transition font-mono"
                          >
                            +{t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Negative Prompt */}
                  <div className="p-5 bg-bg2 border border-border rounded-2xl space-y-3">
                    <label className="text-xs font-semibold text-gray-300 font-mono block">Hindari Elemen (Negative Prompt)</label>
                    <input
                      type="text"
                      placeholder="Contoh: blur, low quality, watermark, disfigured, malformed body, words..."
                      value={negativePrompt}
                      onChange={(e) => setNegativePrompt(e.target.value)}
                      className="w-full bg-bg3 border border-border rounded-xl px-3 py-2 text-xs placeholder-gray-500 outline-none focus:border-accent-purple transition"
                    />
                  </div>

                  {/* Styles grids */}
                  <div className="p-5 bg-bg2 border border-border rounded-2xl space-y-4">
                    <label className="text-xs font-semibold text-gray-300 font-mono block">Pilih Gaya Visual</label>
                    <div className="grid grid-cols-3 gap-2">
                      {VISUAL_STYLES.slice(0, 6).map((style) => (
                        <div
                          key={style.id}
                          onClick={() => setSelectedStyle(style.name)}
                          className={`p-2.5 border rounded-xl text-center cursor-pointer transition flex flex-col justify-center items-center gap-1 hover:border-accent-purple ${selectedStyle === style.name ? 'border-accent-purple bg-accent-purple/5 text-white' : 'border-border bg-bg3 text-gray-400'}`}
                        >
                          <span className="text-xl" role="img" aria-label={style.name}>{style.icon}</span>
                          <span className="text-[10px] font-medium leading-tight">{style.name}</span>
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => handleNavClick('styles')}
                      className="w-full py-1.5 border border-dashed border-border hover:border-accent-purple transition text-center text-xs text-gray-400 hover:text-white rounded-lg"
                    >
                      Lihat Semua Gaya ({VISUAL_STYLES.length})
                    </button>
                  </div>

                  {/* Dimensions aspect ratio */}
                  <div className="p-5 bg-bg2 border border-border rounded-2xl space-y-3">
                    <label className="text-xs font-semibold text-gray-300 font-mono block">Rasio Dimensi Layar</label>
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { ratio: '1:1', w: 'w-6 h-6' },
                        { ratio: '16:9', w: 'w-8 h-4.5' },
                        { ratio: '9:16', w: 'w-4.5 h-8' },
                        { ratio: '4:3', w: 'w-7 h-5' }
                      ].map((item) => (
                        <div
                          key={item.ratio}
                          onClick={() => setSelectedRatio(item.ratio)}
                          className={`p-2 border rounded-xl text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 hover:border-accent-purple ${selectedRatio === item.ratio ? 'border-accent-purple bg-accent-purple/5 text-white' : 'border-border bg-bg3 text-gray-400'}`}
                        >
                          <div className={`border-1.5 border-current rounded-xs ${item.w} transition-all`}></div>
                          <span className="text-[10px] font-mono leading-none">{item.ratio}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Operational status action */}
                  <div className="p-1">
                    <div className="flex items-center gap-2 text-xs text-gray-400 font-mono mb-3 px-1">
                      <span className={`w-2 h-2 rounded-full ${isGenerating ? 'bg-amber-400 pulse-glowing' : 'bg-emerald-400'}`}></span>
                      <span>{isGenerating ? 'Generasi sedang berproses...' : 'Generator PixelMind siap digunakan'}</span>
                    </div>

                    <button
                      onClick={handleGenerateImage}
                      disabled={isGenerating}
                      className="w-full py-3.5 bg-gradient-to-r from-accent-purple to-indigo-600 hover:opacity-90 disabled:opacity-40 transition font-bold text-sm text-white rounded-xl shadow-lg shadow-accent-purple/20 flex items-center justify-center gap-2"
                    >
                      {isGenerating ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/25 border-t-white rounded-full animate-spin"></div>
                          <span>Membuat Karya...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4.5 w-4.5" />
                          <span>Generate Karya AI</span>
                        </>
                      )}
                    </button>
                  </div>

                </div>

                {/* Columns 2: Preview Screen frame (span 7) */}
                <div className="lg:col-span-7 space-y-4">
                  
                  {/* Card Display Container */}
                  <div className="bg-bg2 border border-border rounded-2xl overflow-hidden shadow-inner flex flex-col min-h-[440px] items-center justify-center relative p-6">
                    
                    {/* CASE A: Empty or idle state */}
                    {!isGenerating && !generatedResult && (
                      <div className="text-center max-w-sm space-y-4">
                        <div className="w-16 h-16 rounded-2xl bg-bg3 border border-border flex items-center justify-center mx-auto text-3xl font-mono text-gray-500">
                          ✦
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-200">Karya Anda Akan Hadir Di Sini</h4>
                          <p className="text-[11.5px] text-gray-500 mt-1 leading-relaxed">
                            Formulasikan deksripsi prompt Anda di sebelah kiri, sematkan visualisasi gaya favorit, dan tekan tombol Generate.
                          </p>
                        </div>
                        <div className="border border-dashed border-border rounded-xl p-3 bg-bg3 text-left">
                          <p className="text-[10px] text-gray-400/90 leading-normal italic font-mono">
                            💡 Rekomendasi: Gunakan tag "photorealistic" dipadupadankan gaya "Photo" demi output ultra detail.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* CASE B: Generating in Progress loading overlay */}
                    {isGenerating && (
                      <div className="text-center space-y-4 max-w-sm">
                        <div className="relative w-16 h-16 mx-auto">
                          <div className="absolute inset-0 border-2 border-accent-purple/25 rounded-full"></div>
                          <div className="absolute inset-0 border-2 border-accent-purple border-t-transparent rounded-full animate-spin"></div>
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-200">Menciptakan Komposisi Grafis</h4>
                          <p className="text-[11px] font-mono text-accent-purple-light tracking-wide mt-1 animate-pulse pulse-glowing">
                            {loadingPhase}
                          </p>
                        </div>
                        <div className="w-48 h-1 bg-bg4 rounded-full overflow-hidden mx-auto">
                          <div className="h-full bg-gradient-to-r from-accent-purple to-cyan-400 rounded-full animate-[loading-progress_8s_ease_infinite]" style={{ width: '85%' }}></div>
                        </div>
                      </div>
                    )}

                    {/* CASE C: Generated Picture Frame */}
                    {!isGenerating && generatedResult && (
                      <div className="w-full flex flex-col items-center space-y-4">
                        
                        {/* Interactive Photo aspect-ratio container wrapper */}
                        <div className="relative overflow-hidden group border border-border/80 rounded-xl max-h-[480px]">
                          <img
                            src={generatedResult.url}
                            alt={generatedResult.prompt}
                            referrerPolicy="no-referrer"
                            className="object-contain w-full h-full max-h-[460px] cursor-zoom-in hover:scale-101 transition duration-500 bg-black/45"
                            onClick={() => setZoomImage(generatedResult)}
                          />
                          <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 text-[9px] font-mono rounded border border-white/10 uppercase tracking-widest text-gray-300">
                            {generatedResult.style} • {generatedResult.ratio}
                          </div>
                        </div>

                        {/* Interactive metadata details */}
                        <div className="w-full bg-bg3 border border-border rounded-xl p-4 text-xs space-y-2">
                          <div className="flex justify-between font-mono text-[9px] text-gray-500 uppercase tracking-wider">
                            <span>Sesi Buat: {generatedResult.createdTime}</span>
                            <span>Mekanisme: Gemini 2.5 Image</span>
                          </div>
                          <div>
                            <p className="text-gray-300 leading-normal font-sans"><span className="text-accent-purple-light font-bold font-mono text-[10px]">PROMPT:</span> "{generatedResult.prompt}"</p>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Actions Bar (displayed only when image is ready) */}
                  {generatedResult && (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 bg-bg2 p-3 border border-border rounded-xl">
                      <button
                        onClick={() => handleDownloadImage(generatedResult.url, `pixelmind_${generatedResult.id}.png`)}
                        className="flex items-center justify-center gap-1.5 py-2 px-3 bg-bg3 border border-border hover:border-gray-500 rounded-lg text-xs text-gray-300 hover:text-white transition font-medium"
                      >
                        <Download className="h-3.5 w-3.5 text-accent-purple-light" />
                        <span>Download</span>
                      </button>

                      <button
                        onClick={() => handleCopyText(generatedResult.prompt)}
                        className="flex items-center justify-center gap-1.5 py-2 px-3 bg-bg3 border border-border hover:border-gray-500 rounded-lg text-xs text-gray-300 hover:text-white transition font-medium"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Prompt</span>
                      </button>

                      <button
                        onClick={handleGenerateImage}
                        className="flex items-center justify-center gap-1.5 py-2 px-3 bg-bg3 border border-border hover:border-gray-500 rounded-lg text-xs text-gray-300 hover:text-white transition font-medium"
                      >
                        <RotateCcw className="h-3.5 w-3.5 animate-spin-slow" />
                        <span>Regen Ulang</span>
                      </button>

                      <button
                        onClick={handleSaveGeneratedManually}
                        className="flex items-center justify-center gap-1.5 py-2 px-3 bg-bg3 border border-border hover:border-gray-500 rounded-lg text-xs text-gray-300 hover:text-white transition font-medium"
                      >
                        <Heart className="h-3.5 w-3.5 text-rose-500" />
                        <span>Simpan Galeri</span>
                      </button>

                      <button
                        onClick={() => handleShareWhatsApp(generatedResult.url, generatedResult.prompt)}
                        className="col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 rounded-lg text-xs text-emerald-400 transition font-medium"
                      >
                        <Share2 className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Share WA</span>
                      </button>
                    </div>
                  )}

                </div>

              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 2: DASHBOARD */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              
              {/* Profile welcome dashboard header card */}
              <div className="p-6 bg-gradient-to-tr from-bg2 to-bg3 border border-border rounded-2xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="absolute right-0 top-0 -mr-6 -mt-6 w-32 h-32 bg-accent-purple/10 rounded-full blur-2xl"></div>
                
                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-accent-purple-light font-bold uppercase tracking-widest bg-accent-purple/10 border border-accent-purple/30 px-2 py-0.5 rounded-full inline-block">Selamat datang kembali</span>
                  <h2 className="text-xl font-bold font-sans tracking-tight text-white">{profileName}</h2>
                  <p className="text-xs text-gray-400">Siap mencatatkan rekor visual baru? Kredit Anda mencukupi untuk puluhan kreasi hari ini.</p>
                </div>

                <div className="flex gap-4 items-center">
                  <div className="text-right">
                    <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Kredit Studio</p>
                    <p className="text-2xl font-bold font-mono text-white whitespace-nowrap">{Math.max(0, 100 - totalGenerated)} / 100</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('billing')}
                    className="px-4 py-2 bg-gradient-to-tr from-accent-purple to-indigo-600 hover:opacity-90 rounded-lg text-xs font-bold text-white shadow"
                  >
                    Tambah Kredit
                  </button>
                </div>
              </div>

              {/* Grid 4 Stats Card Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-bg2 border border-border rounded-xl">
                  <p className="text-[10px] font-mono text-gray-500 uppercase">Total Dibuat</p>
                  <p className="text-2xl font-bold font-mono text-white mt-1">{totalGenerated}</p>
                  <p className="text-[10px] text-gray-400/80 mt-2">akumulasi seluruh sesi</p>
                </div>

                <div className="p-4 bg-bg2 border border-border rounded-xl">
                  <p className="text-[10px] font-mono text-gray-500 uppercase">Tersimpan di Galeri</p>
                  <p className="text-2xl font-bold font-mono text-white mt-1">{savedImages.length}</p>
                  <p className="text-[10px] text-gray-400/80 mt-2">tersedia di database lokal</p>
                </div>

                <div className="p-4 bg-bg2 border border-border rounded-xl">
                  <p className="text-[10px] font-mono text-gray-500 uppercase">Favorit Unggulan</p>
                  <p className="text-2xl font-bold font-mono text-white mt-1">{savedImages.filter(i => i.isFavorite).length}</p>
                  <p className="text-[10px] text-gray-400/80 mt-2">kurasi kualitas terbaik</p>
                </div>

                <div className="p-4 bg-bg2 border border-border rounded-xl">
                  <p className="text-[10px] font-mono text-gray-500 uppercase">Model Pipeline</p>
                  <p className="text-sm font-bold font-mono text-emerald-400 mt-2.5">Gemini 2.5 Flash Image</p>
                  <p className="text-[10px] text-gray-500 mt-2 font-mono">1024x1024 Output Max</p>
                </div>
              </div>

              {/* Recommended Creator Launch Grid */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold font-mono text-gray-300 uppercase tracking-wider">✦ Preset Prompt Rekomendasi</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {PROMPTS_LIBRARY.slice(2, 5).map((p) => (
                    <div
                      key={p.id}
                      className="p-5 bg-bg2 border border-border hover:border-accent-purple/50 rounded-xl transition flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2">
                        <span className="text-[9px] font-mono px-2 py-0.5 bg-bg3 border border-border text-gray-400 rounded-full lowercase">
                          #{p.category}
                        </span>
                        <h4 className="text-xs font-bold text-white line-clamp-1">{p.title}</h4>
                        <p className="text-[11px] text-gray-400 line-clamp-3 leading-relaxed">"{p.promptText}"</p>
                      </div>
                      <button
                        onClick={() => {
                          setPrompt(p.promptText);
                          setActiveTab('generate');
                          showToast('Prompt disematkan ke editor generator!', 'info');
                        }}
                        className="py-1.5 w-full bg-accent-purple/15 hover:bg-accent-purple text-xs text-accent-purple-light hover:text-white font-bold rounded-lg transition text-center"
                      >
                        Gunakan Preset Prompt
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Little Showcase of Saved images */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-bold font-mono text-gray-300 uppercase tracking-wider">Galeri Terkini</h3>
                  <button onClick={() => setActiveTab('gallery')} className="text-xs text-accent-purple-light hover:underline font-medium">Lihat Semua Galeri</button>
                </div>

                {savedImages.length === 0 ? (
                  <div className="p-12 text-center bg-bg2 border border-border rounded-2xl">
                    <p className="text-xs text-gray-400">Galeri kosong. Belum ada gambar yang Anda generate di sesi ini.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {savedImages.slice(0, 4).map((img) => (
                      <div
                        key={img.id}
                        className="relative rounded-xl overflow-hidden aspect-square border border-border group cursor-pointer"
                        onClick={() => setZoomImage(img)}
                      >
                        <img src={img.url} alt={img.prompt} referrerPolicy="no-referrer" className="object-cover w-full h-full group-hover:scale-105 transition" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                          <button
                            onClick={(e) => handleToggleFavorite(img.id, e)}
                            className="p-1.5 bg-bg2 rounded text-rose-500 hover:scale-110 transition"
                          >
                            <Heart className={`h-4.5 w-4.5 ${img.isFavorite ? 'fill-current' : ''}`} />
                          </button>
                          <button
                            onClick={(e) => handleDownloadImage(img.url, `pixelmind_${img.id}.png`, e)}
                            className="p-1.5 bg-bg2 rounded text-accent-purple-light hover:scale-110 transition"
                          >
                            <Download className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 3: GALERI SAYA */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'gallery' && (
            <div>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold font-sans tracking-tight">Galeri <span className="text-accent-purple-light">Karya Saya</span></h2>
                  <p className="text-xs text-gray-400 mt-1">Daftar arsip seluruh gambar yang berhasil digenerate di browser lokal saya.</p>
                </div>
                
                <div className="flex gap-2.5 self-start">
                  {savedImages.some(img => img.isFavorite) && (
                    <button
                      onClick={handleDownloadAllFavorites}
                      disabled={isZipping}
                      className="px-3 py-1.5 bg-pink-500/15 border border-pink-500/20 hover:bg-pink-600 hover:text-white text-pink-400 transition text-xs font-bold rounded-lg font-mono flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Download className={`h-3.5 w-3.5 ${isZipping ? 'animate-bounce' : ''}`} />
                      <span>{isZipping ? 'MENGOMPRESI ZIP...' : 'UNDUH SEMUA FAVORIT (ZIP)'}</span>
                    </button>
                  )}
                  {savedImages.length > 0 && (
                    <button
                      onClick={handleClearGallery}
                      className="px-3 py-1.5 bg-rose-500/15 border border-rose-500/20 hover:bg-rose-500 text-rose-400 hover:text-white transition text-xs font-bold rounded-lg font-mono flex items-center gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>HAPUS GALERI</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Dynamic Filter HUD */}
              <div className="mb-6 flex items-center bg-bg2 border border-border px-3 py-2 rounded-xl relative max-w-sm">
                <Search className="h-4 w-4 text-gray-500 mr-2" />
                <input
                  type="text"
                  placeholder="Cari kata kunci dalam galeri..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-xs w-full outline-none"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="text-gray-400 hover:text-white">
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {filteredGallery.length === 0 ? (
                <div className="p-16 border border-dashed border-border rounded-2xl text-center">
                  <ImageIcon className="h-10 w-10 text-gray-600 mx-auto mb-3" />
                  <p className="text-sm font-bold text-gray-300">Galeri Kosong</p>
                  <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">Kami tidak mendapati ada kecocokan hasil atau galeri Anda belum terisi gambar baru.</p>
                  <button onClick={() => setActiveTab('generate')} className="mt-4 px-4 py-2 bg-accent-purple hover:bg-indigo-600 transition text-xs font-bold rounded-lg text-white">Generate Sekarang</button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4">
                  {filteredGallery.map((img) => (
                    <div
                      key={img.id}
                      className="bg-bg2 border border-border hover:border-accent-purple/50 rounded-xl overflow-hidden transition relative group cursor-pointer"
                      onClick={() => setZoomImage(img)}
                    >
                      <div className="aspect-square relative overflow-hidden bg-bg/50">
                        <img
                          src={img.url}
                          alt={img.prompt}
                          referrerPolicy="no-referrer"
                          className="object-cover w-full h-full group-hover:scale-104 transition duration-500"
                        />
                        
                        {/* Favorite Badge */}
                        {img.isFavorite && (
                          <div className="absolute top-2 left-2 bg-pink-500 text-white p-1 rounded-full shadow-md">
                            <Heart className="h-3 w-3 fill-current" />
                          </div>
                        )}

                        {/* Top corner actions */}
                        <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-1.5 py-0.5 text-[8px] font-mono text-gray-300 rounded uppercase">
                          {img.ratio}
                        </div>

                        {/* Hover Overlay Settings */}
                        <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
                          <button
                            onClick={(e) => handleToggleFavorite(img.id, e)}
                            className="p-2 bg-bg3 hover:bg-bg4 border border-border text-rose-500 rounded-lg hover:scale-110 transition"
                            title="Suka/Favorit"
                          >
                            <Heart className={`h-4 w-4 ${img.isFavorite ? 'fill-current' : ''}`} />
                          </button>
                          
                          <button
                            onClick={(e) => handleDownloadImage(img.url, `pixelmind_${img.id}.png`, e)}
                            className="p-2 bg-bg3 hover:bg-bg4 border border-border text-accent-purple-light rounded-lg hover:scale-110 transition"
                            title="Unduh Gambar"
                          >
                            <Download className="h-4 w-4" />
                          </button>

                          <button
                            onClick={(e) => handleDeleteImage(img.id, e)}
                            className="p-2 bg-bg3 hover:bg-rose-950/40 border border-border text-rose-400 hover:text-rose-300 rounded-lg hover:scale-110 transition"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Details Prompt Text */}
                      <div className="p-3">
                        <p className="text-[11px] text-gray-300 truncate font-medium">"{img.prompt}"</p>
                        <div className="flex justify-between items-center mt-2 text-[9px] font-mono text-gray-500 uppercase">
                          <span>{img.style}</span>
                          <span>{img.resolution}</span>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 4: FAVORIT */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'favorites' && (
            <div>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold font-sans tracking-tight">Karya <span className="text-pink-400">Favorit Saya</span></h2>
                  <p className="text-xs text-gray-400 mt-1 font-sans">Koleksi kurasi gambar-gambar unggulan yang telah Anda bintangi sebelumnya.</p>
                </div>
                {favoritedGallery.length > 0 && (
                  <button
                    onClick={handleDownloadAllFavorites}
                    disabled={isZipping}
                    className="px-3 py-1.5 bg-pink-500/15 border border-pink-500/20 hover:bg-pink-600 hover:text-white text-pink-400 transition text-xs font-bold rounded-lg font-mono flex items-center gap-1.5 self-start disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Download className={`h-3.5 w-3.5 ${isZipping ? 'animate-bounce' : ''}`} />
                    <span>{isZipping ? 'MENGOMPRESI ZIP...' : 'UNDUH SEMUA (ZIP)'}</span>
                  </button>
                )}
              </div>

              {favoritedGallery.length === 0 ? (
                <div className="p-16 border border-dashed border-border rounded-xl text-center">
                  <Heart className="h-10 w-10 text-pink-500/50 mx-auto mb-3 animate-pulse" />
                  <p className="text-sm font-bold text-gray-300">Belum Ada Favorit</p>
                  <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">Klik ikon hati pada gambar manapun di galeri untuk menandainya sebagai karya favorit khusus Anda.</p>
                  <button onClick={() => setActiveTab('gallery')} className="mt-4 px-4 py-2 bg-accent-purple hover:bg-indigo-600 transition text-xs font-bold rounded-lg text-white">Lihat Galeri Sesi</button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fadeIn">
                  {favoritedGallery.map((img) => (
                    <div
                      key={img.id}
                      className="bg-bg2 border border-border hover:border-pink-500/30 rounded-xl overflow-hidden transition relative group cursor-pointer"
                      onClick={() => setZoomImage(img)}
                    >
                      <div className="aspect-square relative overflow-hidden bg-bg/50">
                        <img src={img.url} alt={img.prompt} referrerPolicy="no-referrer" className="object-cover w-full h-full group-hover:scale-104 transition duration-500" />
                        
                        <div className="absolute top-2 left-2 bg-pink-500 text-white p-1 rounded-full shadow-md">
                          <Heart className="h-3 w-3 fill-current" />
                        </div>

                        <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                          <button
                            onClick={(e) => handleToggleFavorite(img.id, e)}
                            className="p-2 bg-bg3 text-pink-500 rounded-lg hover:scale-110 transition"
                            title="Hapus dari Favorit"
                          >
                            <Heart className="h-4 w-4 fill-current" />
                          </button>
                          
                          <button
                            onClick={(e) => handleDownloadImage(img.url, `pixelmind_${img.id}.png`, e)}
                            className="p-2 bg-bg3 text-accent-purple-light rounded-lg hover:scale-110 transition"
                            title="Unduh Gambar"
                          >
                            <Download className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="p-3">
                        <p className="text-[11px] text-gray-300 truncate">"{img.prompt}"</p>
                        <p className="text-[9px] font-mono text-pink-400 mt-1 uppercase">{img.style}</p>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 5: GAYA VISUAL */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'styles' && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold font-sans tracking-tight">Pustaka <span className="text-accent-purple-light">Gaya Visual</span></h2>
                <p className="text-xs text-gray-400 mt-1 font-sans">Jelajahi beragam filter visual render engine yang tertanam bawaan di dalam studio generator kami.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {VISUAL_STYLES.map((style) => (
                  <div
                    key={style.id}
                    className={`p-5 bg-bg2 border border-border rounded-xl transition flex flex-col justify-between space-y-4 hover:border-accent-purple ${selectedStyle === style.name ? 'border-accent-purple' : ''}`}
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-3xl" role="img" aria-label={style.name}>{style.icon}</span>
                        {selectedStyle === style.name && (
                          <span className="text-[8px] uppercase tracking-widest bg-accent-purple text-white px-2 py-0.5 rounded font-mono font-bold">AKTIF</span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-white font-sans">{style.name}</h4>
                      <p className="text-xs text-gray-400 leading-relaxed font-sans">{style.description}</p>
                      <div className="pt-2">
                        <span className="text-[10px] font-mono text-accent-purple-light select-all">Tags: {style.tag}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedStyle(style.name);
                        setActiveTab('generate');
                        showToast(`Gaya ${style.name} berhasil diterapkan di generator!`, 'success');
                      }}
                      className="py-2 bg-bg3 hover:bg-accent-purple text-xs text-gray-300 hover:text-white font-semibold rounded-lg transition text-center"
                    >
                      Pilih & Gunakan Gaya
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 6: BATCH GENERATE */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'batch' && (
            <div className="space-y-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold font-sans tracking-tight">Batch <span className="text-amber-400">Generate (Beta)</span></h2>
                <p className="text-xs text-gray-400 mt-1">Generate hingga 4 prompt sekaligus dalam satu kali queue antrean untuk menghemat waktu.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Left Side: Inputs list */}
                <div className="p-5 bg-bg2 border border-border rounded-2xl space-y-4">
                  <h3 className="text-xs font-bold font-mono text-gray-300 uppercase tracking-widest">📋 Daftar Antrean Batch (Max 4)</h3>
                  
                  {batchPrompts.map((p, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <label className="text-[10px] font-mono text-gray-500">Prompt Antrean #{idx + 1}</label>
                      <input
                        type="text"
                        placeholder={`Masukkan prompt #${idx + 1}...`}
                        value={p}
                        onChange={(e) => {
                          const updated = [...batchPrompts];
                          updated[idx] = e.target.value;
                          setBatchPrompts(updated);
                        }}
                        className="w-full bg-bg3 border border-border rounded-xl px-3 py-2 text-xs text-gray-100 placeholder-gray-500 outline-none focus:border-accent-purple transition"
                      />
                    </div>
                  ))}

                  <button
                    onClick={handleBatchGenerate}
                    disabled={isBatchGenerating}
                    className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-95 disabled:opacity-45 transition text-xs font-bold text-bg rounded-xl uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    {isBatchGenerating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-bg/30 border-t-bg rounded-full animate-spin"></div>
                        <span>Sedang Memproses Seri Batch...</span>
                      </>
                    ) : (
                      <span>✦ Mulai Antrean Generasi</span>
                    )}
                  </button>
                </div>

                {/* Right Side: Results output */}
                <div className="p-5 bg-bg2 border border-border rounded-2xl flex flex-col min-h-[320px] justify-between">
                  <h3 className="text-xs font-bold font-mono text-gray-300 uppercase tracking-widest mb-4">🖼️ Hasil Generasi Antrean</h3>
                  
                  {batchResults.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-gray-500">
                      <Layers className="h-8 w-8 text-gray-650 mb-2" />
                      <p className="text-xs font-medium">Belum ada hasil batch yang diproses.</p>
                      <p className="text-[10px] mt-1">Formulasikan deskripsi di kolom kiri dan jalankan antrean.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4 flex-1">
                      {batchResults.map((res, i) => (
                        <div key={i} className="border border-border rounded-lg overflow-hidden bg-bg relative">
                          {res.url ? (
                            <>
                              <img src={res.url} alt={res.prompt} referrerPolicy="no-referrer" className="object-cover w-full h-full aspect-square" />
                              <div className="absolute inset-x-0 bottom-0 bg-black/60 p-2 text-[9px] truncate">
                                "{res.prompt}"
                              </div>
                            </>
                          ) : (
                            <div className="flex flex-col items-center justify-center h-full text-center p-4">
                              <AlertTriangle className="h-4 w-4 text-rose-400 mb-1" />
                              <span className="text-[9px] text-rose-300 font-mono italic leading-tight">{res.status}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {batchResults.length > 0 && (
                    <button
                      onClick={() => setBatchResults([])}
                      className="mt-4 text-xs text-gray-400 hover:text-white transition font-mono self-center hover:underline"
                    >
                      Bersihkan Hasil Batch
                    </button>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 7: UPSCALE GAMBAR */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'upscale' && (
            <div className="space-y-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold font-sans tracking-tight">Upscale <span className="text-accent-purple-light">Foto & Gambar</span></h2>
                <p className="text-xs text-gray-400 mt-1">Sempurnakan foto resolusi rendah Anda hingga resolusi ultra jernih 4K menggunakan AI super-sampling.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left controls */}
                <div className="lg:col-span-4 p-5 bg-bg2 border border-border rounded-2xl space-y-4">
                  <h3 className="text-xs font-bold font-mono text-gray-300 uppercase tracking-widest">⚙️ Konfigurasi Super-Sampling</h3>
                  
                  <div className="p-3 border border-border rounded-xl bg-bg3 text-center space-y-3">
                    <p className="text-xs text-gray-400">Pilih gambar dasar dari galeri pixelmind:</p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {savedImages.slice(0, 4).map((i) => (
                        <img
                          key={i.id}
                          src={i.url}
                          alt="Option Thumbnail"
                          referrerPolicy="no-referrer"
                          onClick={() => {
                            setUpscaleImage(i.url);
                            setUpscaledResult(null);
                          }}
                          className={`w-full aspect-square object-cover rounded cursor-pointer border ${upscaleImage === i.url ? 'border-accent-purple' : 'border-border'}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-300 font-mono">Faktor Perbesaran</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['2x (HD)', '4x (Ultra HD)', 'Face Enhance'].map((f) => (
                        <button
                          key={f}
                          onClick={() => setUpscaleFactor(f)}
                          className={`py-2 text-[11px] font-mono rounded-lg border text-center transition ${upscaleFactor === f ? 'bg-accent-purple/10 border-accent-purple text-accent-purple-light' : 'bg-bg3 border-border text-gray-400 hover:text-white'}`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handleUpscale}
                    disabled={isUpscaling || !upscaleImage}
                    className="w-full py-3.5 bg-gradient-to-r from-accent-purple to-indigo-600 hover:opacity-95 disabled:opacity-45 transition text-xs font-bold text-white rounded-xl uppercase font-mono tracking-widest flex items-center justify-center gap-2"
                  >
                    {isUpscaling ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                        <span>Menganalisis Sub-pixel...</span>
                      </>
                    ) : (
                      <span>Super Scale 4K</span>
                    )}
                  </button>
                </div>

                {/* Right Interactive Compare view slider */}
                <div className="lg:col-span-8 p-5 bg-bg2 border border-border rounded-2xl flex flex-col justify-between">
                  <h3 className="text-xs font-semibold font-mono text-gray-300 uppercase tracking-widest mb-4">🔬 Perbandingan Slider Detail Pixel</h3>
                  
                  <div className="flex-1 flex flex-col items-center justify-center">
                    {upscaleImage ? (
                      <div className="relative w-full max-w-lg aspect-square border border-border rounded-xl overflow-hidden bg-black select-none">
                        
                        {/* Base Original (Blured Simulation) */}
                        <img
                          src={upscaleImage}
                          alt="Original"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover filter blur-[2.5px] scale-102"
                        />
                        <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2 py-1 text-[8px] font-mono text-gray-400 rounded-sm">
                          ORIGINAL (Rendah)
                        </div>

                        {/* Upscaled HD (Sharp Overlay) */}
                        <div
                          className="absolute inset-y-0 right-0 overflow-hidden"
                          style={{ left: `${sliderPosition}%` }}
                        >
                          <img
                            src={upscaledResult || upscaleImage}
                            alt="Upscaled High Definition"
                            referrerPolicy="no-referrer"
                            className="absolute inset-y-0 right-0 w-full h-full object-cover"
                            style={{ width: '480px', maxWidth: 'none' }}
                          />
                          <div className="absolute top-2 right-2 bg-accent-purple text-white px-2 py-1 text-[8px] font-mono rounded-sm">
                            PIXELMIND 4K (Ultra HD)
                          </div>
                        </div>

                        {/* Slide center handle line */}
                        <div
                          className="absolute inset-y-0 cursor-ew-resize flex items-center justify-center w-1 bg-white"
                          style={{ left: `${sliderPosition}%` }}
                        >
                          <div className="w-8 h-8 rounded-full bg-white text-bg font-extrabold flex items-center justify-center text-xs shadow-lg border border-border">
                            ↔
                          </div>
                        </div>

                        {/* Slide range input binder over the image */}
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={sliderPosition}
                          onChange={(e) => setSliderPosition(Number(e.target.value))}
                          className="absolute inset-0 opacity-0 cursor-ew-resize w-full h-full"
                        />

                      </div>
                    ) : (
                      <div className="text-center p-12 text-gray-500">
                        <Upload className="h-8 w-8 text-gray-650 mx-auto mb-2" />
                        <p className="text-xs">Silahkan pilih sediaan gambar di panel kiri</p>
                      </div>
                    )}
                  </div>

                  <p className="text-[10px] text-gray-500 text-center font-mono mt-4">
                    Tarik slider ke kiri/kanan untuk melihat keunggulan resolusi render engine PixelMind.
                  </p>
                </div>

              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 8: VARIASI */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'variations' && (
            <div className="space-y-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold font-sans tracking-tight">Variasi <span className="text-accent-purple-light">Karya AI</span></h2>
                <p className="text-xs text-gray-400 mt-1">Ubah atau ciptakan variansi berdasar model kembangan gambar induk yang sudah ada.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left variations configuration controls */}
                <div className="lg:col-span-5 p-5 bg-bg2 border border-border rounded-2xl space-y-4">
                  <h3 className="text-xs font-bold font-mono text-gray-300 uppercase tracking-widest">🧬 Kembangkan Variasi</h3>
                  
                  <div className="space-y-1">
                    <p className="text-xs text-gray-400">Pilih gambar induk bawaan:</p>
                    <div className="grid grid-cols-4 gap-2 border border-border bg-bg3 p-2.5 rounded-xl">
                      {savedImages.slice(0, 4).map((i) => (
                        <img
                          key={i.id}
                          src={i.url}
                          alt="Source Indigo"
                          referrerPolicy="no-referrer"
                          onClick={() => setVariationBaseImage(i.url)}
                          className={`w-full aspect-square object-cover rounded cursor-pointer border ${variationBaseImage === i.url ? 'border-accent-purple' : 'border-border'}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-300 font-mono">Modifikator Perubahan</label>
                    <textarea
                      placeholder="Contoh: Ubah rambutnya menjadi pirang platinum menyala, tambahkan mahkota mawar mawar merah tua, latar kepingan salju tipis bertiup..."
                      value={variationPrompt}
                      onChange={(e) => setVariationPrompt(e.target.value)}
                      className="w-full bg-bg3 border border-border p-3 text-xs text-gray-100 placeholder-gray-500 rounded-xl outline-none focus:border-accent-purple focus:ring-1 focus:ring-accent-purple h-24 resize-none"
                    />
                  </div>

                  <button
                    onClick={handleVariations}
                    disabled={isVariating || !variationBaseImage || !variationPrompt}
                    className="w-full py-3 bg-gradient-to-r from-accent-purple to-indigo-600 hover:opacity-95 disabled:opacity-45 transition text-xs font-bold text-white rounded-xl uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    {isVariating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                        <span>Menganalisis Struktur Induk...</span>
                      </>
                    ) : (
                      <span>Generate Variasi Baru</span>
                    )}
                  </button>
                </div>

                {/* Right output visual panel */}
                <div className="lg:col-span-7 p-5 bg-bg2 border border-border rounded-xl space-y-4">
                  <h3 className="text-xs font-semibold font-mono text-gray-300 uppercase tracking-widest">✨ Varian Cetakan Visual</h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center space-y-1.5">
                      <p className="text-[10px] text-gray-500 uppercase font-mono">Original Source ID</p>
                      <div className="aspect-square border border-border rounded-xl overflow-hidden bg-black/40">
                        {variationBaseImage && (
                          <img src={variationBaseImage} alt="Base" referrerPolicy="no-referrer" className="object-cover w-full h-full" />
                        )}
                      </div>
                    </div>

                    <div className="text-center space-y-1.5">
                      <p className="text-[10px] text-accent-purple-light uppercase font-mono">Hasil Desing Variasi</p>
                      <div className="aspect-square border border-dashed border-border rounded-xl overflow-hidden bg-bg3 flex flex-col items-center justify-center relative">
                        {variationResults.length > 0 ? (
                          <img src={variationResults[0]} alt="Derived Variation" referrerPolicy="no-referrer" className="object-cover w-full h-full" />
                        ) : (
                          <span className="text-[11px] text-gray-500 font-mono italic p-4 leading-normal">
                            Menunggu generasi variasi baru...
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 9: RIWAYAT SESSION */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'history' && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold font-sans tracking-tight">Riwayat <span className="text-accent-purple-light">Generasi Sesi</span></h2>
                <p className="text-xs text-gray-400 mt-1 font-sans">Semua catatan log prompt, metadata, dan status pemesanan render dalam sesi komputasi Anda.</p>
              </div>

              {history.length === 0 ? (
                <div className="p-12 border border-border rounded-2xl text-center bg-bg2 text-gray-500">
                  <p className="text-xs">Belum ada komputasi yang tercatat.</p>
                </div>
              ) : (
                <div className="bg-bg2 border border-border rounded-2xl overflow-hidden">
                  <div className="p-4 bg-bg3 border-mod text-xs font-bold font-mono text-gray-400 grid grid-cols-12 gap-2">
                    <div className="col-span-1">ID</div>
                    <div className="col-span-2">Waktu</div>
                    <div className="col-span-6">Prompt Deskripsi</div>
                    <div className="col-span-1.5">Status</div>
                    <div className="col-span-1.5 text-right">Tindakan</div>
                  </div>

                  <div className="divide-y divide-border">
                    {history.map((item, index) => (
                      <div key={item.id} className="p-4 text-xs grid grid-cols-12 gap-2 hover:bg-bg3/40 items-center">
                        <div className="col-span-1 font-mono text-gray-600">#{item.id}</div>
                        <div className="col-span-2 font-mono text-gray-400">{item.time}</div>
                        <div className="col-span-6 text-gray-200 truncate pr-6">"{item.prompt}"</div>
                        <div className="col-span-1.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono leading-none ${item.status === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/10 text-red-400 border border-red-500/30'}`}>
                            {item.status === 'success' ? 'SUCCESS' : 'FAILED'}
                          </span>
                        </div>
                        <div className="col-span-1.5 text-right">
                          <button
                            onClick={() => {
                              setPrompt(item.prompt);
                              setActiveTab('generate');
                              showToast('Prompt dipulihkan ke panel utama!', 'success');
                            }}
                            className="text-xs text-accent-purple-light hover:underline font-semibold font-mono"
                          >
                            RECOVER
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 10: ANALITIK */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold font-sans tracking-tight">Grafik <span className="text-accent-purple-light">Analitik & Penggunaan</span></h2>
                <p className="text-xs text-gray-400 mt-1">Lacak frekuensi generate gambar, efektivitas pipeline model, dan sisa alokasi kredit harian.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Graph 1: Weekly generate output mock graph using highly detailed SVG */}
                <div className="p-5 bg-bg2 border border-border rounded-2xl space-y-4">
                  <h3 className="text-xs font-semibold font-mono text-gray-300 uppercase tracking-widest">📊 Grafik Generasi 7 Hari Terakhir</h3>
                  
                  <div className="h-64 flex items-end justify-between font-mono text-xs text-gray-400 border-b border-border pb-4 relative px-2 pt-6">
                    
                    {/* SVG grid-background helper */}
                    <div className="absolute inset-y-0 inset-x-2 border-r border-border border-dashed opacity-10"></div>
                    
                    {[
                      { day: 'Sen', count: 12 },
                      { day: 'Sel', count: 18 },
                      { day: 'Rab', count: 15 },
                      { day: 'Kam', count: 28 },
                      { day: 'Jum', count: 21 },
                      { day: 'Sab', count: 32 },
                      { day: 'Ahd', count: totalGenerated },
                    ].map((item, idx) => {
                      const max = 35;
                      const pct = (item.count / max) * 100;
                      return (
                        <div key={idx} className="flex flex-col items-center flex-1 group z-10">
                          <span className="text-[10px] mb-2 opacity-0 group-hover:opacity-100 font-bold text-accent-purple-light transition-all">
                            {item.count}
                          </span>
                          <div
                            className="w-8 bg-gradient-to-t from-accent-purple to-cyan-400 rounded-t-lg transition-all duration-700 ease-out cursor-pointer group-hover:opacity-80"
                            style={{ height: `${Math.max(5, pct)}%` }}
                          ></div>
                          <span className="text-[10px] text-gray-500 mt-2 font-semibold">
                            {item.day}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Graph 2: Circular/Horizontal visual styles preference mock diagram using CSS */}
                <div className="p-5 bg-bg2 border border-border rounded-2xl space-y-4">
                  <h3 className="text-xs font-semibold font-mono text-gray-300 uppercase tracking-widest">🎨 Distribusi Gaya Visual Terarah</h3>
                  
                  <div className="space-y-3.5">
                    {[
                      { style: 'Photorealistic Photography', pct: 45, color: 'bg-accent-purple' },
                      { style: 'Digital Art Illustration', pct: 28, color: 'bg-cyan-500' },
                      { style: 'Futuristic Cyberpunk Theme', pct: 15, color: 'bg-pink-500' },
                      { style: 'Classic Anime Artwork style', pct: 12, color: 'bg-emerald-400' }
                    ].map((item, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-sans text-gray-300">{item.style}</span>
                          <span className="font-mono text-gray-400 font-bold">{item.pct}%</span>
                        </div>
                        <div className="h-2 bg-bg3 border border-border rounded-full overflow-hidden">
                          <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.pct}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 11: PROMPTS LIBRARY */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'prompts' && (
            <div>
              <div className="mb-6 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-bold font-sans tracking-tight">Pustaka <span className="text-accent-purple-light">Prompt Pilihan</span></h2>
                  <p className="text-xs text-gray-400 mt-1 font-sans">Semua cetak biru prompt diuji oleh tim PixelMind, siap digandakan.</p>
                </div>

                {/* Categories Switchers */}
                <div className="flex flex-wrap gap-1.5 self-start">
                  {(['All', 'Sci-Fi', 'Nature', 'Characters', 'Architectural', 'Abstract'] as const).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setPromptCategory(cat)}
                      className={`text-[11px] px-3 py-1.5 rounded-lg border transition font-mono ${promptCategory === cat ? 'bg-accent-purple/10 border-accent-purple text-accent-purple-light font-bold' : 'bg-bg2 border-border text-gray-400 hover:text-white'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Grid cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredPrompts.map((p) => (
                  <div key={p.id} className="p-5 bg-bg2 border border-border rounded-xl space-y-4 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[9px] font-mono">
                        <span className="px-2 py-0.5 bg-bg3 border border-border text-gray-400 rounded-full">
                          #{p.category}
                        </span>
                        <span className={`px-2 py-0.5 rounded ${p.difficulty === 'Beginner' ? 'bg-emerald-500/10 text-emerald-400' : p.difficulty === 'Intermediate' ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'}`}>
                          {p.difficulty}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-white font-sans">{p.title}</h4>
                      <p className="text-[11.5px] text-gray-400 italic leading-relaxed bg-bg3 p-3 border border-border rounded-xl">
                        "{p.promptText}"
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleCopyText(p.promptText)}
                        className="flex-1 py-2 border border-border bg-bg3 hover:bg-bg4 transition text-xs font-semibold text-gray-300 hover:text-white rounded-lg flex items-center justify-center gap-1.5"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>Salin Prompt</span>
                      </button>
                      
                      <button
                        onClick={() => {
                          setPrompt(p.promptText);
                          setActiveTab('generate');
                          showToast('Prompt disematkan ke editor generator!', 'success');
                        }}
                        className="flex-1 py-2 bg-accent-purple hover:bg-indigo-600 transition text-xs font-bold text-white rounded-lg text-center"
                      >
                        Pakai di Generator
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 12: PROFIL */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold font-sans tracking-tight">Sistem <span className="text-accent-purple-light">Profil Kreatif</span></h2>
                <p className="text-xs text-gray-400 mt-1 font-sans">Kelola preferensi akun, setelan default, dan identifikasi personalisasi Anda.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Column 1 info form */}
                <div className="lg:col-span-7 p-6 bg-bg2 border border-border rounded-2xl space-y-4">
                  <h3 className="text-xs font-semibold font-mono text-gray-300 uppercase tracking-widest block mb-4">📝 Informasi Creative Studio</h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[11px] font-mono text-gray-500">Nama Panggilan</label>
                      <input
                        type="text"
                        value={profileName}
                        onChange={(e) => {
                          setProfileName(e.target.value);
                          localStorage.setItem('pixelmind_profile_name', e.target.value);
                        }}
                        className="w-full bg-bg3 border border-border rounded-xl px-3 py-2 text-xs text-gray-100 placeholder-gray-500 outline-none focus:border-accent-purple transition"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-mono text-gray-500">Peran Kreator</label>
                      <input
                        type="text"
                        value={profileRole}
                        onChange={(e) => {
                          setProfileRole(e.target.value);
                          localStorage.setItem('pixelmind_profile_role', e.target.value);
                        }}
                        className="w-full bg-bg3 border border-border rounded-xl px-3 py-2 text-xs text-gray-100 placeholder-gray-500 outline-none focus:border-accent-purple transition"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-gray-500">Alamat Surat Elektronik</label>
                    <input
                      type="email"
                      value={profileEmail}
                      onChange={(e) => {
                        setProfileEmail(e.target.value);
                        localStorage.setItem('pixelmind_profile_email', e.target.value);
                      }}
                      className="w-full bg-bg3 border border-border rounded-xl px-3 py-2 text-xs text-gray-100 placeholder-gray-500 outline-none focus:border-accent-purple transition"
                    />
                  </div>

                  <hr className="border-border my-6" />

                  <h3 className="text-xs font-semibold font-mono text-gray-300 uppercase tracking-widest block mb-4">⚙️ Preferensi default render</h3>
                  
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoSaveEnabled}
                        onChange={(e) => setAutoSaveEnabled(e.target.checked)}
                        className="rounded border-border bg-bg3 text-accent-purple focus:ring-0 active:ring-0 h-4 w-4"
                      />
                      <span className="text-xs text-gray-300 select-none">Auto-Simpan ke Galeri Lokal setelah generate</span>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        defaultChecked={true}
                        disabled={true}
                        className="rounded border-border bg-bg3 text-accent-purple opacity-40 h-4 w-4 cursor-not-allowed"
                      />
                      <span className="text-xs text-gray-500 select-none">Aktifkan filtrasi SafeSearch (Bawaan Proaktif)</span>
                    </label>
                  </div>

                </div>

                {/* Column 2 credits tier and summary badges */}
                <div className="lg:col-span-5 p-6 bg-bg2 border border-border rounded-2xl space-y-6">
                  <h3 className="text-xs font-semibold font-mono text-gray-300 uppercase tracking-widest block mb-1">👑 Status Langganan</h3>
                  
                  <div className="p-4 bg-gradient-to-tr from-accent-purple/10 to-indigo-500/10 border border-accent-purple/30 rounded-xl space-y-3 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-2 text-xl filter blur-xs animate-pulse opacity-40">✦</div>
                    <span className="text-[9px] font-mono font-bold tracking-widest uppercase bg-accent-purple text-white px-2 py-0.5 rounded-full inline-block leading-none">Pro Studio Plan</span>
                    <h4 className="text-sm font-bold text-white">PixelMind Infinite Builder</h4>
                    <p className="text-[11px] text-gray-400">Lisensi diperpanjang otomatis pada tanggal 2 Juli 2026 mendatang.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 bg-bg3 border border-border rounded-xl text-center">
                      <p className="text-[10px] font-mono text-gray-500 uppercase">Kreativitas</p>
                      <p className="text-lg font-bold text-white mt-1">High Focus</p>
                    </div>

                    <div className="p-3.5 bg-bg3 border border-border rounded-xl text-center">
                      <p className="text-[10px] font-mono text-gray-500 uppercase">Speed Engine</p>
                      <p className="text-lg font-bold text-emerald-400 mt-1">Max Turbo</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 13: BILLING */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold font-sans tracking-tight">Paket & <span className="text-accent-purple-light">Billing Langganan</span></h2>
                <p className="text-xs text-gray-400 mt-1">Pilih paket lisensi terbaik sesuai dengan cakupan kebutuhan produksi visual modern Anda.</p>
              </div>

              {/* Grid 3 pricing cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Regular basic package */}
                <div className="p-6 bg-bg2 border border-border rounded-2xl flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <p className="text-[10px] font-mono text-gray-500 uppercase">Coba Gratis</p>
                    <h3 className="text-lg font-bold text-white">Starter Free</h3>
                    <p className="text-2xl font-bold font-mono text-white">Rp 0 <span className="text-xs text-gray-500">/ selamanya</span></p>
                    <p className="text-xs text-gray-400">Sempurna untuk hobi atau sekadar menjajal pipeline model.</p>
                    
                    <hr className="border-border my-4" />
                    
                    <ul className="space-y-2 text-[11px] text-gray-400 font-sans">
                      <li className="flex items-center gap-1.5">✓ 15 Kredit Generasi / hari</li>
                      <li className="flex items-center gap-1.5 font-mono text-[10px]">✓ Model fallback standard</li>
                      <li className="flex items-center gap-1.5 opacity-40">✗ Kecepatan render Turbo</li>
                    </ul>
                  </div>
                  <button
                    onClick={() => showToast('Anda telah berada di paket standar dasar.', 'info')}
                    className="w-full py-2 bg-bg3 text-xs text-gray-400 font-bold rounded-lg border border-border"
                  >
                    Paket Bawaan Sesi
                  </button>
                </div>

                {/* Main Pro studio package (High emphasis!) */}
                <div className="p-6 bg-bg2 border-2 border-accent-purple rounded-2xl flex flex-col justify-between space-y-6 relative">
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-accent-purple text-white px-3 py-1 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider">REKOMENDASI</div>
                  
                  <div className="space-y-3">
                    <p className="text-[10px] font-mono text-accent-purple-light uppercase font-bold">Terpopuler</p>
                    <h3 className="text-lg font-bold text-white">Pro Studio Studio</h3>
                    <p className="text-2xl font-bold font-mono text-white">Rp 149.000 <span className="text-xs text-gray-500">/ bulan</span></p>
                    <p className="text-xs text-gray-400">Dirancang untuk desainer profesional, seniman digital, dan tim agency indie.</p>
                    
                    <hr className="border-border my-4" />
                    
                    <ul className="space-y-2 text-[11px] text-gray-300 font-sans">
                      <li className="flex items-center gap-1.5 text-accent-purple-light font-bold">✓ 100 Kredit Generasi Sesi</li>
                      <li className="flex items-center gap-1.5 font-mono text-[10px]">✓ Prioritas Akses Gemini 2.5</li>
                      <li className="flex items-center gap-1.5">✓ Kecepatan render Turbo</li>
                      <li className="flex items-center gap-1.5">✓ Fitur Upscaler 4K & Batch</li>
                    </ul>
                  </div>
                  <button
                    onClick={() => showToast('Membuka gerbang pembayaran secure...', 'success')}
                    className="w-full py-2.5 bg-accent-purple hover:bg-indigo-600 transition text-xs font-bold text-white rounded-lg"
                  >
                    ✦ Daftar Langganan
                  </button>
                </div>

                {/* Team high enterprise package */}
                <div className="p-6 bg-bg2 border border-border rounded-2xl flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <p className="text-[10px] font-mono text-gray-500 uppercase">Perusahaan Besar</p>
                    <h3 className="text-lg font-bold text-white">Ultimate Team</h3>
                    <p className="text-2xl font-bold font-mono text-white">Rp 599.000 <span className="text-xs text-gray-500">/ bulan</span></p>
                    <p className="text-xs text-gray-400">Solusi visual lengkap untuk organisasi atau corporate kreatif premium.</p>
                    
                    <hr className="border-border my-4" />
                    
                    <ul className="space-y-2 text-[11px] text-gray-400 font-sans">
                      <li className="flex items-center gap-1.5">✓ Unlimited Render Generasi</li>
                      <li className="flex items-center gap-1.5">✓ 5 Akun Anggota Team Sync</li>
                      <li className="flex items-center gap-1.5">✓ Cloud backup galeri</li>
                      <li className="flex items-center gap-1.5">✓ SLA Response 1 jam support</li>
                    </ul>
                  </div>
                  <button
                    onClick={() => showToast('Menghubungi Tim Layanan Korporat PixelMind...', 'success')}
                    className="w-full py-2 bg-bg3 text-xs text-gray-300 hover:text-white border border-border rounded-lg transition"
                  >
                    Hubungi Tim Kami
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 14: SETTINGS */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'settings' && (
            <div className="p-6 bg-bg2 border border-border rounded-2xl space-y-6">
              <div>
                <h2 className="text-2xl font-bold font-sans tracking-tight">Sistem <span className="text-accent-purple-light">Pengaturan Studio</span></h2>
                <p className="text-xs text-gray-400 mt-1">Konfigurasikan integrasi API, hapus cache lokal, dan setel model komputasi gambar.</p>
              </div>

              <div className="space-y-4">
                
                {/* Gemini Secure API block */}
                <div className="p-4 bg-bg3 border border-border rounded-xl space-y-3">
                  <h4 className="text-xs font-bold font-mono text-gray-300 uppercase">🔐 Kunci Akses Google Gemini API</h4>
                  <p className="text-xs text-gray-400 leading-normal">
                    Masukkan API Key Anda di bawah ini. Key disimpan secara terenkripsi hanya pada storage browser lokal Anda dan tidak dikirimkan ke server pengumpul data manapun.
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="password"
                      placeholder={apiKey ? "Kunci akses Anda telah diamankan (sk-... atau AIza...)" : "Masukkan Gemini API Key pribadi Anda"}
                      value={inputKey}
                      onChange={(e) => setInputKey(e.target.value)}
                      className="flex-1 bg-bg2 border border-border rounded-lg px-3 py-2 text-xs text-white placeholder-gray-500 font-mono outline-none focus:border-accent-purple transition"
                    />
                    
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleSaveApiKey()}
                        className="px-4 py-2 bg-accent-purple hover:bg-indigo-600 transition text-xs font-bold text-white rounded-lg font-mono uppercase"
                      >
                        SIMPAN
                      </button>
                      {apiKey && (
                        <button
                          onClick={handleClearApiKey}
                          className="px-3 py-2 bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500 hover:text-white transition text-xs font-bold rounded-lg font-mono"
                        >
                          HAPUS KEY
                        </button>
                      )}
                    </div>
                  </div>

                  {apiKey ? (
                    <div className="text-[10px] text-emerald-400 font-mono flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-lg">
                      <CheckCheck className="h-4 w-4" />
                      <span>✓ API Key terdeteksi Aktif & siap generate dengan model Gemini 2.5!</span>
                    </div>
                  ) : (
                    <div className="text-[10px] text-amber-400 font-mono flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 p-2 rounded-lg">
                      <AlertTriangle className="h-4 w-4" />
                      <span>Kunci API kosong. Sistem akan menggunakan backup key server, namun dapat terhambat rate limit.</span>
                    </div>
                  )}
                </div>

                {/* Diagnostics and Hard Clean reset block */}
                <div className="p-4 bg-bg3 border border-border rounded-xl space-y-3">
                  <h4 className="text-xs font-bold text-rose-400 uppercase font-mono">⚠️ Zona Tindakan Kritis</h4>
                  <p className="text-xs text-gray-500">Hapus cache data sesi lokal, bersihkan semua koleksi galeri dan riwayat generate dari file browser.</p>
                  <button
                    onClick={() => {
                      if (window.confirm('Apakah Anda yakin ingin menghapus seluruh data dan mereset PixelMind?')) {
                        handleClearApiKey();
                        handleClearGallery();
                        localStorage.clear();
                        window.location.reload();
                      }
                    }}
                    className="px-4 py-2.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 text-rose-400 hover:text-white transition text-xs font-bold rounded-lg font-mono uppercase"
                  >
                    RESET TOTAL DATA STUDIO
                  </button>
                </div>

              </div>
            </div>
          )}

          {activeTab === 'export_files' && (() => {
            const htmlContent = `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PixelMind — Gemini AI Image Generator</title>
    <!-- Tailwind CSS Play CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Custom CSS File -->
    <link rel="stylesheet" href="style_ekspor.css">
    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
                        mono: ['"JetBrains Mono"', 'monospace'],
                    },
                    colors: {
                        brand: {
                            purple: '#8b5cf6',
                            'purple-light': '#a78bfa',
                            dark: '#0f0e17',
                            darker: '#09080d',
                            gray: '#1e1b29',
                            border: '#2e2a44',
                        }
                    }
                }
            }
        }
    </script>
</head>
<body class="bg-brand-darker text-gray-100 font-sans min-h-screen flex flex-col selection:bg-brand-purple selection:text-white">

    <!-- Glow Effect -->
    <div class="fixed top-0 left-1/4 w-[500px] h-[500px] bg-brand-purple/10 rounded-full blur-[150px] -z-10 pointer-events-none"></div>

    <div class="flex-1 flex flex-col max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <header class="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 mb-8 border-b border-brand-border">
            <div class="flex items-center gap-3">
                <div class="w-11 h-11 rounded-2xl bg-gradient-to-tr from-brand-purple to-cyan-500 flex items-center justify-center font-mono font-extrabold text-white text-xl tracking-wider">PM</div>
                <div>
                    <h1 class="text-lg font-bold tracking-tight font-mono text-white leading-none">Pixel<span class="text-brand-purple-light">Mind</span></h1>
                    <p class="text-[11px] text-gray-500 font-mono tracking-wider mt-1">Single-Page Gemini Image Generator</p>
                </div>
            </div>
            <div class="flex items-center gap-3 w-full sm:w-auto">
                <input type="password" id="geminiApiKey" placeholder="Masukkan Gemini API Key (AIzaSy...)" class="w-full bg-brand-gray border border-brand-border rounded-xl text-xs px-3 py-2 outline-none font-mono">
                <button id="btnSaveKey" class="px-4 py-2 bg-brand-purple hover:bg-brand-purple-light text-white font-bold text-xs rounded-lg">Simpan</button>
            </div>
        </header>

        <main class="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <section class="lg:col-span-5 space-y-4">
                <textarea id="promptInput" placeholder="Tuliskan prompt deskripsi Anda disini..." class="w-full h-32 bg-brand-gray border border-brand-border rounded-xl p-3 text-xs text-white outline-none"></textarea>
                <select id="styleSelector" class="w-full bg-brand-dark border border-brand-border rounded-xl px-3 py-2 text-xs text-white">
                    <option value="Photorealistic">📷 Fotorealistik</option>
                    <option value="Digital Art">🎨 Seni Digital</option>
                    <option value="Watercolor">💧 Cat Air</option>
                </select>
                <button id="btnGenerate" class="w-full py-3 bg-brand-purple hover:bg-brand-purple-light text-white font-bold rounded-xl text-xs">Generate Gambar AI</button>
            </section>
            
            <section class="lg:col-span-7">
                <div class="p-6 bg-brand-gray border border-brand-border rounded-2xl flex flex-col min-h-[300px] items-center justify-center">
                    <img id="outputImage" src="" alt="Gemini Output" class="max-w-full rounded-xl hidden">
                    <p id="previewIdle" class="text-xs text-slate-500">Hasil gambar akan tampil di sini...</p>
                </div>
            </section>
        </main>
    </div>
</body>
</html>`;

            const cssContent = `/* 
==========================================================================
PixelMind — Visual Stylesheet & Aesthetic Palette
==========================================================================
*/
:root {
  --font-sans: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}
body {
  margin: 0;
  padding: 0;
  background-color: #09080d;
}
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-thumb {
  background: #1e1b29;
  border-radius: 4px;
}`;

            const jsContent = `/**
 * PixelMind — Gemini AI Image Generator
 * Client-Side JavaScript API Integrator using Fetch REST API
 */
document.addEventListener("DOMContentLoaded", () => {
    const btnGenerate = document.getElementById("btnGenerate");
    const promptInput = document.getElementById("promptInput");
    const styleSelector = document.getElementById("styleSelector");
    const outputImage = document.getElementById("outputImage");
    const previewIdle = document.getElementById("previewIdle");

    btnGenerate.addEventListener("click", async () => {
        const apiKey = localStorage.getItem("pixelmind_api_key") || document.getElementById("geminiApiKey").value;
        const prompt = promptInput.value.trim();
        if (!apiKey || !prompt) return alert("Harap isi API Key dan Prompt terlebih dahulu!");

        try {
            const style = styleSelector.value;
            const fullPrompt = style === "Photorealistic" ? prompt + ", photorealistic look, 8k" : prompt + ", style of " + style;
            const url = \`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=\${apiKey}\`;

            const response = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: fullPrompt }] }],
                    config: { imageConfig: { aspectRatio: "1:1" } }
                })
            });
            const data = await response.json();
            const base64Image = data.candidates[0].content.parts.find(p => p.inlineData).inlineData.data;
            
            outputImage.src = "data:image/png;base64," + base64Image;
            outputImage.classList.remove("hidden");
            previewIdle.classList.add("hidden");
        } catch (e) {
            alert("Gagal melakukan generate: " + e.message);
        }
    });
});`;

            const activeContent = selectedFileCode === 'html' ? htmlContent : selectedFileCode === 'css' ? cssContent : jsContent;

            const triggerDownloadLocal = (fileName: string, content: string) => {
              const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = fileName;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              URL.revokeObjectURL(url);
              showToast(`File ${fileName} berhasil diunduh!`, 'success');
            };

            const copyCodeClipboard = (content: string) => {
              navigator.clipboard.writeText(content);
              showToast('Kode berhasil disalin ke clipboard!', 'success');
            };

            return (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold font-sans tracking-tight">Ekspor <span className="bg-gradient-to-r from-accent-purple-light to-cyan-400 bg-clip-text text-transparent">3 File Lengkap</span></h2>
                  <p className="text-xs text-gray-400 mt-1">Gunakan 3 file mandiri ini (HTML, CSS, dan JS) untuk menjalankan Image Generator secara offline atau lokal di komputer Anda sendiri menggunakan Gemini Key Anda.</p>
                </div>

                {/* Info Card */}
                <div className="p-5 bg-gradient-to-r from-accent-purple/10 to-transparent border border-accent-purple/30 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-accent-purple-light" />
                      Cara Menjalankan Secara Lokal
                    </h4>
                    <p className="text-xs text-gray-300 leading-relaxed max-w-2xl">
                      1. Unduh ketiga file di bawah ini ke dalam satu folder yang sama di komputer Anda.<br />
                      2. Hubungkan koneksi internet dan buka file <code className="font-mono text-cyan-400 text-[11px] bg-bg3/60 px-1.5 py-0.5 rounded">index_ekspor.html</code> (bisa double click langsung).<br />
                      3. Masukkan Gemini API Key pribadi Anda di bagian atas halaman web, lalu render gambar tak terhingga!
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => triggerDownloadLocal('index_ekspor.html', htmlContent)}
                      className="px-3 py-2 bg-accent-purple/95 hover:bg-accent-purple text-white font-bold text-[11px] rounded-lg transition uppercase flex items-center gap-1.5 font-mono"
                    >
                      <Download className="h-3.5 w-3.5" /> HTML
                    </button>
                    <button
                      onClick={() => triggerDownloadLocal('style_ekspor.css', cssContent)}
                      className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] rounded-lg transition uppercase flex items-center gap-1.5 font-mono"
                    >
                      <Download className="h-3.5 w-3.5" /> CSS
                    </button>
                    <button
                      onClick={() => triggerDownloadLocal('app_ekspor.js', jsContent)}
                      className="px-3 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[11px] rounded-lg transition uppercase flex items-center gap-1.5 font-mono"
                    >
                      <Download className="h-3.5 w-3.5" /> JS
                    </button>
                  </div>
                </div>

                {/* Visual Code Viewer block */}
                <div className="bg-bg2 border border-border rounded-2xl overflow-hidden shadow-xl flex flex-col">
                  {/* File selectors */}
                  <div className="bg-bg3 border-b border-border px-4 py-2 flex items-center justify-between">
                    <div className="flex gap-1">
                      {['html', 'css', 'js'].map((type) => (
                        <button
                          key={type}
                          onClick={() => setSelectedFileCode(type as any)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold uppercase transition ${selectedFileCode === type ? 'bg-bg text-accent-purple-light border border-border' : 'text-gray-400 hover:text-white hover:bg-bg/40'}`}
                        >
                          {type === 'html' ? 'index_ekspor.html' : type === 'css' ? 'style_ekspor.css' : 'app_ekspor.js'}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => copyCodeClipboard(activeContent)}
                      className="px-3 py-1.5 bg-bg hover:bg-bg/85 border border-border text-gray-300 hover:text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
                    >
                      <Copy className="h-3.5 w-3.5 text-accent-purple-light" />
                      <span>Salin Kode</span>
                    </button>
                  </div>

                  {/* Code Block display */}
                  <pre className="p-6 overflow-x-auto text-xs font-mono text-gray-300 bg-bg/70 leading-relaxed max-h-[420px] scrollbar select-text cursor-text">
                    <code>{activeContent}</code>
                  </pre>
                </div>
              </div>
            );
          })()}

        </main>
      </div>

      {/* ──────────────────────────────────────────────────────── */}
      {/* MODAL WINDOWS: FULL GALLERY RESOLUTION DETAIL ZOOM VIEW */}
      {/* ──────────────────────────────────────────────────────── */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-bg2 border border-border rounded-2xl overflow-hidden shadow-2xl relative flex flex-col animate-scaleUp"
          >
            {/* Close upper corner */}
            <button
              onClick={() => setZoomImage(null)}
              className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-accent-purple text-gray-400 hover:text-white z-10 rounded-full transition"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Main Picture Frame */}
            <div className="max-h-[460px] overflow-hidden bg-black flex items-center justify-center border-b border-border">
              <img
                src={zoomImage.url}
                alt={zoomImage.prompt}
                referrerPolicy="no-referrer"
                className="object-contain w-full h-full max-h-[450px]"
              />
            </div>

            {/* Footer Detailed textual tags info */}
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-center text-[10px] font-mono text-gray-500 uppercase tracking-wider">
                <span>Rasio: {zoomImage.ratio}</span>
                <span>Dimensi: {zoomImage.resolution}</span>
                <span>Gaya: {zoomImage.style}</span>
              </div>
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-accent-purple-light font-mono uppercase tracking-widest">Prompt Deskripsi Induk</h4>
                <p className="text-xs text-gray-200 leading-relaxed bg-bg3 p-3.5 border border-border rounded-xl select-all select-text font-normal font-sans">
                  "{zoomImage.prompt}"
                </p>
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-1 border-t border-border/60">
                <span className="text-[10px] font-mono text-gray-400">Dibuat pada: {zoomImage.createdTime}</span>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => handleDownloadImage(zoomImage.url, `pixelmind_${zoomImage.id}.png`)}
                    className="flex-1 sm:flex-initial py-2 px-4 bg-accent-purple hover:bg-indigo-600 text-xs font-bold rounded-lg text-white transition flex items-center justify-center gap-1.5"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download HD</span>
                  </button>
                  <button
                    onClick={() => {
                      handleToggleFavorite(zoomImage.id);
                      setZoomImage(prev => prev ? { ...prev, isFavorite: !prev.isFavorite } : null);
                    }}
                    className="px-3 py-2 bg-bg3 border border-border text-rose-500 rounded-lg hover:bg-bg4 transition flex items-center justify-center"
                    title="Beri status favorit"
                  >
                    <Heart className={`h-4.5 w-4.5 ${zoomImage.isFavorite ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    onClick={() => handleShareWhatsApp(zoomImage.url, zoomImage.prompt)}
                    className="px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/20 transition flex items-center justify-center"
                    title="Share WA"
                  >
                    <Share2 className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* TOAST PANEL BAR */}
      {/* ──────────────────────────────────────────────────────── */}
      {toast.show && (
        <div className="fixed bottom-6 right-6 px-4 py-3 rounded-xl shadow-lg border backdrop-blur-xl z-55 flex items-center gap-2 animate-slideIn bg-bg3 border-border">
          <div className={`w-2 h-2 rounded-full ${toast.type === 'success' ? 'bg-emerald-400 animate-ping' : toast.type === 'error' ? 'bg-rose-500' : 'bg-accent-purple-light animate-ping'}`}></div>
          <span className="text-xs font-sans font-medium text-gray-200 pr-1">{toast.message}</span>
        </div>
      )}

    </div>
  );
}
