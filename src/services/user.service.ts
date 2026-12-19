import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { User } from "../entities/user.entity.js";
import { Account } from "../entities/account.entity.js";
import { MonthlyStat } from "../entities/monthly-stat.entity.js";
import { Prisma } from "../generated/prisma/client.js";

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async findOneByName(name: string): Promise<User> {
    const userInfo = await this.prisma.user.findFirstOrThrow({ where: { name } });
    const accountsInfo = await this.prisma.$queryRaw<Array<{
      id: number;
      currency: string;
      balance: number | null;
      available: number | null;
    }>>(
      Prisma.sql`
        SELECT a.id as id, a.currency as currency,
          ROUND(SUM(CASE WHEN t.account_from = a.id THEN -t.amount::numeric ELSE t.amount::numeric END) FILTER (WHERE t.status = 'COMPLETED'), 2) as balance,
          ROUND(SUM(CASE WHEN t.account_from = a.id THEN -t.amount::numeric ELSE t.amount::numeric END) FILTER (WHERE t.status = 'COMPLETED' OR (t.status = 'HELD' AND t.account_from = a.id)), 2) as available
        FROM accounts a LEFT JOIN transactions t ON a.id = t.account_from OR a.id = t.account_to WHERE a.user_id = ${1} GROUP BY a.id
      `, [userInfo.id]
    );
    const accounts: Account[] = [];
    for (let i = 0; i < accountsInfo.length; i++) {
      accounts.push({
        currency: accountsInfo[i].currency,
        balance: accountsInfo[i].balance ?? 0,
        available: accountsInfo[i].available ?? 0,
        transactions: [],
      });
    }
    const monthlyStats: MonthlyStat[] = [];
    return {
      name: userInfo.name,
      accounts,
      monthlyStats,
    };
  }
}