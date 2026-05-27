"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const uuid_1 = require("uuid");
const bcrypt = require("bcryptjs");
let UsersService = class UsersService {
    constructor() {
        this.users = [];
    }
    async create(username, email, password) {
        const existingByEmail = this.users.find((u) => u.email === email);
        if (existingByEmail) {
            throw new common_1.ConflictException('Email already in use');
        }
        const existingByUsername = this.users.find((u) => u.username === username);
        if (existingByUsername) {
            throw new common_1.ConflictException('Username already taken');
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const now = new Date();
        const user = {
            id: (0, uuid_1.v4)(),
            username,
            email,
            password: hashedPassword,
            bio: '',
            avatarUrl: '',
            createdAt: now,
            updatedAt: now,
        };
        this.users.push(user);
        return user;
    }
    async findByEmail(email) {
        return this.users.find((u) => u.email === email);
    }
    async findById(id) {
        const user = this.users.find((u) => u.id === id);
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return user;
    }
    async getProfile(id) {
        const user = await this.findById(id);
        return {
            id: user.id,
            username: user.username,
            email: user.email,
            bio: user.bio,
            avatarUrl: user.avatarUrl,
            createdAt: user.createdAt,
        };
    }
    async updateProfile(id, updates) {
        const user = await this.findById(id);
        if (updates.username && updates.username !== user.username) {
            const taken = this.users.find((u) => u.username === updates.username && u.id !== id);
            if (taken)
                throw new common_1.ConflictException('Username already taken');
            user.username = updates.username;
        }
        if (updates.bio !== undefined)
            user.bio = updates.bio;
        if (updates.avatarUrl !== undefined)
            user.avatarUrl = updates.avatarUrl;
        user.updatedAt = new Date();
        return {
            id: user.id,
            username: user.username,
            email: user.email,
            bio: user.bio,
            avatarUrl: user.avatarUrl,
            createdAt: user.createdAt,
        };
    }
    clearAll() {
        this.users = [];
    }
    getCount() {
        return this.users.length;
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)()
], UsersService);
//# sourceMappingURL=users.service.js.map