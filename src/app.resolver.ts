import { Args, Info, Mutation, Query, Resolver } from '@nestjs/graphql';
import { User } from './entities/user.entity.js';
import { UserService } from './services/user.service.js';
import { AccountService } from './services/account.service.js';
import { MonthlyStatService } from './services/monthly-stat.service.js';
import { GraphQLError, type GraphQLResolveInfo } from 'graphql';
import { FundsInput } from './inputs/funds.input.js';
import { TransferInput } from './inputs/transfer.input.js';

@Resolver()
export class AppResolver {
  constructor(
    private readonly userService: UserService,
    private readonly accountService: AccountService,
    private readonly monthlyStatService: MonthlyStatService,
  ) {}

  @Query(() => String)
  ping(): string {
    return 'pong';
  }

  @Query(() => User)
  async user(
    @Args('name') name: string,
    @Info() info: GraphQLResolveInfo,
  ): Promise<User> {
    try {
      const userId = await this.userService.getIdByName(name);
      return this.getUser(name, userId, info);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : (typeof e === 'string' ? e : "Unknown error");
      throw new GraphQLError(message);
    }
  }

  @Mutation(() => User)
  async deposit(
    @Args('fundsInput') fundsInput: FundsInput,
    @Info() info: GraphQLResolveInfo,
  ): Promise<User> {
    try {
      if (fundsInput.amount <= 0.01) {
        throw 'Incorrect amount';
      }
      const userId = await this.userService.getIdByName(fundsInput.name);
      await this.accountService.deposit(userId, fundsInput.amount, fundsInput.currency);
      return this.getUser(fundsInput.name, userId, info);
    } catch (e: unknown) {
      console.log(e);
      const message = e instanceof Error ? e.message : (typeof e === 'string' ? e : "Unknown error");
      throw new GraphQLError(message);
    }
  }

  @Mutation(() => User)
  async withdraw(
    @Args('fundsInput') fundsInput: FundsInput,
    @Info() info: GraphQLResolveInfo,
  ) {
    try {
      if (fundsInput.amount <= 0.01) {
        throw 'Incorrect amount';
      }
      const userId = await this.userService.getIdByName(fundsInput.name);
      await this.accountService.withdraw(userId, fundsInput.amount, fundsInput.currency);
      return this.getUser(fundsInput.name, userId, info);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : (typeof e === 'string' ? e : "Unknown error");
      throw new GraphQLError(message);
    }
  }

  @Mutation(() => User)
  async transfer(
    @Args('transferInput') transferInput: TransferInput,
    @Info() info: GraphQLResolveInfo,
  ) {
    try {
      if (transferInput.amount <= 0.01) {
        throw 'Incorrect amount';
      }
      const fromUserId = await this.userService.getIdByName(transferInput.nameFrom);
      const toUserId = await this.userService.getIdByName(transferInput.nameTo);
      await this.accountService.transfer(fromUserId, toUserId, transferInput.amount, transferInput.currency);
      return this.getUser(transferInput.nameFrom, fromUserId, info);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : (typeof e === 'string' ? e : "Unknown error");
      throw new GraphQLError(message);
    }
  }

  private async getUser(name: string, userId: number, info: GraphQLResolveInfo): Promise<User> {
    const user: User = {
      name,
      accounts: [],
      monthlyStats: [],
    };
    const selections = info.fieldNodes[0]?.selectionSet?.selections;
    if (selections) {
      for (let i = 0; i < selections.length; i++) {
        const selection = selections[i];
        if (selection.kind !== 'Field') {
          continue;
        }
        if (selection.name.value === 'accounts') {
          const accountsSelections = selection.selectionSet?.selections;
          let withTransactions = false;
          if (accountsSelections) {
            for (let j = 0; j < accountsSelections?.length; j++) {
              const accountsSelection = accountsSelections[j];
              if (accountsSelection.kind === 'Field' && accountsSelection.name.value === 'transactions') {
                withTransactions = true;
                break;
              }
            }
          }
          user.accounts = await this.accountService.findByUserId(userId, withTransactions);
        } else if (selection.name.value === 'monthlyStats') {
          user.monthlyStats = await this.monthlyStatService.findByUserId(userId);
        }
      }
    }
    return user;
  }
}
