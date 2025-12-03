// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';
// import { useAuth } from '../contexts/AuthContext';
// import { paymentService } from '../api/payment';
// import Alert from '../components/ui/Alert';
// import { motion, AnimatePresence } from 'framer-motion';
// import { 
//   staggerContainer,
//   fadeIn,
//   slideIn,
//   zoomIn,
//   textVariant
// } from '../utils/motion';

// const TransactionHistory = () => {
//   const { user } = useAuth();
//   const [transactions, setTransactions] = useState([]);
//   const [allTransactions, setAllTransactions] = useState([]);
//   const [totalTransactions, setTotalTransactions] = useState(0);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const navigate = useNavigate();
//   const [filters, setFilters] = useState({
//     status: '',
//     paymentMethod: '',
//     dateFrom: null,
//     dateTo: null,
//     searchQuery: ''
//   });
//   const [currentPage, setCurrentPage] = useState(1);
//   const [selectedTransaction, setSelectedTransaction] = useState(null);
//   const [showModal, setShowModal] = useState(false);
//   const transactionsPerPage = 10;

//   // Get provider image URL
//   const getProviderImage = (providerName) => {
//     const providerImageMap = {
//       'bankily': '/wallet_providers/bankili.png',
//       'sedad': '/wallet_providers/sedad.png',
//       'bimbank': '/wallet_providers/bimbank.png',
//       'paypal': '/wallet_providers/paypal.png',
//       'stripe': '/wallet_providers/stripe.png',
//       'mtn mobile money': '/wallet_providers/mtn_mobile_money.png'
//     };
    
//     const normalizedName = providerName?.toLowerCase() || '';
//     const imagePath = providerImageMap[normalizedName];
    
//     if (imagePath) {
//       return `http://127.0.0.1:8000${imagePath}`;
//     }
    
//     return null;
//   };

//   // Get mock transaction details
//   const getMockTransactionDetails = (id) => ({
//     transaction_id: id,
//     description: 'Achat en ligne - Boutique Electronique',
//     created_at: '2023-12-15T10:30:00Z',
//     completed_at: '2023-12-15T10:31:15Z',
//     sender_name: 'Jean Dupont',
//     receiver_name: user?.user_type === 'merchant' ? user.business_name : 'Boutique Electronique',
//     merchant_name: 'Boutique Electronique',
//     amount: 125.99,
//     currency: 'MRU',
//     fee_amount: 2.50,
//     net_amount: 123.49,
//     status: 'completed',
//     transaction_type: 'payment',
//     sender_wallet_provider_name: 'Bankily',
//     receiver_wallet_name: 'Portefeuille Principal',
//     sender_wallet_phone: '+222 12 34 56 78',
//     external_transaction_id: 'BNK_123456',
//     failure_reason: '',
//     provider_response: {
//       bank_reference: 'REF_789012',
//       authorization_code: 'AUTH_456789',
//       processing_time: '2.5s'
//     },
//     metadata: {
//       order_id: 'ORD_12345',
//       items: [
//         { name: 'Smartphone', quantity: 1, price: 125.99 }
//       ],
//       shipping_address: '123 Rue Principale, Nouakchott'
//     }
//   });

//   // Initial data fetch
//   useEffect(() => {
//     fetchAllTransactions();
//   }, []);

//   // Apply filters when filters change
//   useEffect(() => {
//     applyFilters();
//     setCurrentPage(1);
//   }, [filters, allTransactions]);

//   const fetchAllTransactions = async () => {
//     try {
//       setLoading(true);
//       const response = await paymentService.getTransactions({});
//       const fetchedTransactions = response.data.results || response.data || [];
//       setAllTransactions(fetchedTransactions);
//     } catch (error) {
//       console.error('Error fetching transactions:', error);
//       setError('Failed to load transactions from API, using mock data');
//       setAllTransactions(getMockTransactions());
//     } finally {
//       setLoading(false);
//     }
//   };

//   const applyFilters = () => {
//     let filteredTransactions = [...allTransactions];

//     if (filters.status) {
//       filteredTransactions = filteredTransactions.filter(
//         transaction => transaction.status === filters.status
//       );
//     }

//     if (filters.paymentMethod) {
//       filteredTransactions = filteredTransactions.filter(transaction => {
//         const method = transaction.sender_wallet_provider_name?.toLowerCase() || '';
//         const filterMethod = filters.paymentMethod.toLowerCase().replace('_', ' ');
//         return method.includes(filterMethod) || method === filterMethod;
//       });
//     }

