import {
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Wallet } from './entities/wallet.entity';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { ApiResponse } from '../../common/interfaces/api-response.interface';
import { Messages } from '../../common/constants/messages';
import { UsersService } from '../users/users.service';

@Injectable()
export class WalletsService {
    constructor(
        @InjectRepository(Wallet)
        private readonly walletRepository: Repository<Wallet>,
        private readonly usersService: UsersService,
    ) { }

    async findOne(id: number): Promise<ApiResponse<Wallet>> {
        const wallet = await this.walletRepository.findOne({ where: { id } });

        if (!wallet) {
            throw new NotFoundException(Messages.WALLET_NOT_FOUND);
        }

        return {
            success: true,
            message: Messages.WALLET_RETRIEVED,
            data: wallet,
        };
    }

    async create(createWalletDto: CreateWalletDto): Promise<ApiResponse<Wallet>> {
        await this.usersService.findOne(createWalletDto.userId);

        const existingWallet = await this.walletRepository.findOne({
            where: { userId: createWalletDto.userId },
        });

        if (existingWallet) {
            throw new ConflictException(Messages.WALLET_ALREADY_EXISTS);
        }

        const wallet = this.walletRepository.create({
            userId: createWalletDto.userId,
            currency: createWalletDto.currency,
            status: createWalletDto.status,
            balance: '0.00',
        });
        const savedWallet = await this.walletRepository.save(wallet);

        return {
            success: true,
            message: Messages.WALLET_CREATED,
            data: savedWallet,
        };
    }
}
