import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { User } from "../entities/user.entity.js";
import { Account } from "../entities/account.entity.js";
import { MonthlyStat } from "../entities/monthly-stat.entity.js";
import { Prisma } from "../generated/prisma/client.js";
import { Transaction } from "../entities/transaction.entity.js";

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async findOneByName(name: string): Promise<User> {
    const userInfo = await this.prisma.user.findFirstOrThrow({ where: { name } });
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
          FILTER (WHERE t.status = 'COMPLETED' OR (t.status = 'HELD' AND t.account_from = a.id)) as available
      FROM accounts a LEFT JOIN transactions t ON a.id = t.account_from OR a.id = t.account_to
      WHERE a.user_id = ${userInfo.id} GROUP BY a.id
    `);
    let monthlyStats: MonthlyStat[] = [];
    if (accountsInfo.length > 0) {
      const accountsIds: number[] = [];
      const transactionsByAccounts: { [accountId: number]: Transaction[] } = {};
      for (let i = 0; i < accountsInfo.length; i++) {
        accountsIds.push(accountsInfo[i].id);
        transactionsByAccounts[accountsInfo[i].id] = [];
      }
      const transactionsInfo = await this.prisma.transaction.findMany({
        where: {
          OR: [
            { accountFromId: { in: accountsIds } },
            { accountToId: { in: accountsIds } },
          ],
          NOT: { status: 'FAILED' }
        },
        orderBy: { createdAt: 'asc' }
      });
      for (let i = 0; i < transactionsInfo.length; i++) {
        if (transactionsInfo[i].accountFromId !== null && transactionsInfo[i].accountFromId! in transactionsByAccounts) {
          transactionsByAccounts[transactionsInfo[i].accountFromId!].push({
            amount: -transactionsInfo[i].amount,
            createdAt: transactionsInfo[i].createdAt,
          });
        }
        if (transactionsInfo[i].accountToId !== null && transactionsInfo[i].accountToId! in transactionsByAccounts && transactionsInfo[i].status === 'COMPLETED') {
          transactionsByAccounts[transactionsInfo[i].accountToId!].push({
            amount: transactionsInfo[i].amount,
            createdAt: transactionsInfo[i].createdAt,
          });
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
      monthlyStats = await this.prisma.$queryRaw<Array<MonthlyStat>>(Prisma.sql`
        SELECT to_char(t.created_at, 'YYYY-MM') as month,
          TRUNC(SUM(
            CASE WHEN a_to.user_id = ${userInfo.id} AND t.status = 'COMPLETED'
              THEN CASE WHEN r.currency IS NULL THEN t.amount ELSE t.amount * r.rate END
              ELSE 0
            END
          ), 2) as income,
          TRUNC(SUM(
            CASE WHEN a_from.user_id = ${userInfo.id} AND t.status <> 'FAILED'
              THEN CASE WHEN r.currency IS NULL THEN t.amount ELSE t.amount * r.rate END
              ELSE 0
            END
          ), 2) as expense,
          CAST(COUNT(t.id) FILTER (WHERE t.status <> 'FAILED') AS integer) as count
        FROM transactions t
        LEFT JOIN accounts a_from ON (t.account_from = a_from.id)
        LEFT JOIN accounts a_to ON (t.account_to = a_to.id)
        LEFT JOIN rates r ON ((a_from.id IS NOT NULL AND a_from.currency = r.currency) OR (a_from.id IS NULL AND a_to.currency = r.currency))
        WHERE a_from.user_id = ${userInfo.id} OR a_to.user_id = ${userInfo.id}
        GROUP BY to_char(t.created_at, 'YYYY-MM')
      `);
    }
    return {
      name: userInfo.name,
      accounts,
      monthlyStats,
    };
  }
}