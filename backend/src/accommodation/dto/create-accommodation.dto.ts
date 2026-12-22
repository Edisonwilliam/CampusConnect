import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateAccommodationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  description: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(100)
  @Max(1000000000)
  price: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  type: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  location: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  contact: string;
}
