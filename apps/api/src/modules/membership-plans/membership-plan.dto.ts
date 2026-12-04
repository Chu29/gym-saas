import { BillingCycle, DurationUnit, MembershipTier } from '@repo/database';
import { IsArray, IsEnum, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateMembershipPlanDto {
  @IsString() @MinLength(2) name: string;
  @IsOptional() @IsString() description?: string;
  @IsEnum(MembershipTier) tier: MembershipTier;
  @IsInt() @Min(0) monthlyTokenAllowance: number;
  @IsInt() @Min(0) priceCents: number;
  @IsInt() @Min(1) durationValue: number;
  @IsEnum(DurationUnit) durationUnit: DurationUnit;
  @IsEnum(BillingCycle) billingCycle: BillingCycle;
  @IsOptional() @IsArray() @IsString({ each: true }) perks?: string[];
}

export class UpdateMembershipPlanDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(MembershipTier)
  tier?: MembershipTier;

  @IsOptional()
  @IsInt()
  @Min(0)
  monthlyTokenAllowance?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  durationValue?: number;

  @IsOptional()
  @IsEnum(DurationUnit)
  durationUnit?: DurationUnit;

  @IsOptional()
  @IsInt()
  @Min(0)
  priceCents?: number;

  @IsOptional()
  @IsEnum(BillingCycle)
  billingCycle?: BillingCycle;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  perks?: string[];
}
