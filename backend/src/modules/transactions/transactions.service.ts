import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
    UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Transaction } from './entities/transaction.entity';
import { Wallet } from '../wallets/entities/wallet.entity';
import { User } from '../users/entities/user.entity';
import { WalletTransactionDto } from './dto/wallet-transaction.dto';
import { ApiResponse } from '../../common/interfaces/api-response.interface';
import { Messages } from '../../common/constants/messages';
import { TransactionType } from '../../common/enums/transaction-type.enum';
import { WalletStatus } from '../../common/enums/wallet-status.enum';
import { Status } from '../../common/enums/status.enum';
import {
    addAmounts,
    fromCents,
    isGreaterThan,
    subtractAmounts,
    toCents,
} from '../../common/utils/money.util';
import { isUniqueViolation as isPostgresUniqueViolation } from '../../common/utils/db-error.util';

@Injectable()
export class TransactionsService {
    constructor(
        @InjectRepository(Transaction)
        private readonly transactionRepository: Repository<Transaction>,
        @InjectRepository(Wallet)
        private readonly walletRepository: Repository<Wallet>,
        private readonly dataSource: DataSource,
    ) { }

    async findByWalletId(
        walletId: number,
    ): Promise<ApiResponse<Transaction[]>> {
        const wallet = await this.walletRepository.findOne({
            where: { id: walletId },
        });

        if (!wallet) {
            throw new NotFoundException(Messages.WALLET_NOT_FOUND);
        }

        const transactions = await this.transactionRepository.find({
            where: { walletId },
            order: { createdAt: 'DESC' },
        });

        return {
            success: true,
            message: Messages.TRANSACTIONS_RETRIEVED,
            data: transactions,
        };
    }

    async credit(
        walletId: number,
        dto: WalletTransactionDto,
    ): Promise<ApiResponse<Transaction>> {
        const transaction = await this.processTransaction(
            walletId,
            dto,
            TransactionType.CREDIT,
        );

        return {
            success: true,
            message: Messages.CREDIT_SUCCESS,
            data: transaction,
        };
    }

    async debit(
        walletId: number,
        dto: WalletTransactionDto,
    ): Promise<ApiResponse<Transaction>> {
        const transaction = await this.processTransaction(
            walletId,
            dto,
            TransactionType.DEBIT,
        );

        return {
            success: true,
            message: Messages.DEBIT_SUCCESS,
            data: transaction,
        };
    }

    private async processTransaction(
        walletId: number,
        dto: WalletTransactionDto,
        type: TransactionType,
    ): Promise<Transaction> {
        const referenceId = dto.referenceId.trim();
        const amount = fromCents(toCents(dto.amount));
        const description = dto.description?.trim() || null;

        const existing = await this.transactionRepository.findOne({
            where: { referenceId },
        });

        if (existing) {
            return this.resolveIdempotentMatch(
                existing,
                walletId,
                type,
                amount,
                description,
            );
        }

        try {
            return await this.dataSource.transaction(async (manager) => {
                const duplicate = await manager.findOne(Transaction, {
                    where: { referenceId },
                });

                if (duplicate) {
                    return this.resolveIdempotentMatch(
                        duplicate,
                        walletId,
                        type,
                        amount,
                        description,
                    );
                }

                const wallet = await manager.findOne(Wallet, {
                    where: { id: walletId },
                    lock: { mode: 'pessimistic_write' },
                });

                if (!wallet) {
                    throw new NotFoundException(Messages.WALLET_NOT_FOUND);
                }

                if (wallet.status !== WalletStatus.ACTIVE) {
                    throw new BadRequestException(Messages.WALLET_NOT_ACTIVE);
                }

                const owner = await manager.findOne(User, {
                    where: { id: wallet.userId },
                });

                if (!owner || owner.status !== Status.ACTIVE) {
                    throw new BadRequestException(Messages.USER_INACTIVE);
                }

                const balanceBefore = fromCents(toCents(wallet.balance));
                let balanceAfter: string;

                if (type === TransactionType.CREDIT) {
                    balanceAfter = addAmounts(balanceBefore, amount);
                } else {
                    if (isGreaterThan(amount, balanceBefore)) {
                        throw new UnprocessableEntityException(
                            Messages.INSUFFICIENT_BALANCE,
                        );
                    }
                    balanceAfter = subtractAmounts(balanceBefore, amount);
                }

                wallet.balance = balanceAfter;
                await manager.save(Wallet, wallet);

                const transaction = manager.create(Transaction, {
                    walletId,
                    type,
                    amount,
                    balanceBefore,
                    balanceAfter,
                    referenceId,
                    description,
                });

                return await manager.save(Transaction, transaction);
            });
        } catch (error) {
            if (error instanceof ConflictException) {
                throw error;
            }

            if (this.isUniqueViolation(error)) {
                const existingTransaction =
                    await this.transactionRepository.findOne({
                        where: { referenceId },
                    });

                if (existingTransaction) {
                    return this.resolveIdempotentMatch(
                        existingTransaction,
                        walletId,
                        type,
                        amount,
                        description,
                    );
                }
            }

            throw error;
        }
    }

    // Same referenceId is safe only when the full money intent matches.
    private resolveIdempotentMatch(
        existing: Transaction,
        walletId: number,
        type: TransactionType,
        amount: string,
        description: string | null,
    ): Transaction {
        const sameIntent =
            existing.walletId === walletId &&
            existing.type === type &&
            fromCents(toCents(existing.amount)) === amount &&
            (existing.description ?? null) === description;

        if (!sameIntent) {
            throw new ConflictException(Messages.REFERENCE_ID_CONFLICT);
        }

        return existing;
    }

    private isUniqueViolation(error: unknown): boolean {
        return isPostgresUniqueViolation(error);
    }
}
