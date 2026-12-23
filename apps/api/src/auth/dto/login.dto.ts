import { IsNotEmpty, IsOptional, IsString, ValidateIf } from 'class-validator';

export class LoginDto {
  @ValidateIf((dto: LoginDto) => !dto.username)
  @IsString()
  @IsNotEmpty()
  email?: string;

  @ValidateIf((dto: LoginDto) => !dto.email)
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  username?: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
