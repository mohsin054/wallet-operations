import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from '../transactions/entities/transaction.entity';
import { Wallet } from '../wallets/entities/wallet.entity';
import { DailySummaryQueryDto } from './dto/daily-summary-query.dto';
import { DailySummaryResponseDto } from './dto/daily-summary-response.dto';
import { ApiResponse } from '../../common/interfaces/api-response.interface';
import { Messages } from '../../common/constants/messages';
import { TransactionType } from '../../common/enums/transaction-type.enum';
import { WalletStatus } from '../../common/enums/wallet-status.enum';
import { fromCents, toCents } from '../../common/utils/money.util';

@Injectable()
export class ReportsService {
    constructor(
        @InjectRepository(Transaction)
        private readonly transactionRepository: Repository<Transaction>,
        @InjectRepository(Wallet)
        private readonly walletRepository: Repository<Wallet>,
    ) { }

    async getDailySummary(
        query: DailySummaryQueryDto,
    ): Promise<ApiResponse<DailySummaryResponseDto>> {
        const date = query.date ?? this.getTodayDate();

        const aggregates = await this.transactionRepository
            .createQueryBuilder('transaction')
            .select('transaction.type', 'type')
            .addSelect('COALESCE(SUM(transaction.amount), 0)', 'total')
            .addSelect('COUNT(transaction.id)', 'count')
            .where('DATE(transaction.created_at) = :date', { date })
            .groupBy('transaction.type')
            .getRawMany<{ type: TransactionType; total: string; count: string }>();

        let totalCredits = '0.00';
        let totalDebits = '0.00';
        let transactionCount = 0;

        for (const row of aggregates) {
            const total = fromCents(toCents(row.total));
            const count = Number(row.count);

            transactionCount += count;

            if (row.type === TransactionType.CREDIT) {
                totalCredits = total;
            }

            if (row.type === TransactionType.DEBIT) {
                totalDebits = total;
            }
        }

        const activeWallets = await this.walletRepository.count({
            where: { status: WalletStatus.ACTIVE },
        });

        const inactiveWallets = await this.walletRepository.count({
            where: { status: WalletStatus.BLOCKED },
        });

        return {
            success: true,
            message: Messages.DAILY_SUMMARY_RETRIEVED,
            data: {
                date,
                totalCredits,
                totalDebits,
                transactionCount,
                activeWallets,
                inactiveWallets,
            },
        };
    }

    private getTodayDate(): string {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
}
