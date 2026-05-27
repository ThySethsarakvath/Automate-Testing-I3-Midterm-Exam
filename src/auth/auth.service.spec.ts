import { Test, TestingModule } from '@nestjs/testing';
import { JwtModule } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JWT_SECRET } from './strategies/jwt.strategy';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        JwtModule.register({ secret: JWT_SECRET, signOptions: { expiresIn: '1d' } }),
      ],
      providers: [AuthService, UsersService],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    usersService.clearAll();
  });

  // ─── REGISTER ────────────────────────────────────────────────────────────

  describe('register', () => {
    it('should register a new user and return access token', async () => {
      const result = await authService.register({
        username: 'alice',
        email: 'alice@test.com',
        password: 'password123',
      });

      expect(result.accessToken).toBeDefined();
      expect(typeof result.accessToken).toBe('string');
      expect(result.user.username).toBe('alice');
      expect(result.user.email).toBe('alice@test.com');
      expect(result.message).toBe('Registration successful');
    });

    it('should not return password in response', async () => {
      const result = await authService.register({
        username: 'bob',
        email: 'bob@test.com',
        password: 'password123',
      });
      expect((result.user as any).password).toBeUndefined();
    });

    it('should throw ConflictException if email already exists', async () => {
      await authService.register({
        username: 'charlie',
        email: 'charlie@test.com',
        password: 'password123',
      });

      await expect(
        authService.register({
          username: 'charlie2',
          email: 'charlie@test.com',
          password: 'password456',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should throw ConflictException if username already taken', async () => {
      await authService.register({
        username: 'dave',
        email: 'dave@test.com',
        password: 'password123',
      });

      await expect(
        authService.register({
          username: 'dave',
          email: 'dave2@test.com',
          password: 'password456',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should hash the password (not store plaintext)', async () => {
      const result = await authService.register({
        username: 'eve',
        email: 'eve@test.com',
        password: 'mypassword',
      });
      const user = await usersService.findByEmail('eve@test.com');
      expect(user.password).not.toBe('mypassword');
      expect(user.password.startsWith('$2b$')).toBe(true);
    });
  });

  // ─── LOGIN ────────────────────────────────────────────────────────────────

  describe('login', () => {
    beforeEach(async () => {
      await authService.register({
        username: 'frank',
        email: 'frank@test.com',
        password: 'correctpass',
      });
    });

    it('should login with correct credentials and return token', async () => {
      const result = await authService.login({
        email: 'frank@test.com',
        password: 'correctpass',
      });

      expect(result.accessToken).toBeDefined();
      expect(result.message).toBe('Login successful');
      expect(result.user.email).toBe('frank@test.com');
    });

    it('should throw UnauthorizedException on wrong password', async () => {
      await expect(
        authService.login({
          email: 'frank@test.com',
          password: 'wrongpassword',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException on non-existent email', async () => {
      await expect(
        authService.login({
          email: 'nobody@test.com',
          password: 'password',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should not expose password in login response', async () => {
      const result = await authService.login({
        email: 'frank@test.com',
        password: 'correctpass',
      });
      expect((result.user as any).password).toBeUndefined();
    });
  });
});