//     if (filters.dateFrom) {
//       filteredTransactions = filteredTransactions.filter(transaction => {
//         const transactionDate = new Date(transaction.created_at);
//         const fromDate = new Date(filters.dateFrom);
//         fromDate.setHours(0, 0, 0, 0);
//         return transactionDate >= fromDate;
//       });
//     }

//     if (filters.dateTo) {
//       filteredTransactions = filteredTransactions.filter(transaction => {
//         const transactionDate = new Date(transaction.created_at);
//         const toDate = new Date(filters.dateTo);
//         toDate.setHours(23, 59, 59, 999);
//         return transactionDate <= toDate;
//       });
//     }

//     if (filters.searchQuery) {
//       const query = filters.searchQuery.toLowerCase();
//       filteredTransactions = filteredTransactions.filter(transaction =>
//         transaction.transaction_id?.toLowerCase().includes(query) ||
//         transaction.description?.toLowerCase().includes(query) ||
//         transaction.sender_name?.toLowerCase().includes(query)
//       );
//     }

//     setTotalTransactions(filteredTransactions.length);
    
//     const startIndex = (currentPage - 1) * transactionsPerPage;
//     const endIndex = startIndex + transactionsPerPage;
//     setTransactions(filteredTransactions.slice(startIndex, endIndex));
//   };

//   useEffect(() => {
//     applyFilters();
//   }, [currentPage]);

//   const handleFilterChange = (e) => {
//     const { name, value } = e.target;
//     setFilters(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   const handleDateChange = (date, field) => {
//     setFilters(prev => ({
//       ...prev,
//       [field]: date
//     }));
//   };

//   const clearFilters = () => {
//     setFilters({
//       status: '',
//       paymentMethod: '',
//       dateFrom: null,
//       dateTo: null,
//       searchQuery: ''
//     });
//   };

//   const formatAmount = (amount, currency) => {
//     return new Intl.NumberFormat('fr-FR', {
//       style: 'currency',
//       currency: currency || 'MRU'
//     }).format(amount);
//   };

//   const getStatusBadge = (status) => {
//     const statusClasses = {
//       completed: 'bg-green-100 text-green-800',
//       pending: 'bg-yellow-100 text-yellow-800',
//       failed: 'bg-red-100 text-red-800',
//       refunded: 'bg-blue-100 text-blue-800',
//       processing: 'bg-purple-100 text-purple-800'
//     };
    
//     const statusLabels = {
//       completed: 'Complété',
//       pending: 'En attente',
//       failed: 'Échoué',
//       refunded: 'Remboursé',
//       processing: 'En traitement'
//     };
    
//     return (
//       <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status] || 'bg-gray-100 text-gray-800'}`}>
//         {statusLabels[status] || status}
//       </span>
//     );
//   };

//   const getPaymentMethodDisplay = (method) => {
//     const providerImage = getProviderImage(method);
    
//     const methodLabels = {
//       bankily: 'Bankily',
//       paypal: 'PayPal', 
//       stripe: 'Stripe',
//       sedad: 'Sedad',
//       bimbank: 'Bimbank',
//       'mtn mobile money': 'MTN Mobile Money'
//     };
    
//     const normalizedMethod = method?.toLowerCase() || '';
    
//     return (
//       <div className="flex items-center space-x-2">
//         {providerImage ? (
//           <div className="flex-shrink-0">
//             <img 
//               src={providerImage} 
//               alt={methodLabels[normalizedMethod] || method || 'Unknown'}
//               className="h-6 w-6 object-contain rounded-full border border-gray-200 bg-white p-0.5"
//               onError={(e) => {
//                 e.target.style.display = 'none';
//                 e.target.nextSibling.style.display = 'block';
//               }}
//             />
//             <svg 
//               className="h-5 w-5 text-gray-500 hidden" 
//               fill="none" 
//               viewBox="0 0 24 24" 
//               stroke="currentColor"
//             >
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
//             </svg>
//           </div>
//         ) : (
//           <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
//           </svg>
//         )}
//         <span className="text-sm text-gray-700 font-medium">
//           {methodLabels[normalizedMethod] || method || 'Unknown'}
//         </span>
//       </div>
//     );
//   };

//   const handleViewDetails = async (transaction) => {
//     try {
//       // Try to fetch actual transaction details
//       const response = await paymentService.getTransactionDetails(transaction.transaction_id);
//       setSelectedTransaction(response.data);
//     } catch (error) {
//       console.error('Error fetching transaction details:', error);
//       // Fallback to mock data
//       setSelectedTransaction(getMockTransactionDetails(transaction.transaction_id));
//     }
//     setShowModal(true);
//   };

