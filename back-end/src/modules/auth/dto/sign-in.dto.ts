import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class SignInDto {
  @IsEmail({}, { message: 'Enter a valid email address, like name@example.com.' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Enter your password.' })
  password: string;
}
