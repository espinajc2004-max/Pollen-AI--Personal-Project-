import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import type { User } from '../../users/user.js';
import { UsersRepository } from '../../users/users.repository.js';
import type { SignUpDto } from '../dto/sign-up.dto.js';

const emailTaken = () => new ConflictException('Email already registered', { errorCode: 'EMAIL_TAKEN' });

export const invalidCredentials = () =>
  new UnauthorizedException('Invalid email or password', { errorCode: 'INVALID_CREDENTIALS' });

@Injectable()
export class CredentialsService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async register({ password, ...profile }: SignUpDto): Promise<User> {
    if (await this.usersRepository.findByEmail(profile.email)) {
      throw emailTaken();
    }
    const user = await this.usersRepository.create({
      ...profile,
      passwordHash: await this.passwordHasher.hash(password),
    });
    if (!user) {
      throw emailTaken();
    }
    return user;
  }

  async verify(email: string, password: string): Promise<User | null> {
    const found = await this.usersRepository.findCredentials(email);
    const valid = await this.passwordHasher.verify(password, found?.passwordHash);
    if (!valid || !found?.passwordHash) {
      return null;
    }
    if (this.passwordHasher.needsRehash(found.passwordHash)) {
      await this.usersRepository.updatePasswordHash(found.user.id, await this.passwordHasher.hash(password));
    }
    return found.user;
  }

  async changePassword(user: User, currentPassword: string, password: string): Promise<void> {
    if (!(await this.verify(user.email, currentPassword))) {
      throw new BadRequestException('Your current password is wrong.', { errorCode: 'WRONG_PASSWORD' });
    }
    if (currentPassword === password) {
      throw new BadRequestException('Choose a password different from your current one.', {
        errorCode: 'SAME_PASSWORD',
      });
    }
    await this.usersRepository.updatePasswordHash(user.id, await this.passwordHasher.hash(password));
  }
}
