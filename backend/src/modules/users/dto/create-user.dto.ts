
import { ApiProperty } from '@nestjs/swagger';
import { Status } from '../../../common/enums/status.enum';
import { IsString, IsNotEmpty, MaxLength, IsEmail, Matches, IsEnum } from 'class-validator';

export class CreateUserDto {
    @ApiProperty({
        example: 'Muhammad Mohsin',
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    fullName!: string;

    @ApiProperty({
        example: 'mohsin5437@gmail.com',
    })
    @IsEmail()
    email!: string;

    @ApiProperty({
        example: '03001234567',
    })
    @Matches(/^03\d{9}$/)
    phone!: string;

    @ApiProperty({
        enum: Status,
        default: Status.ACTIVE,
    })
    @IsEnum(Status)
    status!: Status;
}