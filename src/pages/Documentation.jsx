// src/pages/Documentation.jsx
import React, { useState } from 'react';

const Documentation = () => {
  const [activeTab, setActiveTab] = useState('getting-started');

  const tabs = [
    { id: 'getting-started', label: 'Getting Started' },
    { id: 'authentication', label: 'Authentication' },
    { id: 'payment-sessions', label: 'Payment Sessions' },
    { id: 'webhooks', label: 'Webhooks' },
    { id: 'examples', label: 'Code Examples' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="lg:px-30 py-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-4 md:mb-0">
              <h1 className="text-2xl font-bold text-white">Documentation de l’API Nextremitly</h1>
              <p className="mt-1 text-blue-100">Guide complet pour intégrer la passerelle de paiement Nextremitly</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-4">
              <nav className="space-y-2">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium ${
                      activeTab === tab.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow p-6">
              {activeTab === 'getting-started' && (
                <div className="prose max-w-none">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Pour commencer</h2>
                  
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Vue d’ensemble</h3>
                  <p className="text-gray-600 mb-4">
                    Nextremitly, la passerelle de paiement qui centralise vos encaissements depuis Bankily, Sedad, Bimbank, PayPal et bien plus encore en Mauritanie.
                  </p>

                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Flux d’intégration</h3>
                  <ol className="list-decimal list-inside space-y-2 text-gray-600 mb-4">
                    <li>Créez un compte marchand et vérifiez votre entreprise</li>
                    <li>Générez vos clés API depuis votre tableau de bord</li>
                    <li>Configurez vos comptes de portefeuille</li>
                    <li>Créez des sessions de paiement depuis votre backend</li>
                    <li>Redirigez les clients vers notre widget de paiement</li>
                    <li>Gérer les notifications webhook</li>
                  </ol>

                  <h3 className="text-lg font-semibold text-gray-800 mb-2">URL de base</h3>
                  <div className="bg-gray-100 rounded p-3 mb-4">
                    <code className="text-sm">https://api.nextremitly.com</code>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Devises prises en charge</h3>
                  <ul className="list-disc list-inside space-y-1 text-gray-600 mb-6">
                    <li>MRU - Mauritanian Ouguiya (primary)</li>
                    <li>USD - US Dollar</li>
                    <li>EUR - Euro</li>
                  </ul>
                  
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Types de clés API</h3>
                  <div className="space-y-3 mb-4">
                    <div className="border border-yellow-200 bg-yellow-50 rounded p-3">
                      <h4 className="font-medium text-yellow-800">Clés de test</h4>
                      <p className="text-sm text-yellow-700">À utiliser pour le développement et les tests. Commencez par<code>nxt_test_</code></p>
                    </div>
                    <div className="border border-green-200 bg-green-50 rounded p-3">
                      <h4 className="font-medium text-green-800">Live Keys</h4>
                      <p className="text-sm text-green-700">À utiliser pour les transactions en production. Commencez par <code>nxt_live_</code></p>
                    </div>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Gestion des erreurs</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <pre className="text-sm overflow-x-auto">
{`HTTP/1.1 401 Unauthorized
{
  "error": "Invalid API key",
  "code": "INVALID_KEY"
}`}
                    </pre>
                  </div>
                </div>
              )}

              {activeTab === 'authentication' && (
                <div className="prose max-w-none">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Authentification</h2>
                  
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Clés API</h3>
                  <p className="text-gray-600 mb-4">
                    Toutes les requêtes API doivent être authentifiées en utilisant votre clé API dans l’en-tête Authorization.
                  </p>

                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <h4 className="font-medium text-gray-800 mb-2">En-têtes de requête</h4>
                    <pre className="text-sm overflow-x-auto">
{`Authorization: Bearer YOUR_API_KEY
Content-Type: application/json`}
                    </pre>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Types de clés API</h3>
                  <div className="space-y-3 mb-4">
                    <div className="border border-yellow-200 bg-yellow-50 rounded p-3">
                      <h4 className="font-medium text-yellow-800">Clés de test</h4>
                      <p className="text-sm text-yellow-700">À utiliser pour le développement et les tests. Commencez par <code>nxt_test_</code></p>
                    </div>
                    <div className="border border-green-200 bg-green-50 rounded p-3">
                      <h4 className="font-medium text-green-800">Clés de production</h4>
                      <p className="text-sm text-green-700">À utiliser pour les transactions en production. Commencez par <code>nxt_live_</code></p>
                    </div>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Gestion des erreurs</h3>
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <pre className="text-sm overflow-x-auto">
{`HTTP/1.1 401 Unauthorized
{
  "error": "Invalid API key",
  "code": "INVALID_KEY"
}`}
                    </pre>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Limitation du débit</h3>
                  <p className="text-gray-600 mb-4">
                    Les requêtes API sont limitées en nombre afin de prévenir les abus:
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Test keys: 100 requêtes par minute</li>
                    <li>Live keys: 1000 100 requêtes par minute</li>
                    <li>Payment creation: 50 requêtes par minute</li>
                  </ul>
                </div>
              )}

              {activeTab === 'payment-sessions' && (
                <div className="prose max-w-none">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Sessions de paiement</h2>
                  
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Créer une session de paiement</h3>
                  <p className="text-gray-600 mb-4">
                    Créez une nouvelle session de paiement lorsqu’un client passe à la caisse.
                  </p>

                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <h4 className="font-medium text-gray-800 mb-2">POST /api/payment/sessions/</h4>
                    <pre className="text-sm overflow-x-auto">
{`{
  "amount": 100.00,
  "currency": "MRU",
  "description": "Order #12345",
  "customer_email": "customer@example.com",
  "customer_phone": "+22212345678",
  "success_url": "https://yoursite.com/success",
  "cancel_url": "https://yoursite.com/cancel",
  "webhook_url": "https://yoursite.com/webhook",
  "metadata": {
    "order_id": "12345",
    "customer_id": "67890"
  }
}`}
                    </pre>
                  </div>

                  <h4 className="font-medium text-gray-800 mb-2">Réponse</h4>
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <pre className="text-sm overflow-x-auto">
{`{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "payment_url": "https://nextremitly.com/payment/550e8400-e29b-41d4-a716-446655440000",
  "status": "pending",
  "expires_at": "2023-12-01T12:30:00Z",
  "amount": 100.00,
  "currency": "MRU"
}`}
                    </pre>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Statut de la session</h3>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <span className="w-20 text-sm font-mono bg-gray-100 px-2 py-1 rounded">En attente</span>
                      <span className="ml-3 text-gray-600">Session créée, en attente du client</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-20 text-sm font-mono bg-blue-100 px-2 py-1 rounded">Authentifié</span>
                      <span className="ml-3 text-gray-600">Client connecté</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-20 text-sm font-mono bg-yellow-100 px-2 py-1 rounded">En cours de traitement</span>
                      <span className="ml-3 text-gray-600">Paiement en cours de traitement</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-20 text-sm font-mono bg-green-100 px-2 py-1 rounded">Terminé</span>
                      <span className="ml-3 text-gray-600">Paiement réussi</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-20 text-sm font-mono bg-red-100 px-2 py-1 rounded">Échoué</span>
                      <span className="ml-3 text-gray-600">Paiement échoué</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'webhooks' && (
                <div className="prose max-w-none">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Webhooks</h2>
                  
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Vue d’ensemble

                  </h3>
                  <p className="text-gray-600 mb-4">
                    Les webhooks notifient votre serveur des changements de statut de paiement en temps réel
                  </p>

                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Événements Webhook</h3>
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <h4 className="font-medium text-gray-800 mb-2">Paiement terminé</h4>
                    <pre className="text-sm overflow-x-auto">
{`POST https://yoursite.com/webhook
Content-Type: application/json

{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "completed",
  "amount": 100.00,
  "currency": "MRU",
  "transaction_id": "txn_123456789",
  "external_transaction_id": "BNK_987654",
  "completed_at": "2023-12-01T12:35:00Z",
  "metadata": {
    "order_id": "12345"
  },
  "timestamp": "2023-12-01T12:35:05Z"
}`}
                    </pre>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Sécurité des webhooks</h3>
                  <div className="space-y-3">
                    <div className="border border-blue-200 bg-blue-50 rounded p-3">
                      <h4 className="font-medium text-blue-800">Vérification</h4>
                      <p className="text-sm text-blue-700">Vérifiez toujours les signatures des webhooks pour garantir leur authenticité</p>
                    </div>
                    <div className="border border-yellow-200 bg-yellow-50 rounded p-3">
                      <h4 className="font-medium text-yellow-800">Idempotence</h4>
                      <p className="text-sm text-yellow-700">Traitez les appels webhook en double de manière appropriée</p>
                    </div>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-800 mb-2 mt-4">Exemple de gestionnaire de webhook</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <pre className="text-sm overflow-x-auto">
{`// Express.js webhook handler
app.post('/webhook', express.json(), (req, res) => {
  const { session_id, status, transaction_id } = req.body;
  
  // Verify webhook signature (recommended)
  // if (!verifySignature(req)) {
  //   return res.status(401).send('Unauthorized');
  // }
  
  switch (status) {
    case 'completed':
      // Payment successful - fulfill order
      fulfillOrder(session_id);
      break;
    case 'failed':
      // Payment failed - handle accordingly
      handleFailedPayment(session_id);
      break;
  }
  
  res.status(200).send('OK');
});`}
                    </pre>
                  </div>
                </div>
              )}

              {activeTab === 'examples' && (
                <div className="prose max-w-none">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Exemples de code</h2>
                  
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Node.js/Express</h3>
                  <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <pre className="text-sm overflow-x-auto">
{`const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

// Create payment session
app.post('/create-payment', async (req, res) => {
  try {
    const response = await axios.post(
      'https://api.nextremitly.com/api/payment/sessions/',
      {
        amount: req.body.amount,
        currency: 'MRU',
        description: req.body.description,
        customer_email: req.body.email,
        success_url: 'https://yoursite.com/success',
        cancel_url: 'https://yoursite.com/cancel',
        webhook_url: 'https://yoursite.com/webhook'
      },
      {
        headers: {
          'Authorization': \`Bearer \${process.env.NEXTREMITLY_API_KEY}\`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});`}
                    </pre>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-800 mb-2">PHP/Laravel</h3>
                  <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <pre className="text-sm overflow-x-auto">
{`<?php

use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\Http;

class PaymentController extends Controller
{
    public function createPayment(Request $request)
    {
        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . env('NEXTREMITLY_API_KEY'),
            'Content-Type' => 'application/json',
        ])->post('https://api.nextremitly.com/api/payment/sessions/', [
            'amount' => $request->amount,
            'currency' => 'MRU',
            'description' => $request->description,
            'customer_email' => $request->email,
            'success_url' => 'https://yoursite.com/success',
            'cancel_url' => 'https://yoursite.com/cancel',
            'webhook_url' => 'https://yoursite.com/webhook',
        ]);

        return response()->json($response->json());
    }
    
    public function handleWebhook(Request $request)
    {
        $sessionId = $request->session_id;
        $status = $request->status;
        
        if ($status === 'completed') {
            // Handle successful payment
            $this->fulfillOrder($sessionId);
        }
        
        return response('OK', 200);
    }
}`}
                    </pre>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Python/Django</h3>
                  <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <pre className="text-sm overflow-x-auto">
{`import requests
from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.conf import settings
import json

def create_payment(request):
    data = json.loads(request.body)
    
    response = requests.post(
        'https://api.nextremitly.com/api/payment/sessions/',
        headers={
            'Authorization': f'Bearer {settings.NEXTREMITLY_API_KEY}',
            'Content-Type': 'application/json'
        },
        json={
            'amount': data['amount'],
            'currency': 'MRU',
            'description': data['description'],
            'customer_email': data['email'],
            'success_url': 'https://yoursite.com/success',
            'cancel_url': 'https://yoursite.com/cancel',
            'webhook_url': 'https://yoursite.com/webhook'
        }
    )
    
    return JsonResponse(response.json())

@csrf_exempt
def webhook_handler(request):
    data = json.loads(request.body)
    session_id = data['session_id']
    status = data['status']
    
    if status == 'completed':
        # Handle successful payment
        fulfill_order(session_id)
    
    return HttpResponse('OK')`}
                    </pre>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Frontend Integration</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <pre className="text-sm overflow-x-auto">
{`// JavaScript frontend
async function initiatePayment(orderData) {
  // Create payment session on your backend
  const response = await fetch('/api/create-payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData)
  });
  
  const session = await response.json();
  
  // Redirect to Nextremitly payment page
  window.location.href = session.payment_url;
}

// Or open in popup
function openPaymentPopup(paymentUrl) {
  const popup = window.open(
    paymentUrl,
    'nextremitly-payment',
    'width=600,height=800,scrollbars=yes'
  );
  
  // Listen for payment completion
  window.addEventListener('message', (event) => {
    if (event.data.type === 'payment-completed') {
      popup.close();
      window.location.href = '/success';
    }
  });
}`}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Documentation;