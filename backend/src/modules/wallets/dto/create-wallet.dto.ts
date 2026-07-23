import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsPositive } from 'class-validator';
import { Currency } from '../../../common/enums/currency.enum';
import { WalletStatus } from '../../../common/enums/wallet-status.enum';

export class CreateWalletDto {
  @ApiProperty({
    example: 1,
  })
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  userId!: number;

  @ApiProperty({
    enum: Currency,
    default: Currency.PKR,
    required: false,
  })
  @IsOptional()
  @IsEnum(Currency)
  currency?: Currency;

  @ApiProperty({
    enum: WalletStatus,
    default: WalletStatus.ACTIVE,
    required: false,
  })
  @IsOptional()
  @IsEnum(WalletStatus)
  status?: WalletStatus;
}
