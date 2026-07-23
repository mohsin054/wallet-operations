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
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './entities/user.entity';

@ApiTags('Users')
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }
    // Get all users
    @Get()
    @ApiOperation({
        summary: 'Get all users',
    })
    @ApiResponse({
        status: 200,
        description: 'Users retrieved successfully',
        type: User,
        isArray: true,
    })
    findAll() {
        return this.usersService.findAll();
    }

    // Get a user by id
    @Get(':id')
    @ApiOperation({
        summary: 'Get a user by id',
    })
    @ApiResponse({
        status: 200,
        description: 'User retrieved successfully',
        type: User,
    })
    @ApiResponse({
        status: 404,
        description: 'User not found',
    })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.usersService.findOne(id);
    }

    // Create a new user
    @Post()
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({
        summary: 'Create a new user',
    })
    @ApiResponse({
        status: 201,
        description: 'User created successfully',
        type: User,
    })
    @ApiResponse({
        status: 409,
        description: 'Email or phone already exists',
    })
    create(@Body() createUserDto: CreateUserDto) {
        return this.usersService.create(createUserDto);
    }
}
