import { Field, ObjectType } from "@nestjs/graphql";
import { Transaction } from "./transaction.entity.js";

@ObjectType()
export class Account {
  @Field(() => String)
  currency: string;

  @Field(() => Number)
  balance: number;

  @Field(() => Boolean)
  available: boolean;

  @Field(() => [Transaction])
  transactions: Transaction[];
}