//   const closeModal = () => {
//     setShowModal(false);
//     setSelectedTransaction(null);
//   };

//   const getStatusConfig = (status) => {
//     const configs = {
//       completed: {
//         color: 'text-green-600 bg-green-50 border-green-200',
//         icon: '✅',
//         label: 'Complété'
//       },
//       pending: {
//         color: 'text-yellow-600 bg-yellow-50 border-yellow-200',
//         icon: '⏳',
//         label: 'En attente'
//       },
//       failed: {
//         color: 'text-red-600 bg-red-50 border-red-200',
//         icon: '❌',
//         label: 'Échoué'
//       },
//       refunded: {
//         color: 'text-blue-600 bg-blue-50 border-blue-200',
//         icon: '🔄',
//         label: 'Remboursé'
//       },
//       processing: {
//         color: 'text-purple-600 bg-purple-50 border-purple-200',
//         icon: '⚡',
//         label: 'En traitement'
//       }
//     };
    
//     return configs[status] || { color: 'text-gray-600 bg-gray-50 border-gray-200', icon: '❓', label: status };
//   };

//   const formatDate = (dateString) => {
//     if (!dateString) return 'N/A';
//     try {
//       return new Date(dateString).toLocaleDateString('fr-FR', {
//         year: 'numeric',
//         month: 'short',
//         day: 'numeric',
//         hour: '2-digit',
//         minute: '2-digit'
//       });
//     } catch (e) {
//       return 'Date invalide';
//     }
//   };

//   const getTransactionTypeLabel = (type) => {
//     const typeLabels = {
//       payment: 'Paiement',
//       refund: 'Remboursement',
//       transfer: 'Transfert'
//     };
    
//     return typeLabels[type] || type;
//   };

//   const totalPages = Math.ceil(totalTransactions / transactionsPerPage);

//   if (loading && allTransactions.length === 0) {
//     return (
//       <motion.div
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         className="min-h-screen bg-gray-50"
//       >
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//           <div className="flex justify-center items-center h-64">
//             <motion.div
//               animate={{ rotate: 360 }}
//               transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
//               className="rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"
//             ></motion.div>
//           </div>
//         </div>
//       </motion.div>
//     );
//   }

//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       transition={{ duration: 0.5 }}
//       className="lg:px-30 py-6 min-h-screen bg-gray-50"
//     >
//       {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
      
//       <motion.div
//         initial={{ y: -50, opacity: 0 }}
//         animate={{ y: 0, opacity: 1 }}
//         transition={{ duration: 0.5 }}
//         className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-6 mb-6"
//       >
//         <div className="flex flex-col md:flex-row items-center justify-between">
//           <div className="mb-4 md:mb-0">
//             <motion.h1 variants={textVariant(0.1)} className="text-2xl font-bold text-white">
//               Historique des Transactions
//             </motion.h1>
//             <motion.p variants={textVariant(0.2)} className="mt-1 text-blue-100">
//               Votre historique de transactions avec suivi en temps réel
//             </motion.p>
//           </div>
//         </div>
//       </motion.div>

//       <main className="mx-auto px-4 sm:px-6 py-8">
//         {/* ... (rest of your existing TransactionHistory component code remains the same until the table) ... */}

//         <motion.div
//           variants={fadeIn('up', 'spring', 0.4, 0.75)}
//           initial="hidden"
//           animate="show"
//           className="bg-white shadow rounded-lg overflow-hidden"
//         >
//           <div className="px-6 py-4 border-b border-gray-200">
//             <h2 className="text-lg font-medium text-gray-900">
//               {user?.user_type === 'merchant' ? 'Transactions de paiement' : 'Historique de paiement'}
//             </h2>
//           </div>
          
