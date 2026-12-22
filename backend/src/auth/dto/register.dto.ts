import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  firstName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  lastName: string;

  @IsEmail()
  @MaxLength(160)
  email: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @MaxLength(128)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, {
    message:
      'Password must include at least one uppercase letter, one lowercase letter, and one number',
  })
  password: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  school: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  department: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  level: string;

  @IsString()
  @IsNotEmpty({ message: 'Please complete the human verification challenge' })
  @MaxLength(2048)
  captchaToken: string;
}
