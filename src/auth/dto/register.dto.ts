import { IsEnum, IsOptional, IsString,MinLength} from 'class-validator';
import { Role } from '@prisma/client';

export class RegisterDto {
  @IsString()
  name: string;

  @IsString()
  email: string;

  @IsString()
  @MinLength(16)
  password: string;

  @IsOptional()
  @IsEnum(Role)
  role: Role;
}
