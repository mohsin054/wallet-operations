import {
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ApiResponse } from '../../common/interfaces/api-response.interface';
import { Messages } from '../../common/constants/messages';
import { isUniqueViolation } from '../../common/utils/db-error.util';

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

        try {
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
        } catch (error) {
            if (isUniqueViolation(error)) {
                throw new ConflictException(Messages.EMAIL_ALREADY_EXISTS);
            }
            throw error;
        }
    }

    async update(
        id: number,
        updateUserDto: UpdateUserDto,
    ): Promise<ApiResponse<User>> {
        const user = await this.userRepository.findOne({ where: { id } });

        if (!user) {
            throw new NotFoundException(Messages.USER_NOT_FOUND);
        }

        if (updateUserDto.email !== undefined) {
            const email = updateUserDto.email.toLowerCase().trim();
            const existingEmail = await this.userRepository.findOne({
                where: { email, id: Not(id) },
            });

            if (existingEmail) {
                throw new ConflictException(Messages.EMAIL_ALREADY_EXISTS);
            }

            user.email = email;
        }

        if (updateUserDto.phone !== undefined) {
            const phone = updateUserDto.phone.trim();
            const existingPhone = await this.userRepository.findOne({
                where: { phone, id: Not(id) },
            });

            if (existingPhone) {
                throw new ConflictException(Messages.PHONE_ALREADY_EXISTS);
            }

            user.phone = phone;
        }

        if (updateUserDto.fullName !== undefined) {
            user.fullName = updateUserDto.fullName;
        }

        if (updateUserDto.status !== undefined) {
            user.status = updateUserDto.status;
        }

        try {
            const savedUser = await this.userRepository.save(user);

            return {
                success: true,
                message: Messages.USER_UPDATED,
                data: savedUser,
            };
        } catch (error) {
            if (isUniqueViolation(error)) {
                throw new ConflictException(Messages.EMAIL_ALREADY_EXISTS);
            }
            throw error;
        }
    }
}
