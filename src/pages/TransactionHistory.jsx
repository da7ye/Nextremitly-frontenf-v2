import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useAuth } from '../contexts.jsx/AuthContext';

// Mock data for transactions
const mockTransactions = [
  {
    id: 'txn_1',
    reference: 'REF123456',
    description: 'Achat en ligne',
    created_at: '2023-05-15T10:30:00Z',
    customer_name: 'Jean Dupont',
    customer_email: 'jean.dupont@example.com',
    payment_method: 'bankilt',
    amount: 125.99,
    currency: 'EUR',
    fee: 2.50,
    status: 'completed'
  },
  {
    id: 'txn_2',
    reference: 'REF789012',
    description: 'Abonnement mensuel',
    created_at: '2023-05-14T14:45:00Z',
    customer_name: 'Marie Lambert',
    customer_email: 'marie.lambert@example.com',
    payment_method: 'paypal',
    amount: 29.99,
    currency: 'EUR',
    fee: 1.20,
    status: 'completed'
  },
  {
    id: 'txn_3',
    reference: 'REF345678',
    description: 'Paiement mobile',
    created_at: '2023-05-13T09:15:00Z',
    customer_name: 'Thomas Martin',
    customer_email: 'thomas.martin@example.com',
    payment_method: 'mtn_mobile_money',
    amount: 45.50,
    currency: 'EUR',
    fee: 0.75,
    status: 'pending'
  },
  {
    id: 'txn_4',
    reference: 'REF901234',
    description: 'Remboursement',
    created_at: '2023-05-12T16:20:00Z',
    customer_name: 'Sophie Leroy',
    customer_email: 'sophie.leroy@example.com',
    payment_method: 'stripe',
    amount: -75.00,
    currency: 'EUR',
    fee: 0.00,
    status: 'refunded'
  },
  {
    id: 'txn_5',
    reference: 'REF567890',
    description: 'Paiement échoué',
    created_at: '2023-05-11T11:10:00Z',
    customer_name: 'Pierre Moreau',
    customer_email: 'pierre.moreau@example.com',
    payment_method: 'sedad',
    amount: 89.99,
    currency: 'EUR',
    fee: 0.00,
    status: 'failed'
  },
  {
    id: 'txn_6',
    reference: 'REF123890',
    description: 'Achat boutique',
    created_at: '2023-05-10T13:25:00Z',
    customer_name: 'Lucie Petit',
    customer_email: 'lucie.petit@example.com',
    payment_method: 'bankilt',
    amount: 199.99,
    currency: 'EUR',
    fee: 3.50,
    status: 'completed'
  },
  {
    id: 'txn_7',
    reference: 'REF456123',
    description: 'Service en ligne',
    created_at: '2023-05-09T08:40:00Z',
    customer_name: 'Antoine Bernard',
    customer_email: 'antoine.bernard@example.com',
    payment_method: 'paypal',
    amount: 15.00,
    currency: 'EUR',
    fee: 0.60,
    status: 'completed'
  },
  {
    id: 'txn_8',
    reference: 'REF789456',
    description: 'Paiement mobile',
    created_at: '2023-05-08T17:55:00Z',
    customer_name: 'Camille Roux',
    customer_email: 'camille.roux@example.com',
    payment_method: 'mtn_mobile_money',
    amount: 32.50,
    currency: 'EUR',
    fee: 0.50,
    status: 'processing'
  },
  {
    id: 'txn_9',
    reference: 'REF321654',
    description: 'Achat en ligne',
    created_at: '2023-05-07T12:30:00Z',
    customer_name: 'Nicolas Laurent',
    customer_email: 'nicolas.laurent@example.com',
    payment_method: 'stripe',
    amount: 65.75,
    currency: 'EUR',
    fee: 1.75,
    status: 'completed'
  },
  {
    id: 'txn_10',
    reference: 'REF654987',
    description: 'Abonnement annuel',
    created_at: '2023-05-06T15:20:00Z',
    customer_name: 'Élodie Girard',
    customer_email: 'elodie.girard@example.com',
    payment_method: 'bankilt',
    amount: 120.00,
    currency: 'EUR',
    fee: 2.40,
    status: 'completed'
  }
];

// Mock transaction service
const transactionService = {
  getTransactions: async (params) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Filter transactions based on params
    let filtered = [...mockTransactions];
    
    if (params.status) {
      filtered = filtered.filter(t => t.status === params.status);
    }
    
    if (params.payment_method) {
      filtered = filtered.filter(t => t.payment_method === params.payment_method);
    }
    
    if (params.date_from) {
      const dateFrom = new Date(params.date_from);
      filtered = filtered.filter(t => new Date(t.created_at) >= dateFrom);
    }
    
    if (params.date_to) {
      const dateTo = new Date(params.date_to);
      dateTo.setDate(dateTo.getDate() + 1); // Include the entire day
      filtered = filtered.filter(t => new Date(t.created_at) < dateTo);
    }
    
    if (params.search) {
      const search = params.search.toLowerCase();
      filtered = filtered.filter(t => 
        t.reference.toLowerCase().includes(search) || 
        t.description.toLowerCase().includes(search) ||
        t.customer_name.toLowerCase().includes(search) ||
        t.customer_email.toLowerCase().includes(search)
      );
    }
    
    // Pagination
    const start = (params.page - 1) * params.limit;
    const end = start + params.limit;
    const paginated = filtered.slice(start, end);
    
    return {
      data: paginated,
      total: filtered.length
    };
  }
};

