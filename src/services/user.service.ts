import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async getIdByName(name: string): Promise<number> {
    try {
      return (await this.prisma.user.findFirstOrThrow({ where: { name } })).id;
    } catch (e) {
      throw `No user with name ${name} found`;
    }
  }
}