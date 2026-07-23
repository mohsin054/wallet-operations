import {
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { ApiResponse } from '../../common/interfaces/api-response.interface';
import { Messages } from '../../common/constants/messages';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }

    async findAll(): Promise<ApiResponse<User[]>> {
        const users = await this.userRepository.find({
            order: { createdAt: 'DESC' },
        });

        return {
            success: true,
            message: Messages.USERS_RETRIEVED,
            data: users,
        };
    }

    async findOne(id: number): Promise<ApiResponse<User>> {
        const user = await this.userRepository.findOne({ where: { id } });

        if (!user) {
            throw new NotFoundException(Messages.USER_NOT_FOUND);
        }

        return {
            success: true,
            message: Messages.USER_RETRIEVED,
            data: user,
        };
    }

    async create(createUserDto: CreateUserDto): Promise<ApiResponse<User>> {
        const email = createUserDto.email.toLowerCase().trim();
        const phone = createUserDto.phone.trim();

        const existingEmail = await this.userRepository.findOne({
            where: { email },
        });

        if (existingEmail) {
            throw new ConflictException(Messages.EMAIL_ALREADY_EXISTS);
        }

        const existingPhone = await this.userRepository.findOne({
            where: { phone },
        });

        if (existingPhone) {
            throw new ConflictException(Messages.PHONE_ALREADY_EXISTS);
        }

        const user = this.userRepository.create({
            ...createUserDto,
            email,
            phone,
        });
        const savedUser = await this.userRepository.save(user);

        return {
            success: true,
            message: Messages.USER_CREATED,
            data: savedUser,
        };
    }
}
