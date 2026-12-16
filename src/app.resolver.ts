import { Args, Query, Resolver } from '@nestjs/graphql';
import { User } from './entities/user.entity.js';
import { UserService } from './services/user.service.js';

@Resolver()
export class AppResolver {
  constructor(private readonly userService: UserService) {}

  @Query(() => String)
  ping(): string {
    return 'pong';
  }

  @Query(() => User)
  user(@Args('name') name: string): Promise<User> {
    return this.userService.findOneByName(name);
  }
}
