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

  async getIdByName(name: string): Promise<number> {
    return (await this.prisma.user.findFirstOrThrow({ where: { name } })).id;
  }
}