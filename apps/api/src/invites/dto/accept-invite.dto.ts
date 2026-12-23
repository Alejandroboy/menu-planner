import { IsEmail, IsString, Matches, MinLength } from 'class-validator';

export class AcceptInviteDto {
  @IsString()
  token: string;

  @IsString()
  @Matches(/^[a-z0-9._-]{3,50}$/i)
  username: string;

  @IsEmail({ require_tld: false })
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}
