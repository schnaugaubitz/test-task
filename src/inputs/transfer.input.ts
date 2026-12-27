import { Field, InputType } from "@nestjs/graphql";

@InputType()
export class TransferInput {
  @Field(() => String)
  nameFrom: string;

  @Field(() => String)
  nameTo: string;

  @Field(() => Number)
  amount: number;

  @Field(() => String)
  currency: string;
}