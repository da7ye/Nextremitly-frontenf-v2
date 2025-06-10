// import React, { useState } from 'react';

// const PersonnelProfile = () => {
//   const [activeTab, setActiveTab] = useState('send'); // 'send' or 'request'
//   const [amount, setAmount] = useState('');
//   const [selectedWallet, setSelectedWallet] = useState('bankily');
//   const [note, setNote] = useState('');

//   // Mock personnel data
//   const personnel = {
//     name: "Mohamed Amine",
//     phone: "+222 36 54 12 78",
//     email: "m.amine@example.com",
//     verificationStatus: "verified",
//     activePaymentCodes: [
//       { wallet: 'Bankily', code: 'AMINE123' },
//       { wallet: 'PayPal', code: 'm.amine@example.com' },
//       { wallet: 'Sedad', code: '785412369' },
//     ],
//     rating: 4.7,
//     transactionsCount: 142,
//   };

//   const wallets = [
//     { id: 'bankily', name: 'Bankily', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
//     { id: 'paypal', name: 'PayPal', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
//     { id: 'sedad', name: 'Sedad', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
//     { id: 'mtn', name: 'MTN Money', icon: 'M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z' },
//   ];

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     // Handle transaction submission
//     alert(`Transaction of ${amount}UM to ${personnel.name} via ${selectedWallet} submitted!`);
//     setAmount('');
//     setNote('');
//   };

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Profile Header */}
//       <div className="bg-gradient-to-r from-blue-600 to-blue-800 py-12 px-4 sm:px-6 lg:px-8 text-white">
//         <div className="max-w-3xl mx-auto">
//           <div className="flex flex-col md:flex-row items-center">
//             <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center mb-4 md:mb-0 md:mr-6">
//               <svg className="h-12 w-12 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
//               </svg>
//             </div>
//             <div>
//               <h1 className="text-2xl font-bold">{personnel.name}</h1>
//               <div className="flex items-center mt-2">
//                 <div className="flex items-center">
//                   {[...Array(5)].map((_, i) => (
//                     <svg
//                       key={i}
//                       className={`h-5 w-5 ${i < Math.floor(personnel.rating) ? 'text-yellow-400' : 'text-gray-300'}`}
//                       fill="currentColor"
//                       viewBox="0 0 20 20"
//                     >
//                       <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
//                     </svg>
//                   ))}
//                   <span className="ml-1 text-sm text-blue-100">{personnel.rating} ({personnel.transactionsCount} transactions)</span>
//                 </div>
//               </div>
//               <div className="mt-2 flex flex-wrap gap-2">
//                 {personnel.verificationStatus === 'verified' && (
//                   <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
//                     <svg className="-ml-0.5 mr-1.5 h-2 w-2 text-green-400" fill="currentColor" viewBox="0 0 8 8">
//                       <circle cx={4} cy={4} r={3} />
//                     </svg>
//                     Compte vérifié
//                   </span>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Main Content */}
//       <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {/* Payment Tabs */}
//         <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
//           <div className="border-b border-gray-200">
//             <nav className="-mb-px flex">
//               <button
//                 onClick={() => setActiveTab('send')}
//                 className={`w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm ${activeTab === 'send' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
//               >
//                 Envoyer de l'argent
//               </button>
//               <button
//                 onClick={() => setActiveTab('request')}
//                 className={`w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm ${activeTab === 'request' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
//               >
//                 Demander un paiement
//               </button>
//             </nav>
//           </div>
//           <div className="p-6">
//             {activeTab === 'send' ? (
//               <form onSubmit={handleSubmit}>
//                 <div className="mb-4">
//                   <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
//                     Montant (UM)
//                   </label>
//                   <div className="mt-1 relative rounded-md shadow-sm">
//                     <input
//                       type="number"
//                       id="amount"
//                       className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-3 pr-12 py-3 sm:text-sm border-gray-300 rounded-md"
//                       placeholder="0.00"
//                       value={amount}
//                       onChange={(e) => setAmount(e.target.value)}
//                       required
//                     />
//                     <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
//                       <span className="text-gray-500 sm:text-sm">UM</span>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="mb-4">
//                   <label htmlFor="wallet" className="block text-sm font-medium text-gray-700 mb-1">
//                     Portefeuille
//                   </label>
//                   <select
//                     id="wallet"
//                     className="mt-1 block w-full pl-3 pr-10 py-3 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
//                     value={selectedWallet}
//                     onChange={(e) => setSelectedWallet(e.target.value)}
//                   >
//                     {wallets.map((wallet) => (
//                       <option key={wallet.id} value={wallet.id}>{wallet.name}</option>
//                     ))}
//                   </select>
//                 </div>

