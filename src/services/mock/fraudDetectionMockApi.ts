import { mockTransactions } from '../../data/mockData';

export const runFraudDetection = async (transactionId: string) => {
  await new Promise((resolve) => setTimeout(resolve, 550));
  const transaction = mockTransactions.find((item) => item.id === transactionId) ?? mockTransactions[0];

  return {
    riskScore: transaction.riskScore,
    fraudProbability: transaction.fraudProbability,
    riskLevel: 'CRITICAL',
    confidence: 0.91,
    modelVersion: 'FraudVision-4.7',
    riskFactors: [
      'Shared device across multiple accounts',
      'Suspicious IP relationship',
      'High transaction velocity',
      'Destination account has previous fraud history',
    ],
  };
};
