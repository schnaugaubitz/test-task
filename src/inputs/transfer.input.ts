import { Field, InputType } from "@nestjs/graphql";
import { IsAlpha, IsISO4217CurrencyCode, IsNumber, IsString, Length, Min } from "class-validator"

@InputType()
export class TransferInput {
  @Field(() => String)
  @IsString()
  nameFrom: string;

  @Field(() => String)
  @IsString()
  nameTo: string;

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