//                 <div className="mb-6">
//                   <label htmlFor="note" className="block text-sm font-medium text-gray-700 mb-1">
//                     Note (Optionnel)
//                   </label>
//                   <textarea
//                     id="note"
//                     rows={3}
//                     className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border border-gray-300 rounded-md"
//                     placeholder="Ajouter une note..."
//                     value={note}
//                     onChange={(e) => setNote(e.target.value)}
//                   />
//                 </div>

//                 <button
//                   type="submit"
//                   className="w-full bg-blue-600 border border-transparent rounded-md py-3 px-4 flex items-center justify-center text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
//                 >
//                   Envoyer à {personnel.name}
//                 </button>
//               </form>
//             ) : (
//               <div>
//                 <div className="mb-4">
//                   <p className="text-sm text-gray-600 mb-3">
//                     Demandez un paiement à {personnel.name} en partageant un lien ou en envoyant une demande directe.
//                   </p>
//                 </div>
//                 <div className="space-y-4">
//                   <button className="w-full bg-white border border-gray-300 rounded-md py-3 px-4 flex items-center justify-center text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
//                     <svg className="h-5 w-5 mr-2 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
//                     </svg>
//                     Copier le lien de demande
//                   </button>
//                   <button className="w-full bg-white border border-gray-300 rounded-md py-3 px-4 flex items-center justify-center text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
//                     <svg className="h-5 w-5 mr-2 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
//                     </svg>
//                     Demander via contact
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Payment Codes */}
//         <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
//           <div className="px-6 py-4 border-b border-gray-200">
//             <h2 className="text-lg font-medium text-gray-900">Codes de Paiement</h2>
//           </div>
//           <div className="divide-y divide-gray-200">
//             {personnel.activePaymentCodes.map((code, index) => (
//               <div key={index} className="px-6 py-4">
//                 <div className="flex items-center justify-between">
//                   <div className="flex items-center">
//                     <div className="bg-blue-100 p-2 rounded-full mr-4">
//                       <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={wallets.find(w => w.name.toLowerCase() === code.wallet.toLowerCase())?.icon || 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z'} />
//                       </svg>
//                     </div>
//                     <div>
//                       <p className="text-sm font-medium text-gray-900">{code.wallet}</p>
//                       <p className="text-sm text-gray-500">Code: {code.code}</p>
//                     </div>
//                   </div>
//                   <button className="ml-4 bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
//                     Copier
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* Contact Info */}
//         <div className="bg-white rounded-lg shadow overflow-hidden">
//           <div className="px-6 py-4 border-b border-gray-200">
//             <h2 className="text-lg font-medium text-gray-900">Informations de Contact</h2>
//           </div>
//           <div className="divide-y divide-gray-200">
//             <div className="px-6 py-4">
//               <div className="flex items-center">
//                 <div className="bg-gray-100 p-2 rounded-full mr-4">
//                   <svg className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
//                   </svg>
//                 </div>
//                 <div>
//                   <p className="text-sm font-medium text-gray-900">Téléphone</p>
//                   <p className="text-sm text-gray-500">{personnel.phone}</p>
//                 </div>
//               </div>
//             </div>
//             <div className="px-6 py-4">
//               <div className="flex items-center">
//                 <div className="bg-gray-100 p-2 rounded-full mr-4">
//                   <svg className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
//                   </svg>
//                 </div>
//                 <div>
//                   <p className="text-sm font-medium text-gray-900">Email</p>
//                   <p className="text-sm text-gray-500">{personnel.email}</p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PersonnelProfile;
import React, { useState } from 'react';

