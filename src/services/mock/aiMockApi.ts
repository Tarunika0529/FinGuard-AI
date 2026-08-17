import type { AIMessage, InvestigationContext } from '../../types';
import { mockGraphNodes, mockTransactions } from '../../data/mockData';

export const generateInvestigationExplanation = async (context: Partial<InvestigationContext>) => {
  await new Promise((resolve) => setTimeout(resolve, 550));

  return {
    answer: `This transaction has multiple high-confidence risk indicators. Shared device activity across ${mockGraphNodes.length} entities, suspicious IP reuse, and elevated merchant risk combine to produce a ${context.riskAssessment?.riskScore ?? 92}/100 score for this investigation.`,
    messages: [
      { id: 'ai-1', role: 'assistant', content: 'Graph evidence suggests coordinated account behavior.', timestamp: new Date().toISOString() },
    ] as AIMessage[],
  };
};

export const investigateTransaction = async (transactionId: string) => {
  await new Promise((resolve) => setTimeout(resolve, 650));
  const transaction = mockTransactions.find((item) => item.id === transactionId) ?? mockTransactions[0];

  return {
    transaction,
    riskAssessment: {
      riskScore: transaction.riskScore,
      fraudProbability: transaction.fraudProbability,
      riskLevel: 'CRITICAL',
      confidence: 0.91,
      riskFactors: [
        'Shared device across multiple accounts',
        'Suspicious IP relationship',
        'High transaction velocity',
        'Destination account has previous fraud history',
      ],
      modelVersion: 'FraudGNN-v4.7',
    },
    gnnAnalysis: {
      fraudRings: ['Ring-UTA-44', 'Ring-AML-09'],
      suspiciousClusters: ['Device cluster D44', 'Merchant cluster M55'],
      networkRisk: 94,
    },
    connectedEntities: mockGraphNodes,
    graphEvidence: [
      {
        question: 'Why is this transaction suspicious?',
        entities: ['D44', 'IP-192-168-01', 'A501'],
        relatedEntities: ['C101', 'M55'],
        summary: 'The transaction is linked to a re-used device and suspicious IP seen across multiple customer records.',
      },
    ],
    historicalCases: [
      { id: 'HC-88', title: 'Travel mule settlement ring', description: 'Multiple travelers used the same device during cross-border transfers.', similarity: 0.91 },
    ],
    aiExplanation: 'Coordinated network activity, device reuse, and positive merchant anomaly indicate synthetic mule behavior.',
    recommendedActions: ['Freeze account funds', 'Request KYC verification', 'Escalate to AML'],
  };
};
