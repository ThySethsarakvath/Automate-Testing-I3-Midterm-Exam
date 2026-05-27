export interface User {
    id: string;
    username: string;
    email: string;
    password: string;
    bio: string;
    avatarUrl: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface UserProfile {
    id: string;
    username: string;
    email: string;
    bio: string;
    avatarUrl: string;
    createdAt: Date;
}
export declare class UsersService {
    private users;
    create(username: string, email: string, password: string): Promise<User>;
    findByEmail(email: string): Promise<User | undefined>;
    findById(id: string): Promise<User>;
    getProfile(id: string): Promise<UserProfile>;
    updateProfile(id: string, updates: {
        bio?: string;
        avatarUrl?: string;
        username?: string;
    }): Promise<UserProfile>;
    clearAll(): void;
    getCount(): number;
}
