import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcryptjs';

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

@Injectable()
export class UsersService {
  private users: User[] = [];

  async create(username: string, email: string, password: string): Promise<User> {
    const existingByEmail = this.users.find((u) => u.email === email);
    if (existingByEmail) {
      throw new ConflictException('Email already in use');
    }

    const existingByUsername = this.users.find((u) => u.username === username);
    if (existingByUsername) {
      throw new ConflictException('Username already taken');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const now = new Date();

    const user: User = {
      id: uuidv4(),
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

  async findByEmail(email: string): Promise<User | undefined> {
    return this.users.find((u) => u.email === email);
  }

  async findById(id: string): Promise<User> {
    const user = this.users.find((u) => u.id === id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async getProfile(id: string): Promise<UserProfile> {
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

  async updateProfile(
    id: string,
    updates: { bio?: string; avatarUrl?: string; username?: string },
  ): Promise<UserProfile> {
    const user = await this.findById(id);

    if (updates.username && updates.username !== user.username) {
      const taken = this.users.find(
        (u) => u.username === updates.username && u.id !== id,
      );
      if (taken) throw new ConflictException('Username already taken');
      user.username = updates.username;
    }

    if (updates.bio !== undefined) user.bio = updates.bio;
    if (updates.avatarUrl !== undefined) user.avatarUrl = updates.avatarUrl;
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

  // For testing: clear all users
  clearAll(): void {
    this.users = [];
  }

  getCount(): number {
    return this.users.length;
  }
}
