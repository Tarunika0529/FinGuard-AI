import { mockGraphEdges, mockGraphNodes } from '../../data/mockData';

export const runGraphFraudAnalysis = async (transactionId: string) => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return {
    transactionId,
    fraudRings: ['Ring-UTA-44', 'Ring-AML-09'],
    suspiciousClusters: ['Shared device D44', 'Shared IP 192.xxx'],
    nodeRisk: mockGraphNodes,
    edges: mockGraphEdges,
    summary: 'Network analysis indicates a suspicious fraud ring around reused device and IP patterns.',
  };
};

export const retrieveGraphEvidence = async (query: string) => {
  await new Promise((resolve) => setTimeout(resolve, 450));
  return {
    question: query,
    entities: ['T1024', 'D44', 'IP-192-168-01', 'A501'],
    relatedEntities: ['C101', 'M55', 'A900'],
    summary: 'GraphRAG identified a shared device and reused IP across suspicious accounts.',
  };
};
