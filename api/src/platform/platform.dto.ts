import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class ContactMessageDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsString()
  @MinLength(5)
  @MaxLength(2000)
  message!: string;
}

export class CreateVentureDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @IsString()
  @MinLength(5)
  @MaxLength(1500)
  description!: string;
}
