import { Field, InputType } from "@nestjs/graphql";
import { IsAlpha, IsISO4217CurrencyCode, IsNumber, IsString, Length, Min } from "class-validator"

@InputType()
export class FundsInput {
  @Field(() => String)
  @IsString()
  name: string;

  @Field(() => Number)
  @IsNumber()
  @Min(0.01)
  amount: number;

  @Field(() => String)
  @IsString()
  @IsAlpha()
  @IsISO4217CurrencyCode()
  @Length(3)
  currency: string;
}