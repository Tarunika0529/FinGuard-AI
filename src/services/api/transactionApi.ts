import { mockTransactions } from '../../data/mockData';
import type { Transaction } from '../../types';

export const getTransactions = async (): Promise<Transaction[]> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return mockTransactions;
};

export const getTransactionById = async (id: string): Promise<Transaction | undefined> => {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return mockTransactions.find((transaction) => transaction.id === id);
};
