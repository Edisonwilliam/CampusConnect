import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateStudyGroupDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(120)
  name: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  course: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(40)
  level: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(2000)
  description: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(40)
  meetingDay: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(40)
  meetingTime: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(120)
  location: string;
}
