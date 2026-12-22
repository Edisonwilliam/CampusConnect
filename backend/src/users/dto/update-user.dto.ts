import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  firstName?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  lastName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  school?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  department?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(40)
  level?: string;
}