//           {transactions.length === 0 ? (
//             <motion.div
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               transition={{ duration: 0.5 }}
//               className="px-6 py-12 text-center"
//             >
//               <svg
//                 className="mx-auto h-12 w-12 text-gray-400"
//                 fill="none"
//                 viewBox="0 0 24 24"
//                 stroke="currentColor"
//               >
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth={1}
//                   d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
//                 />
//               </svg>
//               <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune transaction trouvée</h3>
//               <p className="mt-1 text-sm text-gray-500">
//                 Essayez d'ajuster vos critères de recherche ou de filtrage
//               </p>
//             </motion.div>
//           ) : (
//             <>
//               <div className="overflow-x-auto">
//                 <table className="min-w-full divide-y divide-gray-200">
//                   <thead className="bg-gray-50">
//                     <tr>
//                       <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Transaction
//                       </th>
//                       <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Date & Heure
//                       </th>
//                       {user?.user_type === 'merchant' && (
//                         <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                           Client
//                         </th>
//                       )}
//                       <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Méthode
//                       </th>
//                       <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Montant
//                       </th>
//                       <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Statut
//                       </th>
//                       <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Actions
//                       </th>
//                     </tr>
//                   </thead>
//                   <motion.tbody
//                     variants={staggerContainer}
//                     initial="hidden"
//                     animate="show"
//                     className="bg-white divide-y divide-gray-200"
//                   >
//                     {transactions.map((transaction, index) => (
//                       <motion.tr
//                         key={transaction.transaction_id}
//                         variants={fadeIn('up', 'spring', index * 0.05, 0.75)}
//                         whileHover={{ scale: 1.01 }}
//                         className="hover:bg-gray-50"
//                       >
//                         <td className="px-6 py-4 whitespace-nowrap">
//                           <div className="text-sm font-medium text-gray-900">
//                             {transaction.transaction_id}
//                           </div>
//                           <div className="text-sm text-gray-500">
//                             {transaction.description || 'Paiement'}
//                           </div>
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap">
//                           <div className="text-sm text-gray-900">
//                             {new Date(transaction.created_at).toLocaleDateString('fr-FR')}
//                           </div>
//                           <div className="text-sm text-gray-500">
//                             {new Date(transaction.created_at).toLocaleTimeString('fr-FR')}
//                           </div>
//                         </td>
//                         {user?.user_type === 'merchant' && (
//                           <td className="px-6 py-4 whitespace-nowrap">
//                             <div className="text-sm text-gray-900">
//                               {transaction.sender_name || 'Anonyme'}
//                             </div>
//                             <div className="text-sm text-gray-500">
//                               {transaction.customer_email || ''}
//                             </div>
//                           </td>
//                         )}
//                         <td className="px-6 py-4 whitespace-nowrap">
//                           {getPaymentMethodDisplay(transaction.sender_wallet_provider_name)}
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap text-right">
//                           <div className={`text-sm font-medium ${
//                             transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
//                           }`}>
//                             {formatAmount(Math.abs(transaction.amount), transaction.currency)}
//                           </div>
//                           {transaction.fee_amount > 0 && (
//                             <div className="text-xs text-gray-500">
//                               Frais: {formatAmount(transaction.fee_amount, transaction.currency)}
//                             </div>
//                           )}
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap">
//                           {getStatusBadge(transaction.status)}
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
//                           <motion.button 
//                             whileHover={{ scale: 1.1 }}
//                             whileTap={{ scale: 0.95 }}
//                             onClick={() => handleViewDetails(transaction)}
//                             className="text-blue-600 hover:text-blue-900 mr-3"
//                           >
//                             Détails
//                           </motion.button>
//                           {transaction.status === 'completed' && (
//                             <motion.button
//                               whileHover={{ scale: 1.1 }}
//                               whileTap={{ scale: 0.95 }}
//                               className="text-gray-600 hover:text-gray-900"
//                             >
//                               Reçu
//                             </motion.button>
//                           )}
//                         </td>
//                       </motion.tr>
//                     ))}
//                   </motion.tbody>
//                 </table>
//               </div>
              
//               {/* Pagination code remains the same */}
//               {totalPages > 1 && (
//                 <motion.div
//                   initial={{ opacity: 0, y: 20 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   transition={{ delay: 0.2 }}
//                   className="bg-gray-50 px-6 py-3 flex items-center justify-between border-t border-gray-200"
//                 >
//                   {/* ... (pagination code remains exactly the same) ... */}
//                 </motion.div>
//               )}
//             </>
//           )}
//         </motion.div>
        
