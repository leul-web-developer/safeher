import { IsBoolean, IsByteLength, IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsString()
  @IsByteLength(12, 72)
  password!: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  organization?: string;

  @IsBoolean()
  acknowledgeDemo!: boolean;
}

export class LoginDto {
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsString()
  @IsByteLength(1, 72)
  password!: string;
}

export type PublicUser = {
  id: string;
  email: string;
  name: string;
  organization: string | null;
  role: string;
};
