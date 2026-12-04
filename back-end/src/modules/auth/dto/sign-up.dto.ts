import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { EMAIL_MAX, PASSWORD_MAX, PASSWORD_MIN, USER_LIMITS } from '../../../common/constants.js';
import { IsText } from '../../../common/validation/validators.js';

const tooLong = (max: number) => `Use ${max} characters or fewer.`;

export class SignUpDto {
  @IsText({ max: USER_LIMITS.name })
  firstName: string;

  @IsText({ max: USER_LIMITS.name })
  lastName: string;

  @IsEmail({}, { message: 'Enter a valid email address, like name@example.com.' })
  @MaxLength(EMAIL_MAX, { message: tooLong(EMAIL_MAX) })
  email: string;

  @IsString()
  @MinLength(PASSWORD_MIN, { message: `Use at least ${PASSWORD_MIN} characters.` })
  @MaxLength(PASSWORD_MAX, { message: tooLong(PASSWORD_MAX) })
  @Matches(/^(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9])/, {
    message: 'Add at least 1 capital letter, 1 number and 1 symbol.',
  })
  password: string;
}
