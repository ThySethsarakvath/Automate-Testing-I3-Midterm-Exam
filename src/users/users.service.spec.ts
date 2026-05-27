import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService],
    }).compile();

    service = module.get<UsersService>(UsersService);
    service.clearAll();
  });

  describe('create', () => {
    it('should create a user and return user object', async () => {
      const user = await service.create('alice', 'alice@test.com', 'password123');

      expect(user.id).toBeDefined();
      expect(user.username).toBe('alice');
      expect(user.email).toBe('alice@test.com');
      expect(user.bio).toBe('');
      expect(user.avatarUrl).toBe('');
    });

    it('should hash the password', async () => {
      const user = await service.create('bob', 'bob@test.com', 'plainpassword');
      expect(user.password).not.toBe('plainpassword');
      expect(user.password.startsWith('$2b$')).toBe(true);
    });

    it('should throw ConflictException if email is taken', async () => {
      await service.create('user1', 'same@test.com', 'pass1');
      await expect(
        service.create('user2', 'same@test.com', 'pass2'),
      ).rejects.toThrow(ConflictException);
    });

    it('should throw ConflictException if username is taken', async () => {
      await service.create('sharedname', 'unique1@test.com', 'pass1');
      await expect(
        service.create('sharedname', 'unique2@test.com', 'pass2'),
      ).rejects.toThrow(ConflictException);
    });

    it('should set createdAt and updatedAt on creation', async () => {
      const before = new Date();
      const user = await service.create('carol', 'carol@test.com', 'pass');
      const after = new Date();

      expect(user.createdAt.getTime()).toBeGreaterThanOrEqual(before.getTime());
      expect(user.updatedAt.getTime()).toBeLessThanOrEqual(after.getTime());
    });
  });

  describe('findByEmail', () => {
    it('should return user by email', async () => {
      await service.create('dave', 'dave@test.com', 'pass');
      const found = await service.findByEmail('dave@test.com');
      expect(found).toBeDefined();
      expect(found.username).toBe('dave');
    });

    it('should return undefined for unknown email', async () => {
      const found = await service.findByEmail('nobody@test.com');
      expect(found).toBeUndefined();
    });
  });

  describe('findById', () => {
    it('should return user by id', async () => {
      const created = await service.create('eve', 'eve@test.com', 'pass');
      const found = await service.findById(created.id);
      expect(found.id).toBe(created.id);
    });

    it('should throw NotFoundException for unknown id', async () => {
      await expect(service.findById('unknown-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('getProfile', () => {
    it('should return profile without password field', async () => {
      const user = await service.create('frank', 'frank@test.com', 'pass');
      const profile = await service.getProfile(user.id);

      expect(profile.id).toBe(user.id);
      expect(profile.username).toBe('frank');
      expect((profile as any).password).toBeUndefined();
    });
  });

  describe('updateProfile', () => {
    it('should update bio and avatarUrl', async () => {
      const user = await service.create('grace', 'grace@test.com', 'pass');
      const updated = await service.updateProfile(user.id, {
        bio: 'Hello world!',
        avatarUrl: 'https://example.com/avatar.png',
      });

      expect(updated.bio).toBe('Hello world!');
      expect(updated.avatarUrl).toBe('https://example.com/avatar.png');
    });

    it('should update username if not taken', async () => {
      const user = await service.create('henry', 'henry@test.com', 'pass');
      const updated = await service.updateProfile(user.id, { username: 'henry_v2' });
      expect(updated.username).toBe('henry_v2');
    });

    it('should throw ConflictException if new username is taken', async () => {
      const u1 = await service.create('ivan', 'ivan@test.com', 'pass');
      await service.create('julia', 'julia@test.com', 'pass');

      await expect(
        service.updateProfile(u1.id, { username: 'julia' }),
      ).rejects.toThrow(ConflictException);
    });

    it('should throw NotFoundException for unknown user', async () => {
      await expect(
        service.updateProfile('bad-id', { bio: 'Test' }),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
