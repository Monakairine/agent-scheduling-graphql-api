import { Field, ID, ObjectType } from 'type-graphql';
import { AccountModel } from '../../../domain/model/account.model';

@ObjectType()
export class AccountType implements AccountModel {
  @Field(() => ID, { description: 'User id' })
  id!: number;

  @Field({ description: 'User name' })
  name!: string;
}
