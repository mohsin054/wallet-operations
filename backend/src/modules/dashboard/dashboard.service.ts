import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Wallet } from '../wallets/entities/wallet.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { DashboardSummaryResponseDto } from './dto/dashboard-summary-response.dto';
import { ApiResponse } from '../../common/interfaces/api-response.interface';
import { Messages } from '../../common/constants/messages';
import { TransactionType } from '../../common/enums/transaction-type.enum';
import { fromCents, toCents } from '../../common/utils/money.util';

@Injectable()
export class DashboardService {
    constructor(
        @InjectRepository(Wallet)
        private readonly walletRepository: Repository<Wallet>,
        @InjectRepository(Transaction)
        private readonly transactionRepository: Repository<Transaction>,
    ) { }

    async getSummary(): Promise<ApiResponse<DashboardSummaryResponseDto>> {
        const totalWallets = await this.walletRepository.count();

        const balanceResult = await this.walletRepository
            .createQueryBuilder('wallet')
            .select('COALESCE(SUM(wallet.balance), 0)', 'total')
            .getRawOne<{ total: string }>();

        const aggregates = await this.transactionRepository
            .createQueryBuilder('transaction')
            .select('transaction.type', 'type')
            .addSelect('COALESCE(SUM(transaction.amount), 0)', 'total')
            .addSelect('COUNT(transaction.id)', 'count')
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

        return {
            success: true,
            message: Messages.DASHBOARD_SUMMARY_RETRIEVED,
            data: {
                totalWallets,
                totalBalance: fromCents(toCents(balanceResult?.total ?? 0)),
                totalCredits,
                totalDebits,
                transactionCount,
            },
        };
    }
}
