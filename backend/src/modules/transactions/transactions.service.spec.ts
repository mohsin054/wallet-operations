import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UnprocessableEntityException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { TransactionsService } from './transactions.service';
import { Transaction } from './entities/transaction.entity';
import { Wallet } from '../wallets/entities/wallet.entity';
import { WalletStatus } from '../../common/enums/wallet-status.enum';
import { Status } from '../../common/enums/status.enum';
import { TransactionType } from '../../common/enums/transaction-type.enum';
import { Messages } from '../../common/constants/messages';

describe('TransactionsService', () => {
  let service: TransactionsService;
  let transactionRepository: jest.Mocked<Pick<Repository<Transaction>, 'findOne'>>;
  let manager: {
    findOne: jest.Mock;
    save: jest.Mock;
    create: jest.Mock;
  };

  const activeUser = {
    id: 1,
    status: Status.ACTIVE,
  };

  const baseWallet = {
    id: 10,
    userId: 1,
    balance: '100.00',
    status: WalletStatus.ACTIVE,
  };

  beforeEach(async () => {
    transactionRepository = {
      findOne: jest.fn(),
    };

    manager = {
      findOne: jest.fn(),
      save: jest.fn(),
      create: jest.fn(),
    };

    const dataSource = {
      transaction: jest.fn(async (callback: (mgr: typeof manager) => Promise<unknown>) =>
        callback(manager),
      ),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        {
          provide: getRepositoryToken(Transaction),
          useValue: transactionRepository,
        },
        {
          provide: getRepositoryToken(Wallet),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: DataSource,
          useValue: dataSource,
        },
      ],
    }).compile();

    service = module.get(TransactionsService);
  });

  it('credits a wallet and stores balance before/after', async () => {
    const wallet = { ...baseWallet, balance: '100.00' };
    const savedTxn = {
      id: 1,
      walletId: 10,
      type: TransactionType.CREDIT,
      amount: '50.00',
      balanceBefore: '100.00',
      balanceAfter: '150.00',
      referenceId: 'ref-credit-1',
      description: 'Top up',
    };

    transactionRepository.findOne.mockResolvedValue(null);
    manager.findOne
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(wallet)
      .mockResolvedValueOnce(activeUser);
    manager.create.mockReturnValue(savedTxn);
    manager.save
      .mockResolvedValueOnce(wallet)
      .mockResolvedValueOnce(savedTxn);

    const result = await service.credit(10, {
      amount: 50,
      referenceId: 'ref-credit-1',
      description: 'Top up',
    });

    expect(result.success).toBe(true);
    expect(result.message).toBe(Messages.CREDIT_SUCCESS);
    expect(result.data.balanceBefore).toBe('100.00');
    expect(result.data.balanceAfter).toBe('150.00');
    expect(wallet.balance).toBe('150.00');
  });

  it('debits a wallet when balance is sufficient', async () => {
    const wallet = { ...baseWallet, balance: '100.00' };
    const savedTxn = {
      id: 2,
      walletId: 10,
      type: TransactionType.DEBIT,
      amount: '40.00',
      balanceBefore: '100.00',
      balanceAfter: '60.00',
      referenceId: 'ref-debit-1',
      description: null,
    };

    transactionRepository.findOne.mockResolvedValue(null);
    manager.findOne
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(wallet)
      .mockResolvedValueOnce(activeUser);
    manager.create.mockReturnValue(savedTxn);
    manager.save
      .mockResolvedValueOnce(wallet)
      .mockResolvedValueOnce(savedTxn);

    const result = await service.debit(10, {
      amount: 40,
      referenceId: 'ref-debit-1',
    });

    expect(result.success).toBe(true);
    expect(result.message).toBe(Messages.DEBIT_SUCCESS);
    expect(result.data.balanceAfter).toBe('60.00');
    expect(wallet.balance).toBe('60.00');
  });

  it('returns the existing transaction for a duplicate referenceId', async () => {
    const existing = {
      id: 3,
      walletId: 10,
      type: TransactionType.CREDIT,
      amount: '25.00',
      balanceBefore: '0.00',
      balanceAfter: '25.00',
      referenceId: 'ref-dup-1',
      description: null,
    };

    transactionRepository.findOne.mockResolvedValue(existing as Transaction);

    const result = await service.credit(10, {
      amount: 25,
      referenceId: 'ref-dup-1',
    });

    expect(result.data).toEqual(existing);
    expect(manager.findOne).not.toHaveBeenCalled();
  });

  it('rejects debit when balance would go negative', async () => {
    const wallet = { ...baseWallet, balance: '30.00' };

    transactionRepository.findOne.mockResolvedValue(null);
    manager.findOne
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(wallet)
      .mockResolvedValueOnce(activeUser);

    await expect(
      service.debit(10, {
        amount: 50,
        referenceId: 'ref-overdraw-1',
      }),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);

    expect(manager.save).not.toHaveBeenCalled();
  });
});
