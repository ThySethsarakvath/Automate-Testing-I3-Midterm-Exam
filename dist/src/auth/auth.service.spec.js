"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const jwt_1 = require("@nestjs/jwt");
const common_1 = require("@nestjs/common");
const auth_service_1 = require("./auth.service");
const users_service_1 = require("../users/users.service");
const jwt_strategy_1 = require("./strategies/jwt.strategy");
describe('AuthService', () => {
    let authService;
    let usersService;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            imports: [
                jwt_1.JwtModule.register({ secret: jwt_strategy_1.JWT_SECRET, signOptions: { expiresIn: '1d' } }),
            ],
            providers: [auth_service_1.AuthService, users_service_1.UsersService],
        }).compile();
        authService = module.get(auth_service_1.AuthService);
        usersService = module.get(users_service_1.UsersService);
        usersService.clearAll();
    });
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
            expect(result.user.password).toBeUndefined();
        });
        it('should throw ConflictException if email already exists', async () => {
            await authService.register({
                username: 'charlie',
                email: 'charlie@test.com',
                password: 'password123',
            });
            await expect(authService.register({
                username: 'charlie2',
                email: 'charlie@test.com',
                password: 'password456',
            })).rejects.toThrow(common_1.ConflictException);
        });
        it('should throw ConflictException if username already taken', async () => {
            await authService.register({
                username: 'dave',
                email: 'dave@test.com',
                password: 'password123',
            });
            await expect(authService.register({
                username: 'dave',
                email: 'dave2@test.com',
                password: 'password456',
            })).rejects.toThrow(common_1.ConflictException);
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
            await expect(authService.login({
                email: 'frank@test.com',
                password: 'wrongpassword',
            })).rejects.toThrow(common_1.UnauthorizedException);
        });
        it('should throw UnauthorizedException on non-existent email', async () => {
            await expect(authService.login({
                email: 'nobody@test.com',
                password: 'password',
            })).rejects.toThrow(common_1.UnauthorizedException);
        });
        it('should not expose password in login response', async () => {
            const result = await authService.login({
                email: 'frank@test.com',
                password: 'correctpass',
            });
            expect(result.user.password).toBeUndefined();
        });
    });
});
//# sourceMappingURL=auth.service.spec.js.map