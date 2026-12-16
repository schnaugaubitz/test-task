import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { User } from "../entities/user.entity.js";
import { Account } from "../entities/account.entity.js";
import { MonthlyStat } from "../entities/monthly-stat.entity.js";

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async findOneByName(name: string): Promise<User> {
    const userInfo = await this.prisma.user.findFirstOrThrow({ where: { name } });
    const accountsInfo = await this.prisma.account.findMany({ where: { userId: userInfo.id } });
    const accounts: Account[] = [];
    const monthlyStats: MonthlyStat[] = [];
    return {
      name: userInfo.name,
      accounts,
      monthlyStats,
    };
  }
}