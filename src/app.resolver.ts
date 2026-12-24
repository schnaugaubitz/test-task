import { Args, Info, Query, Resolver } from '@nestjs/graphql';
import { User } from './entities/user.entity.js';
import { UserService } from './services/user.service.js';
import { AccountService } from './services/account.service.js';
import { MonthlyStatService } from './services/monthly-stat.service.js';
import { type GraphQLResolveInfo } from 'graphql';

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
    const userId = await this.userService.getIdByName(name);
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
