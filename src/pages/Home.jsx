import React, { useState } from 'react';

const HomeScreen = () => {
  const [userType, setUserType] = useState('merchant'); // 'merchant' or 'personnel'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* User Type Toggle */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-end py-3">
            <div className="inline-flex rounded-md shadow-sm">
              <button
                onClick={() => setUserType('merchant')}
                className={`px-4 py-2 text-sm font-medium rounded-l-md ${
                  userType === 'merchant'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                Marchand
              </button>
              <button
                onClick={() => setUserType('personnel')}
                className={`px-4 py-2 text-sm font-medium rounded-r-md ${
                  userType === 'personnel'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                Personnel
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto px-4 sm:px-6 lg:px-30 py-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-4 md:mb-0">
              <h1 className="text-2xl font-bold text-white">
                Bienvenue, Mohamed {userType === 'merchant' ? '(Marchand)' : '(Personnel)'}
              </h1>
              <p className="mt-1 text-blue-100">
                {userType === 'merchant'
                  ? 'Votre tableau de bord de passerelle de paiement avec suivi des transactions en temps réel'
                  : 'Gérez vos paiements et transactions avec différents portefeuilles'}
              </p>
            </div>
            <div className="flex space-x-3">
              {userType === 'merchant' ? (
                <>
                  <button className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium hover:bg-blue-50">
                    Créer un lien de paiement
                  </button>
                  <button className="bg-blue-700 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-800">
                    Voir les soldes
                  </button>
                </>
              ) : (
                <>
                  <button className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium hover:bg-blue-50">
                    Envoyer de l'argent
                  </button>
                  <button className="bg-blue-700 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-800">
                    Demander un paiement
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {/* Total Revenue/Received */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {userType === 'merchant' ? 'Revenu Total' : 'Argent Reçu'}
                </p>
                <p className="mt-1 text-2xl font-semibold text-gray-900">12 843,75 UM</p>
                <p className="mt-1 text-sm text-green-600 flex items-center">
                  <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                  12,5% par rapport au mois dernier
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Daily Revenue/Sent */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {userType === 'merchant' ? 'Revenu du Jour' : 'Argent Envoyé'}
                </p>
                <p className="mt-1 text-2xl font-semibold text-gray-900">
                  {userType === 'merchant' ? '1 420,50 UM' : '980,25 UM'}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {userType === 'merchant' ? '15 transactions' : '8 transactions'}
                </p>
              </div>
              <div className={userType === 'merchant' ? "bg-green-100 p-3 rounded-full" : "bg-orange-100 p-3 rounded-full"}>
                <svg className={`h-6 w-6 ${userType === 'merchant' ? "text-green-600" : "text-orange-600"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
            </div>
          </div>

          {/* Pending Transactions */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Transactions en Attente</p>
                <p className="mt-1 text-2xl font-semibold text-gray-900">3 245,20 UM</p>
                <p className="mt-1 text-sm text-gray-500">
                  {userType === 'merchant' 
                    ? 'En attente de confirmation OTP' 
                    : 'En attente de votre confirmation'}
                </p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-full">
                <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Active Wallets */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Portefeuilles Actifs</p>
                <p className="mt-1 text-2xl font-semibold text-gray-900">
                  {userType === 'merchant' ? '5 intégrés' : '3 connectés'}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {userType === 'merchant' 
                    ? 'Bankily, PayPal, Stripe, Sedad, MTN' 
                    : 'Bankily, PayPal, Sedad'}
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4 flex items-center">
            <div className="bg-green-100 p-2 rounded-full mr-3">
              <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Statut de Vérification</p>
              <p className="text-sm font-medium text-green-600">Vérifié</p>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-4 flex items-center">
            <div className="bg-blue-100 p-2 rounded-full mr-3">
              <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Statut du Compte</p>
              <p className="text-sm font-medium text-blue-600">Actif</p>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-4 flex items-center">
            <div className="bg-indigo-100 p-2 rounded-full mr-3">
              <svg className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">
                {userType === 'merchant' ? 'Codes de Paiement Actifs' : 'Codes de Réception Actifs'}
              </p>
              <p className="text-sm font-medium text-indigo-600">
                {userType === 'merchant' ? '3 actifs' : '2 actifs'}
              </p>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-medium text-gray-900">Transactions Récentes</h2>
            <div className="flex space-x-2">
              <button className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
                Filtrer
              </button>
              <button className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
                Exporter
              </button>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            {[
              ...(userType === 'merchant' ? [
                { 
                  id: 1, 
                  name: 'Paiement du Client #36698496', 
                  amount: '+1 200,00 UM', 
                  date: 'Aujourd\'hui, 10:45', 
                  status: 'Complété', 
                  wallet: 'Bankily',
                  icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' 
                },
                { 
                  id: 2, 
                  name: 'Paiement de Facture du Client #26548965', 
                  amount: '+450,00 UM', 
                  date: 'Hier, 14:30', 
                  status: 'En attente OTP', 
                  wallet: 'PayPal',
                  icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' 
                },
              ] : [
                { 
                  id: 1, 
                  name: 'Reçu de Ali Benali', 
                  amount: '+1 200,00 UM', 
                  date: 'Aujourd\'hui, 10:45', 
                  status: 'Complété', 
                  wallet: 'Bankily',
                  icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' 
                },
                { 
                  id: 2, 
                  name: 'Paiement à Marchand #26548965', 
                  amount: '-450,00 UM', 
                  date: 'Hier, 14:30', 
                  status: 'Complété', 
                  wallet: 'PayPal',
                  icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' 
                },
              ]),
              { 
                id: 3, 
                name: userType === 'merchant' ? 'Paiement du Client #46464859' : 'Transfert à Fatima Zahra', 
                amount: userType === 'merchant' ? '+750,00 UM' : '-750,00 UM', 
                date: '15 mars, 08:00', 
                status: 'Complété', 
                wallet: userType === 'merchant' ? 'Stripe' : 'Sedad',
                icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' 
              },
              { 
                id: 4, 
                name: userType === 'merchant' ? 'Remboursement au Client #35148596' : 'Reçu de Mohamed Amine', 
                amount: userType === 'merchant' ? '-150,00 UM' : '+150,00 UM', 
                date: '14 mars, 17:20', 
                status: userType === 'merchant' ? 'En traitement' : 'Complété', 
                wallet: 'Sedad',
                icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' 
              },
            ].map((transaction) => (
              <div key={transaction.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center">
                  <div className={`p-3 rounded-full mr-4 ${
                    transaction.status === 'Complété' ? 'bg-green-100' : 
                    transaction.status === 'En attente OTP' ? 'bg-yellow-100' : 
                    'bg-blue-100'
                  }`}>
                    <svg className={`h-6 w-6 ${
                      transaction.status === 'Complété' ? 'text-green-600' : 
                      transaction.status === 'En attente OTP' ? 'text-yellow-600' : 
                      'text-blue-600'
                    }`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={transaction.icon} />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{transaction.name}</p>
                    <div className="flex items-center mt-1">
                      <p className="text-xs text-gray-500 mr-2">{transaction.date}</p>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                        {transaction.wallet}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-medium ${
                    transaction.amount.startsWith('+') ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transaction.amount}
                  </p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    transaction.status === 'Complété' ? 'bg-green-100 text-green-800' : 
                    transaction.status === 'En attente OTP' ? 'bg-yellow-100 text-yellow-800' : 
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {transaction.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="px-6 py-4 bg-gray-50 text-center border-t border-gray-200">
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              Voir toutes les transactions →
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {userType === 'merchant' ? (
            <>
              <button className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors">
                <div className="bg-blue-100 p-3 rounded-full mb-2">
                  <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Nouveau Paiement</span>
              </button>
              <button className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors">
                <div className="bg-green-100 p-3 rounded-full mb-2">
                  <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Lien de Paiement</span>
              </button>
            </>
          ) : (
            <>
              <button className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors">
                <div className="bg-blue-100 p-3 rounded-full mb-2">
                  <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Envoyer de l'argent</span>
              </button>
              <button className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors">
                <div className="bg-green-100 p-3 rounded-full mb-2">
                  <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Demander un paiement</span>
              </button>
            </>
          )}
          
          <button className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors">
            <div className="bg-purple-100 p-3 rounded-full mb-2">
              <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <span className="text-sm font-medium text-gray-700">
              {userType === 'merchant' ? 'QR Code' : 'Mon QR Code'}
            </span>
          </button>
          
          <button className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors">
            <div className="bg-yellow-100 p-3 rounded-full mb-2">
              <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <span className="text-sm font-medium text-gray-700">Paramètres</span>
          </button>
        </div>
      </main>
    </div>
  );
};

export default HomeScreen;