import { Field, ObjectType } from "@nestjs/graphql";
import { Account } from "./account.entity.js";
import { MonthlyStat } from "./monthly-stat.entity.js";

@ObjectType()
export class User {
  @Field(() => String)
  name: string;

  @Field(() => [Account])
  accounts: Account[];

  @Field(() => [MonthlyStat])
  monthlyStats: MonthlyStat[];
}