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
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { WalletsService } from './wallets.service';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { Wallet } from './entities/wallet.entity';

@ApiTags('Wallets')
@Controller('wallets')
export class WalletsController {
    constructor(private readonly walletsService: WalletsService) { }

    // Get a wallet by id
    @Get(':id')
    @ApiOperation({
        summary: 'Get a wallet by id',
    })
    @ApiResponse({
        status: 200,
        description: 'Wallet retrieved successfully',
        type: Wallet,
    })
    @ApiResponse({
        status: 404,
        description: 'Wallet not found',
    })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.walletsService.findOne(id);
    }

    // Create a new wallet
    @Post()
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({
        summary: 'Create a new wallet',
    })
    @ApiResponse({
        status: 201,
        description: 'Wallet created successfully',
        type: Wallet,
    })
    @ApiResponse({
        status: 404,
        description: 'User not found',
    })
    @ApiResponse({
        status: 409,
        description: 'Wallet already exists for this user',
    })
    create(@Body() createWalletDto: CreateWalletDto) {
        return this.walletsService.create(createWalletDto);
    }
}
