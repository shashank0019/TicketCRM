import { prisma } from '../config/db';

/**
 * Generates the next sequential challan number in the format: CH-YYYY-MM-XXXX
 * Optionally accepts a transaction client (tx) to run inside an existing transaction.
 */
export const generateChallanNumber = async (tx?: any): Promise<string> => {
  const db = tx || prisma;
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const prefix = `CH-${year}-${month}-`;

  // Query the latest challan matching the current month's prefix
  const lastChallan = await db.challan.findFirst({
    where: {
      challanNumber: {
        startsWith: prefix,
      },
    },
    orderBy: {
      challanNumber: 'desc',
    },
  });

  let nextSeq = 1;
  if (lastChallan) {
    const parts = lastChallan.challanNumber.split('-');
    const lastSeqStr = parts[parts.length - 1];
    const lastSeq = parseInt(lastSeqStr, 10);
    if (!isNaN(lastSeq)) {
      nextSeq = lastSeq + 1;
    }
  }

  const seqStr = String(nextSeq).padStart(4, '0');
  return `${prefix}${seqStr}`;
};
