import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { TransactionType } from '../../../common/enums/transaction-type.enum';
import { Wallet } from '../../wallets/entities/wallet.entity';

@Entity('transactions')
@Index('IDX_transactions_wallet_created', ['walletId', 'createdAt'])
@Index('IDX_transactions_created_at', ['createdAt'])
export class Transaction extends BaseEntity {
  @Column({
    name: 'wallet_id',
  })
  walletId!: number;

  @ManyToOne(() => Wallet, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'wallet_id' })
  wallet!: Wallet;

  @Column({
    type: 'enum',
    enum: TransactionType,
  })
  type!: TransactionType;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
  })
  amount!: string;

  @Column({
    name: 'balance_before',
    type: 'numeric',
    precision: 18,
    scale: 2,
  })
  balanceBefore!: string;

  @Column({
    name: 'balance_after',
    type: 'numeric',
    precision: 18,
    scale: 2,
  })
  balanceAfter!: string;

  @Column({
    name: 'reference_id',
    length: 100,
    unique: true,
  })
  referenceId!: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  description!: string | null;
}
