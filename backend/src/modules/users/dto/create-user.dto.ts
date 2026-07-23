import { ApiProperty } from '@nestjs/swagger';
import { Status } from '../../../common/enums/status.enum';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  IsPakistaniPhone,
  IsValidEmail,
} from '../../../common/validators/common-validators';

export class CreateUserDto {
  @ApiProperty({
    example: 'Muhammad Mohsin',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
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