// {/* Transaction Details Modal */}
// <AnimatePresence>
//   {showModal && selectedTransaction && (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//       className="fixed inset-0 bg-gray-900/70 backdrop-blur-sm flex items-center justify-center p-4 z-50"
//       onClick={closeModal}
//     >
//       <motion.div
//         initial={{ scale: 0.9, opacity: 0, y: 20 }}
//         animate={{ scale: 1, opacity: 1, y: 0 }}
//         exit={{ scale: 0.9, opacity: 0, y: 20 }}
//         transition={{ type: "spring", damping: 25, stiffness: 300 }}
//         className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
//         onClick={(e) => e.stopPropagation()}
//       >
//         {/* Modal Header */}
//         <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-2xl sticky top-0 z-10">
//           <div className="flex justify-between items-start">
//             <div>
//               <h2 className="text-2xl font-bold">Détails de la Transaction</h2>
//               <p className="text-blue-100 mt-1">ID: {selectedTransaction.transaction_id}</p>
//             </div>
//             <button
//               onClick={closeModal}
//               className="text-white hover:text-blue-200 text-2xl font-bold transition-colors"
//             >
//               ×
//             </button>
//           </div>
//         </div>

//         {/* Modal Content */}
//         <div className="p-6">
//           {/* Amount Overview */}
//           <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 mb-6 border border-blue-200">
//             <div className="text-center">
//               <p className="text-blue-600 text-sm font-medium">Montant Total</p>
//               <p className="text-3xl font-bold text-gray-900 mt-2">
//                 {formatAmount(selectedTransaction.amount, selectedTransaction.currency)}
//               </p>
//               <p className="text-blue-600 mt-1">{selectedTransaction.description}</p>
//             </div>
//             <div className="grid grid-cols-2 gap-4 mt-4">
//               <div className="text-center">
//                 <p className="text-blue-600 text-sm">Frais</p>
//                 <p className="text-lg font-semibold text-gray-900">
//                   {formatAmount(selectedTransaction.fee_amount, selectedTransaction.currency)}
//                 </p>
//               </div>
//               <div className="text-center">
//                 <p className="text-blue-600 text-sm">Montant Net</p>
//                 <p className="text-lg font-semibold text-gray-900">
//                   {formatAmount(selectedTransaction.net_amount, selectedTransaction.currency)}
//                 </p>
//               </div>
//             </div>
//           </div>

//           {/* Transaction Details Grid */}
//           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//             {/* Left Column */}
//             <div className="space-y-6">
//               {/* General Information */}
//               <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
//                 <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
//                   <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
//                   Informations Générales
//                 </h3>
//                 <div className="space-y-3">
//                   <InfoRow label="Type" value={getTransactionTypeLabel(selectedTransaction.transaction_type)} />
//                   <InfoRow label="Statut" value={getStatusConfig(selectedTransaction.status).label} />
//                   <InfoRow label="Date de Création" value={formatDate(selectedTransaction.created_at)} />
//                   {selectedTransaction.completed_at && (
//                     <InfoRow label="Date de Complétion" value={formatDate(selectedTransaction.completed_at)} />
//                   )}
//                 </div>
//               </div>

//               {/* Parties Involved */}
//               <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
//                 <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
//                   <span className="w-2 h-2 bg-green-500 rounded-full"></span>
//                   Parties
//                 </h3>
//                 <div className="space-y-4">
//                   <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
//                     <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
//                       <span className="text-white text-sm">👤</span>
//                     </div>
//                     <div className="flex-1">
//                       <p className="font-medium text-gray-900">Expéditeur</p>
//                       <p className="text-sm text-gray-600">{selectedTransaction.sender_name}</p>
//                       {selectedTransaction.sender_wallet_phone && (
//                         <p className="text-sm text-gray-500 mt-1">📱 {selectedTransaction.sender_wallet_phone}</p>
//                       )}
//                     </div>
//                   </div>
//                   <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
//                     <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
//                       <span className="text-white text-sm">🏢</span>
//                     </div>
//                     <div className="flex-1">
//                       <p className="font-medium text-gray-900">Destinataire</p>
//                       <p className="text-sm text-gray-600">{selectedTransaction.receiver_name}</p>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Right Column */}
//             <div className="space-y-6">
//               {/* Payment Method */}
//               <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
//                 <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
//                   <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
//                   Méthode de Paiement
//                 </h3>
//                 <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
//                   {getProviderImage(selectedTransaction.sender_wallet_provider_name) ? (
//                     <img 
//                       src={getProviderImage(selectedTransaction.sender_wallet_provider_name)}
//                       alt={selectedTransaction.sender_wallet_provider_name}
//                       className="w-12 h-12 object-contain rounded-lg border border-gray-200"
//                     />
//                   ) : (
//                     <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center border border-gray-200">
//                       <span className="text-gray-500 text-xl">💳</span>
//                     </div>
//                   )}
//                   <div>
//                     <p className="font-medium text-gray-900">
//                       {selectedTransaction.sender_wallet_provider_name}
//                     </p>
//                     <p className="text-sm text-gray-500">Portefeuille</p>
//                   </div>
//                 </div>
//               </div>

