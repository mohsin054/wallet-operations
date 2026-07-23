import { ApiProperty } from '@nestjs/swagger';

export class DashboardSummaryResponseDto {
  @ApiProperty({ example: 10 })
  totalWallets!: number;

  @ApiProperty({ example: '25000.00' })
  totalBalance!: string;

  @ApiProperty({ example: '40000.00' })
  totalCredits!: string;

  @ApiProperty({ example: '15000.00' })
  totalDebits!: string;

  @ApiProperty({ example: 48 })
  transactionCount!: number;
}
