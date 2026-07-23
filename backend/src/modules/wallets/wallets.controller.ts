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
import { WalletsService } from './wallets.service';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { Wallet } from './entities/wallet.entity';

@ApiTags('Wallets')
@Controller('wallets')
export class WalletsController {
    constructor(private readonly walletsService: WalletsService) { }

    @Get()
    @ApiOperation({
        summary: 'Get all wallets',
    })
    @ApiResponse({
        status: 200,
        description: 'Wallets retrieved successfully. Wrapped as { success, message, data }.',
        type: Wallet,
        isArray: true,
    })
    findAll() {
        return this.walletsService.findAll();
    }

    @Get(':id')
    @ApiOperation({
        summary: 'Get a wallet by id',
    })
    @ApiParam({ name: 'id', type: Number })
    @ApiResponse({
        status: 200,
        description: 'Wallet retrieved successfully. Wrapped as { success, message, data }.',
        type: Wallet,
    })
    @ApiResponse({
        status: 404,
        description: 'Wallet not found',
    })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.walletsService.findOne(id);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({
        summary: 'Create a new wallet',
    })
    @ApiBody({ type: CreateWalletDto })
    @ApiResponse({
        status: 201,
        description: 'Wallet created successfully. Wrapped as { success, message, data }.',
        type: Wallet,
    })
    @ApiResponse({
        status: 400,
        description: 'Validation failed or user is inactive',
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
