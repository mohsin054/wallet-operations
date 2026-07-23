import { Check, Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Currency } from '../../../common/enums/currency.enum';
import { WalletStatus } from '../../../common/enums/wallet-status.enum';
import { User } from '../../users/entities/user.entity';

@Entity('wallets')
@Check(`"balance" >= 0`)
export class Wallet extends BaseEntity {
  @Column({
    name: 'user_id',
    unique: true,
  })
  userId!: number;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({
    type: 'enum',
    enum: Currency,
    default: Currency.PKR,
  })
  currency!: Currency;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  balance!: string;

  @Column({
    type: 'enum',
    enum: WalletStatus,
    default: WalletStatus.ACTIVE,
  })
  status!: WalletStatus;
}
