import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  ValidationOptions,
} from 'class-validator';

export const PAKISTANI_MOBILE_REGEX = /^03\d{9}$/;

export function IsValidEmail(validationOptions?: ValidationOptions) {
  return applyDecorators(
    Transform(({ value }) =>
      typeof value === 'string' ? value.trim().toLowerCase() : value,
    ),
    IsString(),
    IsNotEmpty(),
    MaxLength(150),
    IsEmail(
      {},
      {
        message: 'email must be a valid email address',
        ...validationOptions,
      },
    ),
  );
}

export function IsPakistaniPhone(validationOptions?: ValidationOptions) {
  return applyDecorators(
    Transform(({ value }) =>
      typeof value === 'string' ? value.trim() : value,
    ),
    IsString(),
    IsNotEmpty(),
    MaxLength(20),
    Matches(PAKISTANI_MOBILE_REGEX, {
      message:
        'phone must be a valid Pakistani mobile number (e.g. 03001234567)',
      ...validationOptions,
    }),
  );
}