//               {/* Additional Info */}
//               <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
//                 <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
//                   <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
//                   Informations Supplémentaires
//                 </h3>
//                 <div className="space-y-3">
//                   {selectedTransaction.external_transaction_id && (
//                     <InfoRow label="ID Externe" value={selectedTransaction.external_transaction_id} />
//                   )}
//                   {selectedTransaction.provider_response?.bank_reference && (
//                     <InfoRow label="Référence Banque" value={selectedTransaction.provider_response.bank_reference} />
//                   )}
//                   {selectedTransaction.metadata?.order_id && (
//                     <InfoRow label="ID Commande" value={selectedTransaction.metadata.order_id} />
//                   )}
//                   {selectedTransaction.provider_response?.authorization_code && (
//                     <InfoRow label="Code d'Autorisation" value={selectedTransaction.provider_response.authorization_code} />
//                   )}
//                 </div>
//               </div>

//               {/* Quick Actions */}
//               <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
//                 <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
//                   <span className="w-2 h-2 bg-red-500 rounded-full"></span>
//                   Actions Rapides
//                 </h3>
//                 <div className="space-y-2">
//                   <motion.button 
//                     whileHover={{ scale: 1.02 }}
//                     whileTap={{ scale: 0.98 }}
//                     className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center justify-center gap-2"
//                   >
//                     <span>📄</span>
//                     Télécharger le reçu
//                   </motion.button>
//                   {selectedTransaction.status === 'completed' && user?.user_type === 'merchant' && (
//                     <motion.button 
//                       whileHover={{ scale: 1.02 }}
//                       whileTap={{ scale: 0.98 }}
//                       className="w-full py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium flex items-center justify-center gap-2"
//                     >
//                       <span>🔄</span>
//                       Demander un remboursement
//                     </motion.button>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </motion.div>
//     </motion.div>
//   )}
// </AnimatePresence>
//         {/* ... (rest of your existing TransactionHistory component code for merchant stats) ... */}
//       </main>
//     </motion.div>
//   );
// };

// // Add the missing getMockTransactions function
// const getMockTransactions = () => [
//   {
//     transaction_id: 'txn_1',
//     description: 'Achat en ligne',
//     created_at: '2023-12-15T10:30:00Z',
//     sender_name: 'Jean Dupont',
//     amount: 125.99,
//     currency: 'MRU',
//     fee_amount: 2.50,
//     status: 'completed',
//     sender_wallet_provider_name: 'Bankily'
//   },
//   {
//     transaction_id: 'txn_2', 
//     description: 'Abonnement mensuel',
//     created_at: '2023-12-14T14:45:00Z',
//     sender_name: 'Marie Lambert',
//     amount: 29.99,
//     currency: 'MRU',
//     fee_amount: 1.20,
//     status: 'completed',
//     sender_wallet_provider_name: 'PayPal'
//   },
//   {
//     transaction_id: 'txn_3',
//     description: 'Paiement mobile',
//     created_at: '2023-12-13T09:15:00Z',
//     sender_name: 'Thomas Martin',
//     amount: 45.50,
//     currency: 'MRU',
//     fee_amount: 0.75,
//     status: 'pending',
//     sender_wallet_provider_name: 'MTN Mobile Money'
//   },
//   {
//     transaction_id: 'txn_4',
//     description: 'Paiement carte',
//     created_at: '2023-12-12T16:20:00Z',
//     sender_name: 'Sophie Dubois',
//     amount: 89.99,
//     currency: 'MRU',
//     fee_amount: 1.80,
//     status: 'failed',
//     sender_wallet_provider_name: 'Stripe'
//   },
//   {
//     transaction_id: 'txn_5',
//     description: 'Transfert',
//     created_at: '2023-12-11T11:10:00Z',
//     sender_name: 'Ahmed Hassan',
//     amount: 200.00,
//     currency: 'MRU',
//     fee_amount: 4.00,
//     status: 'refunded',
//     sender_wallet_provider_name: 'Sedad'
//   }
// ];
// // Reusable InfoRow component for modal
// const InfoRow = ({ label, value }) => (
//   <div className="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0">
//     <span className="text-sm text-gray-600">{label}</span>
//     <span className="text-sm font-medium text-gray-900 text-right">{value}</span>
//   </div>
// );          
// export default TransactionHistory;