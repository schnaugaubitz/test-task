import { Field, ObjectType } from "@nestjs/graphql";

@ObjectType()
export class MonthlyStat {
  @Field(() => String)
  month: string;

  @Field(() => Number)
  income: number;

  @Field(() => Number)
  expense: number;

  @Field(() => Number)
  count: number;
}