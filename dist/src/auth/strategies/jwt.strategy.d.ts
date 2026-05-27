import { Strategy } from 'passport-jwt';
import { UsersService } from '../../users/users.service';
export declare const JWT_SECRET = "social_media_jwt_secret_key_2024";
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly usersService;
    constructor(usersService: UsersService);
    validate(payload: {
        sub: string;
        email: string;
    }): Promise<{
        id: string;
        email: string;
    }>;
}
export {};
