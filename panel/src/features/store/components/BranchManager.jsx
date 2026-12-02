import React, { useState, useEffect } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import {
  Building2,
  Plus,
  Search,
  Store,
  TrendingUp,
  Percent,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Edit2,
  Trash2,
  Loader2,
  AlertCircle,
  ShieldCheck,
  MapPin,
  Calendar,
  Layers,
  ArrowRight,
  RefreshCw,
  X,
  Network,
  Crown
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { getBranches, createBranch, updateBranch, deleteBranch } from '@/services/storeService';
import { linkUserToStore } from '@/services/crmService';
import { useNavigate, useOutletContext } from 'react-router-dom';
import HeaderF from '@/components/layouts/HeaderF'
import DialogWindows from '@/components/common/misc/DialogWindows.jsx';


export default function BranchManager() {
  const { userProfile, refreshProfile } = useAuth();
  const outletContext = useOutletContext() || {};
  const currentStoreId = outletContext.storeId || userProfile?.storeId;
  const currentStore = userProfile?.store;

  const navigate = useNavigate();

  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'PASSIVE'

  // Modals & form state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [dialogConfig, setDialogConfig] = useState(null);

  // Create Form State
  const [newBranchData, setNewBranchData] = useState({
    name: '',
    storeType: 'BRANCH',
    royaltyRate: '0.00',
    industry: currentStore?.industry || 'RESTAURANT',
  });

  // Edit Form State
  const [editFormData, setEditFormData] = useState({
    name: '',
    storeType: 'BRANCH',
    royaltyRate: '0.00',
    isActive: true,
  });

  const fetchBranchList = async () => {
    if (!currentStoreId) return;
    setLoading(true);
    try {
      const data = await getBranches(currentStoreId);
      setBranches(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching branches:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranchList();
  }, [currentStoreId]);

  const handleCreateBranch = async (e) => {
    e.preventDefault();
    if (!newBranchData.name.trim()) return;

    setActionLoading(true);
    try {
      await createBranch(currentStoreId, {
        name: newBranchData.name.trim(),
        storeType: newBranchData.storeType || 'BRANCH',
        royaltyRate: String(newBranchData.royaltyRate || '0.00'),
        industry: newBranchData.industry || currentStore?.industry,
      });

      setIsCreateModalOpen(false);
      setNewBranchData({
        name: '',
        storeType: 'BRANCH',
        royaltyRate: '5.00',
        industry: currentStore?.industry || 'RESTAURANT',
      });
      await fetchBranchList();
    } catch (err) {
      console.error('Create branch error:', err);
      alert('İşletme oluşturulurken bir hata oluştu: ' + (err.message || 'Bilinmeyen hata'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenEdit = (branch) => {
    setSelectedBranch(branch);
    setEditFormData({
      name: branch.name || '',
      storeType: branch.storeType || 'BRANCH',
      royaltyRate: branch.royaltyRate || '0.00',
      isActive: branch.isActive ?? true,
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateBranch = async (e) => {
    e.preventDefault();
    if (!selectedBranch || !editFormData.name.trim()) return;

    setActionLoading(true);
    try {
      await updateBranch(currentStoreId, selectedBranch.id, {
        name: editFormData.name.trim(),
        storeType: editFormData.storeType || 'BRANCH',
        royaltyRate: String(editFormData.royaltyRate || '0.00'),
        isActive: Boolean(editFormData.isActive),
      });

      setIsEditModalOpen(false);
      setSelectedBranch(null);
      await fetchBranchList();
    } catch (err) {
      console.error('Update branch error:', err);
      alert('İşletme güncellenirken bir hata oluştu: ' + (err.message || 'Bilinmeyen hata'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteBranch = (branch) => {
    setDialogConfig({
      type: 'danger',
      title: 'Şubeyi Sil',
      message: `"${branch.name}" şubesini merkez ağınızdan silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`,
      confirmText: 'Evet, Sil',
      cancelText: 'Vazgeç',
      onConfirm: async () => {
        try {
          await deleteBranch(currentStoreId, branch.id);
          setDialogConfig(null);
          await fetchBranchList();
        } catch (err) {
          alert('Şube silinirken hata oluştu: ' + (err.message || ''));
        }
      },
      onCancel: () => setDialogConfig(null)
    });
  };

  const handleSwitchToBranch = async (branch) => {
    try {
      setActionLoading(true);
      await linkUserToStore(userProfile.id, branch.id);
      await refreshProfile();
      navigate('/mypanel');
    } catch (err) {
      console.error('Switch store error:', err);
      alert('Şubeye geçiş yapılırken hata oluştu.');
    } finally {
      setActionLoading(false);
    }
  };

  // Filter branches
  const filteredBranches = branches.filter((b) => {
    const matchesSearch = b.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.slug?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.owner?.name?.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (statusFilter === 'ACTIVE') return b.isActive !== false;
    if (statusFilter === 'PASSIVE') return b.isActive === false;
    return true;
  });

  const activeCount = branches.filter(b => b.isActive !== false).length;
  const passiveCount = branches.filter(b => b.isActive === false).length;
  const avgRoyalty = branches.length > 0
    ? (branches.reduce((sum, b) => sum + (parseFloat(b.royaltyRate) || 0), 0) / branches.length).toFixed(1)
    : '0.0';

  return (
    <div className="w-full flex-1 flex flex-col h-full overflow-hidden bg-[#fafafa]">
      {/* Header */}
      <HeaderF
        title="Şubeler & Franchise Yönetimi"
        description="Merkeze bağlı şubelerinizi görüntüleyin, komisyon (royalty) oranlarını düzenleyin ve yeni franchise şubeleri tanımlayın."
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Şube adı, slug veya yönetici ara..."
      >
        <div className="flex items-center gap-2">
          <button
            onClick={fetchBranchList}
            disabled={loading}
            className="p-2 text-zinc-500 hover:text-zinc-800 bg-white border border-zinc-200 rounded-xl hover:bg-zinc-50 transition-colors shadow-xs"
            title="Yenile"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-sm font-medium rounded-xl shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Yeni Şube Tanımla</span>
          </button>
        </div>
      </HeaderF>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {/* KPI Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Toplam Şube</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-bold text-zinc-900">{branches.length}</span>
                <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  {activeCount} Aktif
                </span>
                {passiveCount > 0 && (
                  <span className="text-xs font-medium text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-full">
                    {passiveCount} Pasif
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
              <Percent className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Ortalama Royalty Payı</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-bold text-zinc-900">%{avgRoyalty}</span>
                <span className="text-xs text-zinc-500">merkez komisyonu</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Merkez Modeli</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-xl font-bold text-zinc-900">
                  {currentStore?.storeType === 'HQ' ? 'Merkez (HQ)' : 'Franchise Ağı'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 border-b border-zinc-200 pb-3">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${statusFilter === 'ALL'
              ? 'bg-zinc-900 text-white shadow-xs'
              : 'text-zinc-600 hover:bg-zinc-100'
              }`}
          >
            Tüm Şubeler ({branches.length})
          </button>
          <button
            onClick={() => setStatusFilter('ACTIVE')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${statusFilter === 'ACTIVE'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-zinc-600 hover:bg-zinc-100'
              }`}
          >
            Aktif ({activeCount})
          </button>
          <button
            onClick={() => setStatusFilter('PASSIVE')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${statusFilter === 'PASSIVE'
              ? 'bg-zinc-800 text-white shadow-xs'
              : 'text-zinc-600 hover:bg-zinc-100'
              }`}
          >
            Pasif ({passiveCount})
          </button>
        </div>

        {/* Branch Cards Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-zinc-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            <span className="text-sm">Şube ağı yükleniyor...</span>
          </div>
        ) : filteredBranches.length === 0 ? (
          <div className="bg-white border border-dashed border-zinc-300 rounded-3xl p-12 text-center flex flex-col items-center justify-center max-w-lg mx-auto mt-6">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Building2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-zinc-900 mb-1">
              {searchQuery ? 'Eşleşen şube bulunamadı' : 'Henüz bağlı şube yok'}
            </h3>
            <p className="text-sm text-zinc-500 mb-6 max-w-xs">
              {searchQuery
                ? 'Arama kriterlerinizi değiştirerek tekrar deneyebilirsiniz.'
                : 'Merkezinize bağlı yeni bir franchise veya şube ekleyerek çoklu mağaza yönetimine başlayın.'}
            </p>
            {!searchQuery && (
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl shadow-xs transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>İlk Şubeyi Tanımla</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredBranches.map((branch) => (
              <m.div
                key={branch.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-zinc-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
              >
                {/* Card Top */}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-700 font-bold text-sm shrink-0">
                        {branch.storeType === 'HUB' ? (
                          <Network className="w-5 h-5 text-purple-600" />
                        ) : (
                          <Store className="w-5 h-5 text-emerald-600" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-semibold text-zinc-900 text-base leading-tight group-hover:text-indigo-600 transition-colors">
                            {branch.name}
                          </h4>
                          {branch.storeType === 'HUB' && (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-purple-100 text-purple-700">
                              HUB
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-zinc-400">/{branch.slug}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${branch.isActive !== false
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                          : 'bg-zinc-100 text-zinc-600 border border-zinc-200'
                          }`}
                      >
                        {branch.isActive !== false ? (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            Aktif
                          </>
                        ) : (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400"></span>
                            Pasif
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Branch Details */}
                  <div className="space-y-2 text-xs text-zinc-600 mt-4 bg-zinc-50/70 p-3 rounded-xl border border-zinc-100">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400 flex items-center gap-1.5">
                        <Percent className="w-3.5 h-3.5 text-amber-500" />
                        Royalty Payı:
                      </span>
                      <span className="font-semibold text-zinc-800">
                        %{parseFloat(branch.royaltyRate || 0).toFixed(2)}
                      </span>
                    </div>

                    {branch.owner && (
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-400">Şube Yöneticisi:</span>
                        <span className="font-medium text-zinc-700 truncate max-w-[140px]" title={branch.owner.email}>
                          {branch.owner.name || branch.owner.email}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Sektör / Paket:</span>
                      <span className="font-medium text-zinc-700">
                        {branch.industry || 'Standart'} / {branch.subscriptionType || 'STANDART'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-5 py-3 bg-zinc-50/50 border-t border-zinc-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(branch)}
                      className="p-1.5 text-zinc-500 hover:text-indigo-600 hover:bg-white rounded-lg transition-colors"
                      title="Şubeyi Düzenle"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteBranch(branch)}
                      className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-white rounded-lg transition-colors"
                      title="Şubeyi Sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    onClick={() => handleSwitchToBranch(branch)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-indigo-50 text-indigo-700 border border-zinc-200 hover:border-indigo-200 rounded-lg text-xs font-medium shadow-2xs transition-all cursor-pointer"
                  >
                    <span>Panele Geç</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </m.div>
            ))}
          </div>
        )}
      </div>

      {/* CREATE BRANCH MODAL */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <m.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-zinc-200 overflow-hidden"
            >
              <div className="flex items-center justify-between p-5 border-b border-zinc-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <h3 className="font-semibold text-zinc-900 text-base">Yeni Şube Tanımla</h3>
                </div>
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="p-1 text-zinc-400 hover:text-zinc-600 rounded-lg hover:bg-zinc-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateBranch} className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Şube Adı <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Kadıköy Şubesi"
                    value={newBranchData.name}
                    onChange={(e) => setNewBranchData({ ...newBranchData, name: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                  />
                  <span className="text-[11px] text-zinc-400 mt-1 block">
                    Benzersiz şube slug'ı otomatik oluşturulacaktır.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    İşletme Türü
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className={`flex flex-col p-3 rounded-xl border text-left cursor-pointer transition-all ${newBranchData.storeType === 'BRANCH'
                      ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600'
                      : 'border-zinc-200 hover:border-zinc-300'
                      }`}>
                      <input
                        type="radio"
                        name="createStoreType"
                        value="BRANCH"
                        checked={newBranchData.storeType === 'BRANCH'}
                        onChange={() => setNewBranchData({ ...newBranchData, storeType: 'BRANCH' })}
                        className="sr-only"
                      />
                      <span className="font-semibold text-xs text-zinc-900 flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5 text-emerald-600" />
                        Uç Şube
                      </span>
                      <span className="text-[10px] text-zinc-500 mt-1">
                        Standart satış ve operasyon noktası (alt şube açamaz)
                      </span>
                    </label>

                    <label className={`flex flex-col p-3 rounded-xl border text-left cursor-pointer transition-all ${newBranchData.storeType === 'HUB'
                      ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600'
                      : 'border-zinc-200 hover:border-zinc-300'
                      }`}>
                      <input
                        type="radio"
                        name="createStoreType"
                        value="HUB"
                        checked={newBranchData.storeType === 'HUB'}
                        onChange={() => setNewBranchData({ ...newBranchData, storeType: 'HUB' })}
                        className="sr-only"
                      />
                      <span className="font-semibold text-xs text-zinc-900 flex items-center gap-1.5">
                        <Network className="w-3.5 h-3.5 text-purple-600" />
                        Hub / Düğüm
                      </span>
                      <span className="text-[10px] text-zinc-500 mt-1">
                        Bağlı işletme + kendi altında alt şubeler açabilir
                      </span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Royalty / Komisyon Oranı (%)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      placeholder="5.00"
                      value={newBranchData.royaltyRate}
                      onChange={(e) => setNewBranchData({ ...newBranchData, royaltyRate: e.target.value })}
                      className="w-full px-3.5 py-2 pl-8 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                    />
                    <Percent className="w-4 h-4 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  </div>
                  <span className="text-[11px] text-zinc-400 mt-1 block">
                    Şubenin cirosundan merkeze aktarılacak franchise payı.
                  </span>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 rounded-xl transition-colors"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-xl shadow-xs transition-all"
                  >
                    {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Şubeyi Oluştur</span>
                  </button>
                </div>
              </form>
            </m.div>
          </div>
        )}
      </AnimatePresence>

      {/* EDIT BRANCH MODAL */}
      <AnimatePresence>
        {isEditModalOpen && selectedBranch && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <m.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-zinc-200 overflow-hidden"
            >
              <div className="flex items-center justify-between p-5 border-b border-zinc-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Edit2 className="w-4 h-4" />
                  </div>
                  <h3 className="font-semibold text-zinc-900 text-base">Şubeyi Düzenle</h3>
                </div>
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="p-1 text-zinc-400 hover:text-zinc-600 rounded-lg hover:bg-zinc-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleUpdateBranch} className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">Şube Adı</label>
                  <input
                    type="text"
                    required
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    İşletme Türü
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className={`flex flex-col p-3 rounded-xl border text-left cursor-pointer transition-all ${editFormData.storeType === 'BRANCH'
                      ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600'
                      : 'border-zinc-200 hover:border-zinc-300'
                      }`}>
                      <input
                        type="radio"
                        name="editStoreType"
                        value="BRANCH"
                        checked={editFormData.storeType === 'BRANCH'}
                        onChange={() => setEditFormData({ ...editFormData, storeType: 'BRANCH' })}
                        className="sr-only"
                      />
                      <span className="font-semibold text-xs text-zinc-900 flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5 text-emerald-600" />
                        Uç Şube
                      </span>
                      <span className="text-[10px] text-zinc-500 mt-1">
                        Standart operasyon (alt şube açamaz)
                      </span>
                    </label>

                    <label className={`flex flex-col p-3 rounded-xl border text-left cursor-pointer transition-all ${editFormData.storeType === 'HUB'
                      ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600'
                      : 'border-zinc-200 hover:border-zinc-300'
                      }`}>
                      <input
                        type="radio"
                        name="editStoreType"
                        value="HUB"
                        checked={editFormData.storeType === 'HUB'}
                        onChange={() => setEditFormData({ ...editFormData, storeType: 'HUB' })}
                        className="sr-only"
                      />
                      <span className="font-semibold text-xs text-zinc-900 flex items-center gap-1.5">
                        <Network className="w-3.5 h-3.5 text-purple-600" />
                        Hub / Düğüm
                      </span>
                      <span className="text-[10px] text-zinc-500 mt-1">
                        Kendi altında alt şubeler açabilir
                      </span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Royalty / Komisyon Oranı (%)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={editFormData.royaltyRate}
                      onChange={(e) => setEditFormData({ ...editFormData, royaltyRate: e.target.value })}
                      className="w-full px-3.5 py-2 pl-8 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                    />
                    <Percent className="w-4 h-4 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-zinc-50 rounded-xl border border-zinc-200/70">
                  <div>
                    <span className="text-xs font-semibold text-zinc-800 block">Şube Durumu</span>
                    <span className="text-[11px] text-zinc-400">Pasif şubelerin erişimi kısıtlanır</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editFormData.isActive}
                      onChange={(e) => setEditFormData({ ...editFormData, isActive: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 rounded-xl transition-colors"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-xl shadow-xs transition-all"
                  >
                    {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Kaydet</span>
                  </button>
                </div>
              </form>
            </m.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation Dialog */}
      {dialogConfig && (
        <DialogWindows
          isOpen={true}
          type={dialogConfig.type}
          title={dialogConfig.title}
          message={dialogConfig.message}
          confirmText={dialogConfig.confirmText}
          cancelText={dialogConfig.cancelText}
          onConfirm={dialogConfig.onConfirm}
          onClose={dialogConfig.onCancel}
        />
      )}
    </div>
  );
}
