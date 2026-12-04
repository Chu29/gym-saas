import { IsMongoId } from 'class-validator';

export class PurchaseMembershipPlanDto {
  @IsMongoId()
  planId!: string;
}
