import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { MonthlyStat } from "../entities/monthly-stat.entity.js";
import { Prisma } from "../generated/prisma/client.js";

@Injectable()
export class MonthlyStatService {
  constructor(private readonly prisma: PrismaService) {}

  async findByUserId(userId: number): Promise<MonthlyStat[]> {
    const timezone = process.env.TIMEZONE ?? 'UTC';
    
    return this.prisma.$queryRaw<Array<MonthlyStat>>(Prisma.sql`
      SELECT to_char(t.created_at AT TIME ZONE '${Prisma.raw(timezone)}', 'YYYY-MM') as month,
        TRUNC(SUM(
          CASE WHEN a_to.user_id = ${userId}
            THEN CASE WHEN r.currency IS NULL THEN t.amount ELSE t.amount * r.rate END
            ELSE 0
          END
        ), 2) as income,
        TRUNC(SUM(
          CASE WHEN a_from.user_id = ${userId}
            THEN CASE WHEN r.currency IS NULL THEN t.amount ELSE t.amount * r.rate END
            ELSE 0
          END
        ), 2) as expense,
        CAST(COUNT(t.id) AS integer) as count
      FROM transactions t
      LEFT JOIN accounts a_from ON (t.account_from = a_from.id)
      LEFT JOIN accounts a_to ON (t.account_to = a_to.id)
      LEFT JOIN rates r ON ((a_from.id IS NOT NULL AND a_from.currency = r.currency) OR (a_from.id IS NULL AND a_to.currency = r.currency))
      WHERE t.status = 'COMPLETED' AND (a_from.user_id = ${userId} OR a_to.user_id = ${userId}) AND a_from.user_id <> a_to.user_id
      GROUP BY to_char(t.created_at AT TIME ZONE '${Prisma.raw(timezone)}', 'YYYY-MM')
    `);
  }
}