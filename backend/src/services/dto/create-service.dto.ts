import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateServiceDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(120)
  title: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(60)
  category: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(2000)
  description: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(30)
  phone: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(120)
  location: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(60)
  price: string;
}
