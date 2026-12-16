import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { User } from "../entities/user.entity.js";

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async findOneByName(name: string): Promise<User> {
    return this.prisma.user.findFirstOrThrow({ where: { name } });
  }
}