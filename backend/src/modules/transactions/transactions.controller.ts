import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseIntPipe,
    Post,
} from '@nestjs/common';
import {
    ApiBody,
    ApiOperation,
    ApiParam,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { TransactionsService } from './transactions.service';
import { WalletTransactionDto } from './dto/wallet-transaction.dto';
import { Transaction } from './entities/transaction.entity';

@ApiTags('Transactions')
@Controller('wallets')
export class TransactionsController {
    constructor(private readonly transactionsService: TransactionsService) { }

    @Get(':id/transactions')
    @ApiOperation({
        summary: 'Get transactions for a wallet',
    })
    @ApiParam({ name: 'id', type: Number, description: 'Wallet id' })
    @ApiResponse({
        status: 200,
        description: 'Transactions retrieved successfully. Wrapped as { success, message, data }.',
        type: Transaction,
        isArray: true,
    })
    @ApiResponse({
        status: 404,
        description: 'Wallet not found',
    })
    findByWalletId(@Param('id', ParseIntPipe) id: number) {
        return this.transactionsService.findByWalletId(id);
    }

    @Post(':id/credit')
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({
        summary: 'Credit a wallet',
        description:
            'Idempotent by referenceId when walletId, type, amount, and description match.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'Wallet id' })
    @ApiBody({ type: WalletTransactionDto })
    @ApiResponse({
        status: 201,
        description: 'Wallet credited successfully. Wrapped as { success, message, data }.',
        type: Transaction,
    })
    @ApiResponse({
        status: 400,
        description: 'Validation failed, wallet not active, or user inactive',
    })
    @ApiResponse({
        status: 404,
        description: 'Wallet not found',
    })
    @ApiResponse({
        status: 409,
        description: 'referenceId already used with different details',
    })
    credit(
        @Param('id', ParseIntPipe) id: number,
        @Body() walletTransactionDto: WalletTransactionDto,
    ) {
        return this.transactionsService.credit(id, walletTransactionDto);
    }

    @Post(':id/debit')
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({
        summary: 'Debit a wallet',
        description:
            'Idempotent by referenceId when walletId, type, amount, and description match.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'Wallet id' })
    @ApiBody({ type: WalletTransactionDto })
    @ApiResponse({
        status: 201,
        description: 'Wallet debited successfully. Wrapped as { success, message, data }.',
        type: Transaction,
    })
    @ApiResponse({
        status: 400,
        description: 'Validation failed, wallet not active, or user inactive',
    })
    @ApiResponse({
        status: 404,
        description: 'Wallet not found',
    })
    @ApiResponse({
        status: 409,
        description: 'referenceId already used with different details',
    })
    @ApiResponse({
        status: 422,
        description: 'Insufficient balance',
    })
    debit(
        @Param('id', ParseIntPipe) id: number,
        @Body() walletTransactionDto: WalletTransactionDto,
    ) {
        return this.transactionsService.debit(id, walletTransactionDto);
    }
}
