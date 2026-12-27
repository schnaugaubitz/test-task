import { Field, InputType } from "@nestjs/graphql";

@InputType()
export class FundsInput {
  @Field(() => String)
  name: string;

  @Field(() => Number)
  amount: number;

  @Field(() => String)
  currency: string;
}