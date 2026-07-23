import { ApiProperty } from '@nestjs/swagger';
import { Status } from '../../../common/enums/status.enum';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import {
  IsPakistaniPhone,
  IsValidEmail,
} from '../../../common/validators/common-validators';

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
  @IsValidEmail()
  email!: string;

  @ApiProperty({
    example: '03001234567',
  })
  @IsPakistaniPhone()
  phone!: string;

  @ApiProperty({
    enum: Status,
    default: Status.ACTIVE,
    required: false,
  })
  @IsOptional()
  @IsEnum(Status)
  status?: Status;
}
