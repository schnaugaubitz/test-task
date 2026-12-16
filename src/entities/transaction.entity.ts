import { Field, ObjectType } from "@nestjs/graphql";

@ObjectType()
export class Transaction {
  @Field(() => Number)
  amount: number;

  @Field(() => Date)
  createdAt: Date;
}