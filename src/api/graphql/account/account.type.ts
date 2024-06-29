import { Field, ID, ObjectType } from 'type-graphql';
import { AccountModel } from '../../../domain/model/account.model';

@ObjectType()
export class AccountType implements AccountModel {
  @Field({ description: 'Account id' })
  id!: number;

  @Field({ description: 'Account name' })
  name!: string;
}