const HistoriqueTransactions = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    paymentMethod: '',
    dateFrom: null,
    dateTo: null,
    searchQuery: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const transactionsPerPage = 5;

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const params = {
          status: filters.status,
          payment_method: filters.paymentMethod,
          date_from: filters.dateFrom?.toISOString().split('T')[0],
          date_to: filters.dateTo?.toISOString().split('T')[0],
          search: filters.searchQuery,
          page: currentPage,
          limit: transactionsPerPage
        };
        
        const response = await transactionService.getTransactions(params);
        setTransactions(response.data);
        setTotalTransactions(response.total);
        setLoading(false);
      } catch (error) {
        setError('Échec du chargement des transactions');
        setLoading(false);
      }
    };
    
    fetchTransactions();
  }, [filters, currentPage]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
    setCurrentPage(1); // Réinitialiser à la première page quand les filtres changent
  };

  const handleDateChange = (date, field) => {
    setFilters(prev => ({
      ...prev,
      [field]: date
    }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      paymentMethod: '',
      dateFrom: null,
      dateTo: null,
      searchQuery: ''
    });
    setCurrentPage(1);
  };

  const formatAmount = (amount, currency) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency || 'EUR'
    }).format(amount);
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      completed: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      failed: 'bg-red-100 text-red-800',
      refunded: 'bg-blue-100 text-blue-800',
      processing: 'bg-purple-100 text-purple-800'
    };
    
    const statusLabels = {
      completed: 'Complété',
      pending: 'En attente',
      failed: 'Échoué',
      refunded: 'Remboursé',
      processing: 'En traitement'
    };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status] || 'bg-gray-100 text-gray-800'}`}>
        {statusLabels[status] || status}
      </span>
    );
  };

  const getPaymentMethodIcon = (method) => {
    const icons = {
      bankilt: 'M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4zm12 7H4v5a2 2 0 002 2h12a2 2 0 002-2v-5z',
      paypal: 'M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1H7zm4-6a3 3 0 100-6 3 3 0 000 6z',
      stripe: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
      sedad: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
      mtn_mobile_money: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z'
    };
    
    const methodLabels = {
      bankilt: 'Bankilt',
      paypal: 'PayPal',
      stripe: 'Stripe',
      sedad: 'Sedad',
      mtn_mobile_money: 'MTN Mobile Money'
    };
    
    return (
      <div className="flex items-center">
        <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icons[method] || 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z'} />
        </svg>
        <span className="ml-2 text-sm text-gray-500">
          {methodLabels[method] || method}
        </span>
      </div>
    );
  };

  // Pagination logic
  const totalPages = Math.ceil(totalTransactions / transactionsPerPage);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lg:px-30 py-6 min-h-screen bg-gray-50">
      
      {/* Bannière de Bienvenue */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-4 md:mb-0">
              <h1 className="text-2xl font-bold text-white">Historique des Transactions</h1>
              <p className="mt-1 text-blue-100">Votre Historique de transaction suivi des transactions en temps réel</p>
            </div>
          </div>
        </div>
      

      {/* Contenu principal */}
      <main className=" mx-auto px-4 sm:px-6  py-8">
        {/* Filtres */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                Statut
              </label>
              <select
                id="status"
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border"
              >
                <option value="">Tous les statuts</option>
                <option value="completed">Complété</option>
                <option value="pending">En attente</option>
                <option value="failed">Échoué</option>
                <option value="refunded">Remboursé</option>
                <option value="processing">En traitement</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700 mb-1">
                Méthode de paiement
              </label>
              <select
                id="paymentMethod"
                name="paymentMethod"
                value={filters.paymentMethod}
                onChange={handleFilterChange}
                className="w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border"
              >
                <option value="">Toutes les méthodes</option>
                <option value="bankilt">Bankilt</option>
                <option value="paypal">PayPal</option>
                <option value="stripe">Stripe</option>
                <option value="sedad">Sedad</option>
                <option value="mtn_mobile_money">MTN Mobile Money</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date de début
              </label>
              <DatePicker
                selected={filters.dateFrom}
                onChange={(date) => handleDateChange(date, 'dateFrom')}
                selectsStart
                startDate={filters.dateFrom}
                endDate={filters.dateTo}
                placeholderText="Sélectionner une date"
                className="w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border"
                locale="fr"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date de fin
              </label>
              <DatePicker
                selected={filters.dateTo}
                onChange={(date) => handleDateChange(date, 'dateTo')}
                selectsEnd
                startDate={filters.dateFrom}
                endDate={filters.dateTo}
                minDate={filters.dateFrom}
                placeholderText="Sélectionner une date"
                className="w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border"
                locale="fr"
              />
            </div>
            
            <div>
              <label htmlFor="searchQuery" className="block text-sm font-medium text-gray-700 mb-1">
                Recherche
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="searchQuery"
                  name="searchQuery"
                  value={filters.searchQuery}
                  onChange={handleFilterChange}
                  placeholder="ID transaction, référence..."
                  className="w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-4 flex justify-end">
            <button
              onClick={clearFilters}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Réinitialiser les filtres
            </button>
          </div>
        </div>

        {/* Tableau des transactions */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              {user.user_type === 'merchant' ? 'Transactions de paiement' : 'Historique de paiement'}
            </h2>
          </div>
          
          {error && (
            <div className="px-6 py-4 bg-red-50">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
          
          {transactions.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune transaction trouvée</h3>
              <p className="mt-1 text-sm text-gray-500">
                Essayez d'ajuster vos critères de recherche ou de filtrage
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Transaction
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date & Heure
                      </th>
                      {user.user_type === 'merchant' && (
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Client
                        </th>
                      )}
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Méthode
                      </th>
                      <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Montant
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Statut
                      </th>
                      <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {transactions.map((transaction) => (
                      <tr key={transaction.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {transaction.reference || transaction.id}
                          </div>
                          <div className="text-sm text-gray-500">
                            {transaction.description || 'Paiement'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {new Date(transaction.created_at).toLocaleDateString('fr-FR')}
                          </div>
                          <div className="text-sm text-gray-500">
                            {new Date(transaction.created_at).toLocaleTimeString('fr-FR')}
                          </div>
                        </td>
                        {user.user_type === 'merchant' && (
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {transaction.customer_name || 'Anonyme'}
                            </div>
                            <div className="text-sm text-gray-500">
                              {transaction.customer_email || ''}
                            </div>
                          </td>
                        )}
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getPaymentMethodIcon(transaction.payment_method)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className={`text-sm font-medium ${
                            transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {formatAmount(Math.abs(transaction.amount), transaction.currency)}
                          </div>
                          {transaction.fee > 0 && (
                            <div className="text-xs text-gray-500">
                              Frais: {formatAmount(transaction.fee, transaction.currency)}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(transaction.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button className="text-blue-600 hover:text-blue-900 mr-3">
                            Détails
                          </button>
                          {transaction.status === 'completed' && (
                            <button className="text-gray-600 hover:text-gray-900">
                              Reçu
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Pagination */}
              <div className="bg-gray-50 px-6 py-3 flex items-center justify-between border-t border-gray-200">
                <div className="flex-1 flex justify-between sm:hidden">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}`}
                  >
                    Précédent
                  </button>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}`}
                  >
                    Suivant
                  </button>
                </div>
                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700">
                      Affichage de <span className="font-medium">{(currentPage - 1) * transactionsPerPage + 1}</span> à{' '}
                      <span className="font-medium">{Math.min(currentPage * transactionsPerPage, totalTransactions)}</span> sur{' '}
                      <span className="font-medium">{totalTransactions}</span> transactions
                    </p>
                  </div>
                  <div>
                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                      <button
                        onClick={() => setCurrentPage(1)}
                        disabled={currentPage === 1}
                        className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}`}
                      >
                        <span className="sr-only">Première</span>
                        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                          <path fillRule="evenodd" d="M8.707 5.293a1 1 0 010 1.414L5.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </button>
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className={`relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}`}
                      >
                        <span className="sr-only">Précédent</span>
                        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </button>
                      
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                              currentPage === pageNum
                                ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className={`relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}`}
                      >
                        <span className="sr-only">Suivant</span>
                        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                        </svg>
                      </button>
                      <button
                        onClick={() => setCurrentPage(totalPages)}
                        disabled={currentPage === totalPages}
                        className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}`}
                      >
                        <span className="sr-only">Dernière</span>
                        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                          <path fillRule="evenodd" d="M11.293 14.707a1 1 0 010-1.414L14.586 10l-3.293-3.293a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
        
        {/* Cartes récapitulatives */}
        {user.user_type === 'merchant' && transactions.length > 0 && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Revenu total</p>
                  <p className="mt-1 text-2xl font-semibold text-gray-900">
                    {formatAmount(
                      transactions.reduce((sum, t) => t.status === 'completed' ? sum + t.amount : sum, 0),
                      transactions[0]?.currency
                    )}
                  </p>
                </div>
                <div className="bg-green-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
            
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Transactions en attente</p>
                  <p className="mt-1 text-2xl font-semibold text-gray-900">
                    {transactions.filter(t => t.status === 'pending').length}
                  </p>
                </div>
                <div className="bg-yellow-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
            
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Frais totaux</p>
                  <p className="mt-1 text-2xl font-semibold text-gray-900">
                    {formatAmount(
                      transactions.reduce((sum, t) => sum + (t.fee || 0), 0),
                      transactions[0]?.currency
                    )}
                  </p>
                </div>
                <div className="bg-blue-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default HistoriqueTransactions;