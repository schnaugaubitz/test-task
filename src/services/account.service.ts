import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { Account } from "../entities/account.entity.js";
import { Prisma } from "../generated/prisma/client.js";
import { Transaction } from "../entities/transaction.entity.js";

@Injectable()
export class AccountService {
  constructor(private readonly prisma: PrismaService) {}

  async findByUserId(userId: number, withTransactions: boolean = false): Promise<Account[]> {
    const accounts: Account[] = [];
    const accountsInfo = await this.prisma.$queryRaw<Array<{
      id: number;
      currency: string;
      balance: number | null;
      available: number | null;
    }>>(Prisma.sql`
      SELECT a.id as id, a.currency as currency,
        SUM(CASE WHEN t.account_from = a.id THEN -t.amount ELSE t.amount END)
          FILTER (WHERE t.status = 'COMPLETED') as balance,
        SUM(CASE WHEN t.account_from = a.id THEN -t.amount ELSE t.amount END)
          FILTER (WHERE t.status = 'COMPLETED' OR t.account_from = a.id) as available
      FROM accounts a LEFT JOIN transactions t ON a.id = t.account_from OR a.id = t.account_to
      WHERE a.user_id = ${userId} AND t.status <> 'FAILED' GROUP BY a.id
    `);
    if (accountsInfo.length > 0) {
      const accountsIds: number[] = [];
      const transactionsByAccounts: { [accountId: number]: Transaction[] } = {};
      for (let i = 0; i < accountsInfo.length; i++) {
        accountsIds.push(accountsInfo[i].id);
        transactionsByAccounts[accountsInfo[i].id] = [];
      }

      if (withTransactions) {
        const transactionsInfo = await this.prisma.transaction.findMany({
          where: {
            OR: [
              { accountFromId: { in: accountsIds } },
              { accountToId: { in: accountsIds } },
            ],
            status: 'COMPLETED'
          },
          orderBy: { createdAt: 'asc' }
        });
        for (let i = 0; i < transactionsInfo.length; i++) {
          const transactionInfo = transactionsInfo[i];
          if (transactionInfo.accountFromId !== null && transactionInfo.accountFromId in transactionsByAccounts) {
            transactionsByAccounts[transactionInfo.accountFromId].push({
              amount: -transactionInfo.amount,
              createdAt: transactionInfo.createdAt,
            });
          }
          if (transactionInfo.accountToId !== null && transactionInfo.accountToId in transactionsByAccounts) {
            transactionsByAccounts[transactionInfo.accountToId!].push({
              amount: transactionInfo.amount,
              createdAt: transactionInfo.createdAt,
            });
          }
        }
      }

      for (let i = 0; i < accountsInfo.length; i++) {
        accounts.push({
          currency: accountsInfo[i].currency,
          balance: accountsInfo[i].balance ?? 0,
          available: accountsInfo[i].available ?? 0,
          transactions: transactionsByAccounts[accountsInfo[i].id],
        });
      }
    }
    return accounts;
  }

  async deposit(userId: number, amount: number, currency: string): Promise<void> {
    const account = await this.prisma.account.findFirst({ where: { userId, currency: currency } });
    if (!account) {
      throw `No ${currency} account found`;
    }
    await this.prisma.$queryRaw(Prisma.sql`
      INSERT INTO transactions ("account_to", "amount", "status", "created_at")
      VALUES (${account.id}, ${amount}, 'COMPLETED', NOW())
    `);
  }

  withdraw(userId: number, amount: number, currency: string): Promise<void> {
    return this.transferOrWithdraw(userId, null, amount, currency);
  }

  transfer(fromUserId: number, toUserId: number, amount: number, currency: string): Promise<void> {
    return this.transferOrWithdraw(fromUserId, toUserId, amount, currency);
  }

  private async transferOrWithdraw(
    fromUserId: number,
    toUserId: number | null,
    amount: number,
    currency: string,
  ): Promise<void> {
    let accountToId: number | null = null;
    if (toUserId) {
      const toAccount = await this.prisma.account.findFirst({
        where: {
          userId: toUserId,
          currency,
        }
      });
      if (!toAccount) {
        throw `No ${currency} account found`;
      }
      accountToId = toAccount.id;
    }
    const fromAccounts = await this.prisma.$queryRaw<Array<{
      id: number;
      available: number | null;
    }>>(Prisma.sql`
      SELECT a.id as id,
        (SUM(CASE WHEN t.account_from = a.id THEN -t.amount ELSE t.amount END)
          FILTER (WHERE t.status = 'COMPLETED' OR t.account_from = a.id))::double precision as available
      FROM accounts a LEFT JOIN transactions t ON a.id = t.account_from OR a.id = t.account_to
      WHERE a.user_id = ${fromUserId} AND a.currency = ${currency} AND t.status <> 'FAILED' GROUP BY a.id
    `);
    if (fromAccounts.length < 1) {
      throw `No ${currency} account found`;
    }
    let totalFunds = 0;
    for (let i = 0; i < fromAccounts.length; i++) {
      totalFunds += fromAccounts[i].available ?? 0;
    }
    if (totalFunds < amount) {
      throw `Insufficient funds`;
    }
    let remainingAmount = amount;
    const now = new Date();
    const transactionsIds: number[] = [];
    for (let i = 0; i < fromAccounts.length && remainingAmount > 0; i++) {
      const account = fromAccounts[i];
      if (!account.available || account.available < 0) {
        continue;
      }
      const amountToWithdraw = remainingAmount > account.available ? account.available : remainingAmount;
      const transaction = await this.prisma.transaction.create({ data: {
        accountFromId: account.id,
        accountToId,
        amount: amountToWithdraw,
        createdAt: now,
        status: 'HELD',
      } });
      transactionsIds.push(transaction.id);
      remainingAmount -= amountToWithdraw;
    }
    const errorAccounts = await this.prisma.$queryRaw<Array<{ id: number }>>(Prisma.sql`
      SELECT a.id as id FROM accounts a LEFT JOIN transactions t ON a.id = t.account_from OR a.id = t.account_to
      WHERE a.user_id = ${fromUserId} AND a.currency = ${currency} AND t.status <> 'FAILED' GROUP BY a.id
      HAVING SUM(CASE WHEN t.account_from = a.id THEN -t.amount ELSE t.amount END)
        FILTER (WHERE t.status = 'COMPLETED' OR t.account_from = a.id) < 0
    `);
    if (errorAccounts.length > 0) {
      await this.prisma.transaction.updateMany({
        where: { id: { in: transactionsIds }},
        data: { status: 'FAILED' },
      });
      throw `Transaction failed`;
    }
    await this.prisma.transaction.updateMany({
      where: { id: { in: transactionsIds }},
      data: { status: 'COMPLETED' },
    });
  }
}