const PersonnelProfile = () => {
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState('');
  const [transactionAmount, setTransactionAmount] = useState('');
  const [transactionNote, setTransactionNote] = useState('');

  const walletOptions = [
    { id: 'paypal', name: 'PayPal', icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z', color: 'blue' },
    { id: 'stripe', name: 'Stripe', icon: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z', color: 'purple' },
    { id: 'wise', name: 'Wise', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z', color: 'green' },
    { id: 'bank', name: 'Bank Transfer', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4', color: 'yellow' }
  ];

  const handleSendTransaction = () => {
    if (selectedWallet && transactionAmount) {
      // Handle transaction logic here
      alert(`Transaction of $${transactionAmount} sent via ${walletOptions.find(w => w.id === selectedWallet)?.name}`);
      setShowTransactionModal(false);
      setSelectedWallet('');
      setTransactionAmount('');
      setTransactionNote('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 ">
      

      {/* Main Content */}
      <main className=" mx-auto px-4 sm:px-6 py-6 lg:px-30">
        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-blue-600 to-green-600 h-32"></div>
          <div className="relative px-6 pb-6">
            <div className="flex items-center">
              <img
                className="h-24 w-24 rounded-full border-4 border-white -mt-12 relative z-10"
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                alt="John Smith"
              />
              <div className="ml-6 pt-6">
                <h1 className="text-2xl font-bold text-gray-900">Mohamed Babah</h1>
                <p className="text-sm text-gray-500">Senior Software Developer</p>
                <p className="text-sm text-gray-500">21 years old</p>
                <div className="flex items-center mt-2">
                  <div className="h-3 w-3 bg-green-400 rounded-full mr-2"></div>
                  <span className="text-sm text-gray-600">Active Account</span>
                </div>
              </div>
            </div>
            <div className="absolute top-4 right-6">
              <button
                onClick={() => setShowTransactionModal(true)}
                className="bg-blue-600 text-white px-6 py-2 rounded-md font-medium hover:bg-blue-700 flex items-center"
              >
                <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Send Payment
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Information */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Profile Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-500">Employee ID</label>
                  <p className="mt-1 text-sm text-gray-900">EMP-2024-001</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Department</label>
                  <p className="mt-1 text-sm text-gray-900">Engineering</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Email</label>
                  <p className="mt-1 text-sm text-gray-900">Mohamed Babah@nextremitly.com</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Phone</label>
                  <p className="mt-1 text-sm text-gray-900">20593670</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Address</label>
                  <p className="mt-1 text-sm text-gray-900">123  Teyarett, Nouackchott</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Join Date</label>
                  <p className="mt-1 text-sm text-gray-900">January 15, 2022</p>
                </div>
              </div>
            </div>

            {/* Available Wallets */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Available Payment Methods</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {walletOptions.map((wallet) => (
                  <div key={wallet.id} className="flex flex-col items-center p-4 border rounded-lg hover:bg-gray-50">
                    <div className={`bg-${wallet.color}-100 p-3 rounded-full mb-2`}>
                      <svg className={`h-6 w-6 text-${wallet.color}-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={wallet.icon} />
                      </svg>
                    </div>
                    <span className="text-sm font-medium text-gray-700">{wallet.name}</span>
                    <div className="h-2 w-2 bg-green-400 rounded-full mt-1"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Recent Transactions</h2>
              <div className="space-y-4">
                {[
                  { id: 1, from: 'Sarah Wilson', amount: '$250.00', date: '2 hours ago', type: 'received' },
                  { id: 2, from: 'Mike Johnson', amount: '$75.50', date: '1 day ago', type: 'received' },
                  { id: 3, from: 'Lisa Chen', amount: '$180.00', date: '3 days ago', type: 'received' },
                  { id: 4, from: 'David Brown', amount: '$95.25', date: '1 week ago', type: 'received' }
                ].map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className="bg-green-100 p-2 rounded-full mr-3">
                        <svg className="h-4 w-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{transaction.from}</p>
                        <p className="text-xs text-gray-500">{transaction.date}</p>
                      </div>
                    </div>
                    <span className="text-sm font-medium text-green-600">+{transaction.amount}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Transaction Modal */}
      {showTransactionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Send Payment to John Smith</h3>
              <button
                onClick={() => setShowTransactionModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                <div className="grid grid-cols-2 gap-2">
                  {walletOptions.map((wallet) => (
                    <button
                      key={wallet.id}
                      onClick={() => setSelectedWallet(wallet.id)}
                      className={`p-3 border rounded-lg flex flex-col items-center ${
                        selectedWallet === wallet.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <div className={`bg-${wallet.color}-100 p-2 rounded-full mb-1`}>
                        <svg className={`h-4 w-4 text-${wallet.color}-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={wallet.icon} />
                        </svg>
                      </div>
                      <span className="text-xs font-medium text-gray-700">{wallet.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-500">$</span>
                  <input
                    type="number"
                    value={transactionAmount}
                    onChange={(e) => setTransactionAmount(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Note (Optional)</label>
                <textarea
                  value={transactionNote}
                  onChange={(e) => setTransactionNote(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Add a note..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowTransactionModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendTransaction}
                  disabled={!selectedWallet || !transactionAmount}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Send Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center">
              <span className="ml-2 text-sm text-gray-500">© 2025 Nextremitly, Inc.</span>
            </div>
            <div className="mt-4 md:mt-0 flex space-x-6">
              <a href="#" className="text-sm text-gray-500 hover:text-gray-700">Privacy</a>
              <a href="#" className="text-sm text-gray-500 hover:text-gray-700">Terms</a>
              <a href="#" className="text-sm text-gray-500 hover:text-gray-700">Help</a>
              <a href="#" className="text-sm text-gray-500 hover:text-gray-700">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PersonnelProfile;