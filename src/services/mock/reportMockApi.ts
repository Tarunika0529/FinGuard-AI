export const generateReport = async () => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return {
    id: 'RPT-8831',
    title: 'Fraud Investigation Summary',
    status: 'Generated',
  };
};
