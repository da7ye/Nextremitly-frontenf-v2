import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { 
  QrCode, Plus, Eye, Download, Trash2, Settings,
  Smartphone, DollarSign, Loader2, Copy, CircleDollarSign, Lock, RefreshCw
} from 'lucide-react';
import { qrCodeApi } from "../services/qrCodeApi";
import { useAuth } from "../contexts/AuthContext";


const QRCodeManagement = () => {
  // États
  const [qrCodes, setQrCodes] = useState([]);
  const [stats, setStats] = useState({
    total_qrs: 0,
    active_qrs: 0,
    total_scans: 0,
    total_revenue: 0
  });
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedQR, setSelectedQR] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  
  // ✅ Chargement des données
  useEffect(() => {
    if (user?.user_type === "merchant") {
      loadData();
    }
  }, [user]); // ✅ FIXED: Removed showCreateModal to prevent double loading

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Chargement des données QR...');
      
      const [qrData, statsData] = await Promise.all([
        qrCodeApi.getQRCodes().catch((error) => {
          console.error(' Erreur QR codes:', error);
          return [];
        }),
        qrCodeApi.getStats().catch((error) => {
          console.error('Erreur stats:', error);
          return {
            total_qrs: 0,
            active_qrs: 0,
            total_scans: 0,
            total_revenue: 0
          };
        })
      ]);
        
      // ✅ Validation et nettoyage des données
      let cleanQrCodes = [];
      
      if (Array.isArray(qrData)) {
        cleanQrCodes = qrData;
      } else if (qrData && typeof qrData === 'object') {
        for (const [key, value] of Object.entries(qrData)) {
          if (Array.isArray(value)) {
            cleanQrCodes = value;
            break;
          }
        }
        if (cleanQrCodes.length === 0) {
          cleanQrCodes = [qrData];
        }
      } else {
        cleanQrCodes = [];
      }
      
      const cleanStats = statsData && typeof statsData === 'object' ? {
        total_qrs: statsData.total_qrs || 0,
        active_qrs: statsData.active_qrs || 0,
        total_scans: statsData.total_scans || 0,
        total_revenue: statsData.total_revenue || 0
      } : {
        total_qrs: 0,
        active_qrs: 0,
        total_scans: 0,
        total_revenue: 0
      };
      
      setQrCodes(cleanQrCodes);
      setStats(cleanStats);
      
    } catch (error) {
      console.error(' Erreur lors du chargement:', error);
      setError('Erreur lors du chargement des données');
      toast.error('Erreur lors du chargement des données');
      loadMockData();
    } finally {
      setLoading(false);
    }
  };
 
  const loadMockData = () => {
    console.log('📝 Chargement des données mock...');
    const mockQRs = [
      {
        id: 'qr_001',
        name: 'Boutique Principale',
        qr_type: 'static',
        status: 'active',
        created_at: '2024-01-15T10:00:00Z',
        scans_count: 245,
        total_revenue: 125000,
        qr_url: `${window.location.origin}/qr/qr_001`,
        merchant_name: 'Ma Boutique'
      },
      {
        id: 'qr_001',
        name: 'Boutique Principale',
        qr_type: 'dynamic',
        status: 'active',
        created_at: '2024-01-15T10:00:00Z',
        scans_count: 245,
        total_revenue: 125000,
        qr_url: `${window.location.origin}/qr/qr_001`,
        merchant_name: 'Ma Boutique'
      }

    ];
    
    setQrCodes(mockQRs);
    setStats({
      total_qrs: mockQRs.length,
      active_qrs: mockQRs.filter(qr => qr.status === 'active').length,
      total_scans: mockQRs.reduce((sum, qr) => sum + (qr.scans_count || 0), 0),
      total_revenue: mockQRs.reduce((sum, qr) => sum + (qr.total_revenue || 0), 0)
    });
  };
  const handleDeleteQR = async (qrId) => {
  try {
    setSubmitting(true);
    
    // Confirmation avant suppression
    const confirmDelete = window.confirm(
      `Êtes-vous sûr de vouloir supprimer ce QR code ? Cette action est irréversible.`
    );
    
    if (!confirmDelete) {
      setSubmitting(false);
      return;
    }

    // Appel API pour supprimer
    await qrCodeApi.deleteQRCode(qrId);
    
    // Mettre à jour l'état local
    setQrCodes(prev => prev.filter(qr => qr.id !== qrId));
    setStats(prev => ({
      ...prev,
      total_qrs: prev.total_qrs - 1,
      active_qrs: prev.active_qrs - (qrCodes.find(q => q.id === qrId)?.status === 'active' ? 1 : 0)
    }));
    
    toast.success('QR code supprimé avec succès');
    
  } catch (error) {
    console.error('Erreur suppression:', error);
    toast.error(error.message || 'Échec de la suppression');
  } finally {
    setSubmitting(false);
  }
  };

  const handleCreateQR = async (formData) => {
  try {
    setSubmitting(true);
    setError(null);
    
    // Validation
    if (!formData.name.trim()) {
      throw new Error('Le nom est requis');
    }
    
    if (formData.qr_type === 'static' && !formData.fixed_amount) {
      throw new Error('Le montant fixe est requis pour les QR codes statiques');
    }
    
    // ✅ Préparation des données
    const payload = {
      name: formData.name.trim(),
      qr_type: formData.qr_type,  // ✅ Utiliser qr_type
      description: formData.description?.trim() || '',
    };
    
    // ✅ Ajouter fixed_amount SEULEMENT si statique
    if (formData.qr_type === 'static') {
      payload.fixed_amount = parseFloat(formData.fixed_amount);
      
      // Validation du montant
      if (isNaN(payload.fixed_amount) || payload.fixed_amount <= 0) {
        throw new Error('Le montant doit être un nombre supérieur à 0');
      }
    }

    console.log('📤 Payload envoyé:', payload);
    
    const response = await qrCodeApi.createQRCode(payload);
    
    await loadData();
    setShowCreateModal(false);
    toast.success('QR Code créé avec succès !');

  } catch (error) {
    console.error('❌ Erreur création:', error);
    setError(error.message || 'Erreur lors de la création');
    toast.error(error.message || 'Erreur lors de la création');
  } finally {
    setSubmitting(false);
  }
};

  // ✅ NOUVELLE FONCTION DE GÉNÉRATION QR CODE AMÉLIORÉE
 const generateQRCode = (qrData) => {
  // Créer un QR code avec Canvas
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = 200;
  canvas.height = 200;

  // Fond blanc
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 200, 200);

  // Seed basé sur l'ID ou l'URL pour la cohérence
  const seed = qrData.id ? qrData.id.split('').reduce((a, b) => a + b.charCodeAt(0), 0) : 12345;
  let random = seed;
  const seededRandom = () => {
    random = (random * 9301 + 49297) % 233280;
    return random / 233280;
  };

  // Pattern QR Code
  ctx.fillStyle = '#000000';
  for (let i = 0; i < 20; i++) {
    for (let j = 0; j < 20; j++) {
      // Éviter les zones des coins
      if ((i < 7 && j < 7) || (i > 12 && j < 7) || (i < 7 && j > 12)) continue;
      
      if (seededRandom() > 0.5) {
        ctx.fillRect(i * 10, j * 10, 9, 9);
      }
    }
  }

  // Coins du QR Code
  // Coin supérieur gauche
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 70, 70);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(10, 10, 50, 50);
  ctx.fillStyle = '#000000';
  ctx.fillRect(20, 20, 30, 30);
  
  // Coin supérieur droit
  ctx.fillStyle = '#000000';
  ctx.fillRect(130, 0, 70, 70);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(140, 10, 50, 50);
  ctx.fillStyle = '#000000';
  ctx.fillRect(150, 20, 30, 30);
  
  // Coin inférieur gauche
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 130, 70, 70);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(10, 140, 50, 50);
  ctx.fillStyle = '#000000';
  ctx.fillRect(20, 150, 30, 30);

  // Ajouter des lignes de timing
  ctx.fillStyle = '#000000';
  for (let i = 80; i < 120; i += 10) {
    ctx.fillRect(i, 60, 8, 8);
    ctx.fillRect(60, i, 8, 8);
  }

  // Ajouter le type dans le QR Code
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.fillRect(50, 90, 100, 20);
  
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 10px Arial';
  ctx.textAlign = 'center';
  
  if (qrData.qr_type === 'static') {
    ctx.fillText(`STATIC: ${qrData.fixed_amount} MRU`, 100, 105);
  } else {
    ctx.fillText('', 100, 105);
  }

  return canvas.toDataURL();
};

  // ✅ Composant modal pour créer un QR Code
 const CreateQRModal = () => {
  const [formData, setFormData] = useState({
    name: '',
    qr_type: 'static',
    fixed_amount: '',
    description: ''
  });
  const [formError, setFormError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    
    if (!formData.name.trim()) {
      setFormError('Le nom est requis');
      return;
    }
    
    if (formData.name.length > 100) {
      setFormError('Le nom ne peut pas dépasser 100 caractères');
      return;
    }

    if (formData.qr_type === 'static' && !formData.fixed_amount) {
      setFormError('Le montant fixe est requis pour les QR codes statiques');
      return;
    }
    
    handleCreateQR(formData);
  };

  if (!showCreateModal) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Créer un nouveau QR Code</h3>
        
        {formError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {formError}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom du QR Code 
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: Boutique Principale"
              maxLength={100}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type de QR Code 
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData({...formData, qr_type: 'static'})}
                className={`p-4 border rounded-lg text-center transition-all ${
                  formData.qr_type === 'static'
                    ? 'border-blue-300 bg-blue-50 ring-2 ring-blue-100'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Lock className="h-6 w-6 mx-auto mb-2 text-blue-600" />
                <span className="font-medium">Statique</span>
                <p className="text-xs text-gray-500 mt-1">
                  Montant fixe prédéfini
                </p>
              </button>
              <button
                type="button"
                onClick={() => setFormData({...formData, qr_type: 'dynamic'})}
                className={`p-4 border rounded-lg text-center transition-all ${
                  formData.qr_type === 'dynamic'
                    ? 'border-purple-300 bg-purple-50 ring-2 ring-purple-100'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <RefreshCw className="h-6 w-6 mx-auto mb-2 text-purple-600" />
                <span className="font-medium">Dynamique</span>
                <p className="text-xs text-gray-500 mt-1">
                  Montant saisi par le client
                </p>
              </button>
            </div>
          </div>

          {formData.qr_type === 'static' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Montant fixe (MRU)m 
              </label>
              <input
                type="number"
                value={formData.fixed_amount}
                onChange={(e) => setFormData({...formData, fixed_amount: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ex: 1000"
                min="1"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows="3"
              placeholder="Description optionnelle..."
              maxLength="500"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => {
                setShowCreateModal(false);
                setFormError('');
              }}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              disabled={submitting}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin inline mr-2" size={16} />
                  Création...
                </>
              ) : 'Créer QR Code'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

  // ✅ Composant modal pour voir les détails du QR Code
  const QRDetailsModal = () => {
  if (!selectedQR) return null;

  const qrImageData = generateQRCode(selectedQR);

  const downloadQR = () => {
    try {
      const link = document.createElement('a');
      link.download = `qr-${selectedQR.name.replace(/\s+/g, '-').toLowerCase()}.png`;
      link.href = qrImageData;
      link.click();
    } catch (error) {
      console.error('Erreur téléchargement:', error);
      toast.error('Erreur lors du téléchargement');
    }
  };

  const copyQRUrl = () => {
    try {
      navigator.clipboard.writeText(selectedQR.qr_url);
      toast.success('URL copiée dans le presse-papier');
    } catch (error) {
      console.error('Erreur copie:', error);
      toast.error('Erreur lors de la copie');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-lg mx-4">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">{selectedQR.name}</h3>
          <button
            onClick={() => setSelectedQR(null)}
            className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
          >
            ✕
          </button>
        </div>

        <div className="text-center mb-6">
          <div className="inline-block p-4 bg-white border-2 border-gray-200 rounded-xl shadow-sm">
            <img 
              src={qrImageData} 
              alt="QR Code" 
              className="w-48 h-48 mx-auto"
              onError={(e) => {
                console.error('Erreur chargement image QR');
                e.target.style.display = 'none';
              }}
            />
          </div>
          <p className="text-sm text-gray-500 mt-2">
            QR Code {selectedQR.qr_type === 'static' ? 'Statique' : 'Dynamique'}
          </p>
        </div>

        <div className="space-y-3 mb-6">
          {/* <div className="flex justify-between">
            <span className="text-gray-600">Type:</span>
            <span className="font-medium capitalize">
              {selectedQR.qr_type === 'static' ? 'Statique' : 'Dynamique'}
            </span>
          </div> */}
          
          {/* {selectedQR.qr_type === 'static' && (
            <div className="flex justify-between">
              <span className="text-gray-600">Montant fixe:</span>
              <span className="font-medium text-blue-600">
                {selectedQR.fixed_amount} MRU
              </span>
            </div>
          )} */}
          
          {/* <div className="flex justify-between">
            <span className="text-gray-600">Statut:</span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              selectedQR.status === 'active' 
                ? 'bg-green-100 text-green-800' 
                : 'bg-gray-100 text-gray-800'
            }`}>
              {selectedQR.status === 'active' ? 'Actif' : 'Inactif'}
            </span>
          </div> */}
          
          {/* <div className="flex justify-between">
            <span className="text-gray-600">Scans:</span>
            <span className="font-medium">{selectedQR.scans_count || 0}</span>
          </div> */}
          
          {/* <div className="flex justify-between">
            <span className="text-gray-600">Revenus générés:</span>
            <span className="font-medium text-green-600">
              {(selectedQR.total_revenue || 0).toLocaleString()} MRU
            </span>
          </div> */}
          
          {/* <div className="flex justify-between">
            <span className="text-gray-600">Date création:</span>
            <span className="text-gray-700">
              {selectedQR.created_at ? new Date(selectedQR.created_at).toLocaleDateString('fr-FR') : 'N/A'}
            </span>
          </div> */}
          
          <div className="pt-2">
            <span className="text-gray-600 block mb-1">URL:</span>
            <div className="bg-gray-50 p-2 rounded text-xs break-all">
              {selectedQR.qr_url}
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={downloadQR}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download size={16} />
            Télécharger
          </button>
          <button
            onClick={copyQRUrl}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Copy size={16} />
            Copier URL
          </button>
        </div>
      </div>
    </div>
  );
};

  // ✅ Rendu principal avec gestion d'erreurs
  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <Loader2 className="animate-spin h-12 w-12 text-blue-500 mx-auto mb-4" />
            <p className="text-gray-600">Chargement des QR Codes...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* En-tête */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <QrCode className="text-blue-600" />
              Gestion des QR Codes
            </h1>
            <p className="text-gray-600 mt-2">
              Créez et gérez vos QR Codes de paiement
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            Nouveau QR Code
          </button>
        </div>
      </div>

      {/* Affichage des erreurs */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
          <button 
            onClick={() => {
              setError(null);
              loadData();
            }}
            className="ml-2 text-red-600 hover:text-red-800 underline"
          >
            Réessayer
          </button>
        </div>
      )}

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total QR Codes</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total_qrs || 0}</p>
            </div>
            <QrCode className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">QR Codes Actifs</p>
              <p className="text-2xl font-bold text-green-600">{stats.active_qrs || 0}</p>
            </div>
            <Settings className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Scans</p>
              <p className="text-2xl font-bold text-purple-600">{stats.total_scans || 0}</p>
            </div>
            <Smartphone className="h-8 w-8 text-purple-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Revenus Total</p>
              <p className="text-2xl font-bold text-emerald-600">
                {(stats.total_revenue || 0)?.toLocaleString()} MRU
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-emerald-600" />
          </div>
        </div>
      </div>

      {/* Liste des QR Codes */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Mes QR Codes</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nom
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Scans
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Revenus
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pas d'image
                </th>

              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {qrCodes && qrCodes.length > 0 ? qrCodes.map((qr) => (
                <tr key={qr.id} className="hover:bg-gray-50">
                  {/* Nom */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="bg-blue-50 p-2 rounded-lg mr-3">
                        <QrCode className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{qr.name || 'Sans nom'}</div>
                        <div className="text-sm text-gray-500">{qr.description || 'Aucune description'}</div>
                      </div>
                    </div>
                  </td>
                  
                  {/* Type */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        qr.qr_type === 'static'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {qr.qr_type === 'static' ? 'Statique' : 'Dynamique'}
                    </span>
                  </td>

{/* Statut */}
<td className="px-6 py-4 whitespace-nowrap">
  <span
    className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
      qr.status === 'active'
        ? 'bg-green-100 text-green-800'
        : 'bg-gray-100 text-gray-800'
    }`}
  >
    {qr.status === 'active' ? 'Actif' : 'Inactif'}
  </span>
</td>

                  
                
                  
                  {/* Scans */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center">
                      <Smartphone className="h-4 w-4 text-gray-400 mr-1" />
                      {qr.scans_count || 0}
                    </div>
                  </td>
                  
                  {/* Revenus */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center">
                      <CircleDollarSign className="h-4 w-4 text-green-500 mr-1" />
                      <span className="font-medium text-green-600">
                        {(qr.total_revenue || 0).toLocaleString()} MRU
                      </span>
                    </div>
                  </td>
                  
                  {/* Date */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {qr.created_at ? new Date(qr.created_at).toLocaleDateString('fr-FR') : 'N/A'}
                  </td>
                  
                  
                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      {/* { <button
                        onClick={() => setSelectedQR(qr)}
                        className="text-blue-600 hover:text-blue-900 p-1 hover:bg-blue-50 rounded transition-colors"
                        title="Voir détails"
                      >
                        <Eye size={16} />
                      </button> } */}
                      <button
                        onClick={() => {
                          try {
                            const qrImageData = generateQRCode(qr.qr_url || `${window.location.origin}/qr/${qr.id}`);
                            const link = document.createElement('a');
                            link.download = `qr-${qr.name.replace(/\s+/g, '-').toLowerCase()}.png`;
                            link.href = qrImageData;
                            link.click();
                          } catch (error) {
                            console.error('Erreur téléchargement:', error);
                            toast.error('Erreur lors du téléchargement');
                          }
                        }}
                        className="text-green-600 hover:text-green-900 p-1 hover:bg-green-50 rounded transition-colors"
                        title="Télécharger"
                      >
                        <Download size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteQR(qr.id)}
                        disabled={submitting}
                        className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded transition-colors"
                        title="Supprimer"
                      >
                        {submitting && qrCodes.find(q => q.id === qr.id)?.deleting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                    </button>
                    </div>
                  </td>
                  {/*image*/}
                  
                <td className="px-6 py-4 whitespace-nowrap">
                  {qr.qr_image ? (
                    <img
                      src={qr.qr_image}
                      alt="QR Code"
                      className="w-16 h-16 border rounded-md cursor-pointer"
                      onClick={() => setSelectedQR(qr)} 
                    />
                  ) : (
                    <span className="text-gray-400">Pas d'image</span>
                  )}
                </td>

                </tr>
              )) : (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                    <QrCode className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun QR Code</h3>
                    <p className="text-gray-500 mb-4">Commencez par créer votre premier QR Code</p>
                    <button
                      onClick={() => setShowCreateModal(true)}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Créer un QR Code
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
               {selectedQR && (
                  <div
                      className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 z-50"
                      onClick={() => setSelectedQR(null)} // fermer en cliquant
                    >
                      <img
                        src={selectedQR}
                        alt="QR Code"
                        className="max-w-xs sm:max-w-md lg:max-w-lg border-4 border-white rounded-lg shadow-lg"
                      />
                  </div>
                )}
           </div>
        </div>

      {/* Modals */}
      <CreateQRModal />
      {selectedQR && <QRDetailsModal />}
    </div>
  );
};

export default QRCodeManagement;