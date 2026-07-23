import { ApiProperty } from '@nestjs/swagger';

export class DailySummaryResponseDto {
  @ApiProperty({
    example: '2026-07-23',
  })
  date!: string;

  @ApiProperty({
    example: '1500.00',
  })
  totalCredits!: string;

  @ApiProperty({
    example: '500.00',
  })
  totalDebits!: string;

  @ApiProperty({
    example: 12,
  })
  transactionCount!: number;

  @ApiProperty({
    example: 8,
  })
  activeWallets!: number;

  @ApiProperty({
    example: 2,
  })
  inactiveWallets!: number;
}
