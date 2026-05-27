"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const posts_service_1 = require("./posts.service");
describe('PostsService', () => {
    let service;
    const user1 = { id: 'user-001', username: 'alice' };
    const user2 = { id: 'user-002', username: 'bob' };
    const samplePost = () => ({
        title: 'Hello World',
        content: 'This is my first post content.',
        tags: ['intro', 'test'],
    });
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [posts_service_1.PostsService],
        }).compile();
        service = module.get(posts_service_1.PostsService);
        service.clearAll();
    });
    describe('createPost', () => {
        it('should create a post and return it with generated id', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            expect(post.id).toBeDefined();
            expect(post.title).toBe('Hello World');
            expect(post.content).toBe('This is my first post content.');
            expect(post.tags).toEqual(['intro', 'test']);
            expect(post.authorId).toBe(user1.id);
            expect(post.authorUsername).toBe(user1.username);
            expect(post.likes).toEqual([]);
            expect(post.comments).toEqual([]);
        });
        it('should default tags to empty array when not provided', async () => {
            const post = await service.createPost(user1.id, user1.username, {
                title: 'No Tags Post',
                content: 'Some content here',
            });
            expect(post.tags).toEqual([]);
        });
        it('should set createdAt and updatedAt timestamps', async () => {
            const before = new Date();
            const post = await service.createPost(user1.id, user1.username, samplePost());
            const after = new Date();
            expect(post.createdAt.getTime()).toBeGreaterThanOrEqual(before.getTime());
            expect(post.createdAt.getTime()).toBeLessThanOrEqual(after.getTime());
            expect(post.updatedAt.getTime()).toBe(post.createdAt.getTime());
        });
        it('should increment post count after creation', async () => {
            expect(service.getCount()).toBe(0);
            await service.createPost(user1.id, user1.username, samplePost());
            expect(service.getCount()).toBe(1);
            await service.createPost(user2.id, user2.username, samplePost());
            expect(service.getCount()).toBe(2);
        });
    });
    describe('getAllPosts', () => {
        it('should return empty array when no posts exist', async () => {
            const posts = await service.getAllPosts();
            expect(posts).toEqual([]);
        });
        it('should return all posts sorted by newest first', async () => {
            const p1 = await service.createPost(user1.id, user1.username, {
                title: 'First',
                content: 'Content A',
            });
            await new Promise((r) => setTimeout(r, 5));
            const p2 = await service.createPost(user2.id, user2.username, {
                title: 'Second',
                content: 'Content B',
            });
            const posts = await service.getAllPosts();
            expect(posts).toHaveLength(2);
            expect(posts[0].id).toBe(p2.id);
            expect(posts[1].id).toBe(p1.id);
        });
        it('should return copies that do not mutate internal state', async () => {
            await service.createPost(user1.id, user1.username, samplePost());
            const posts = await service.getAllPosts();
            posts.pop();
            const postsAgain = await service.getAllPosts();
            expect(postsAgain).toHaveLength(1);
        });
    });
    describe('getPostById', () => {
        it('should return the correct post by id', async () => {
            const created = await service.createPost(user1.id, user1.username, samplePost());
            const found = await service.getPostById(created.id);
            expect(found.id).toBe(created.id);
            expect(found.title).toBe('Hello World');
        });
        it('should throw NotFoundException for non-existent id', async () => {
            await expect(service.getPostById('non-existent-id')).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw NotFoundException with a meaningful message', async () => {
            await expect(service.getPostById('bad-id')).rejects.toThrow(/Post with id "bad-id" not found/);
        });
    });
    describe('updatePost', () => {
        it('should update title of own post', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            const updated = await service.updatePost(post.id, user1.id, {
                title: 'Updated Title',
            });
            expect(updated.title).toBe('Updated Title');
            expect(updated.content).toBe('This is my first post content.');
        });
        it('should update content and tags', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            const updated = await service.updatePost(post.id, user1.id, {
                content: 'Revised content.',
                tags: ['updated'],
            });
            expect(updated.content).toBe('Revised content.');
            expect(updated.tags).toEqual(['updated']);
        });
        it('should update the updatedAt timestamp', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            const originalUpdatedAt = post.updatedAt;
            await new Promise((r) => setTimeout(r, 5));
            const updated = await service.updatePost(post.id, user1.id, {
                title: 'Changed',
            });
            expect(updated.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
        });
        it('should throw ForbiddenException when non-author tries to update', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            await expect(service.updatePost(post.id, user2.id, { title: 'Hacked!' })).rejects.toThrow(common_1.ForbiddenException);
        });
        it('should throw NotFoundException for non-existent post', async () => {
            await expect(service.updatePost('bad-id', user1.id, { title: 'X' })).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('deletePost', () => {
        it('should delete own post and return success message', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            const result = await service.deletePost(post.id, user1.id);
            expect(result.message).toBe('Post deleted successfully');
            expect(service.getCount()).toBe(0);
        });
        it('should make the post unreachable after deletion', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            await service.deletePost(post.id, user1.id);
            await expect(service.getPostById(post.id)).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw ForbiddenException when non-author tries to delete', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            await expect(service.deletePost(post.id, user2.id)).rejects.toThrow(common_1.ForbiddenException);
        });
        it('should throw NotFoundException for non-existent post', async () => {
            await expect(service.deletePost('invalid-id', user1.id)).rejects.toThrow(common_1.NotFoundException);
        });
        it('should not affect other posts when one is deleted', async () => {
            const p1 = await service.createPost(user1.id, user1.username, samplePost());
            const p2 = await service.createPost(user2.id, user2.username, {
                title: 'Keep me',
                content: 'I stay',
            });
            await service.deletePost(p1.id, user1.id);
            const remaining = await service.getAllPosts();
            expect(remaining).toHaveLength(1);
            expect(remaining[0].id).toBe(p2.id);
        });
    });
    describe('likePost / unlikePost', () => {
        it('should add user to likes array', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            const liked = await service.likePost(post.id, user2.id);
            expect(liked.likes).toContain(user2.id);
            expect(liked.likes).toHaveLength(1);
        });
        it('should throw ConflictException on duplicate like', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            await service.likePost(post.id, user2.id);
            await expect(service.likePost(post.id, user2.id)).rejects.toThrow(common_1.ConflictException);
        });
        it('should remove user from likes on unlike', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            await service.likePost(post.id, user2.id);
            const unliked = await service.unlikePost(post.id, user2.id);
            expect(unliked.likes).not.toContain(user2.id);
            expect(unliked.likes).toHaveLength(0);
        });
        it('should throw ConflictException when unliking a not-liked post', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            await expect(service.unlikePost(post.id, user2.id)).rejects.toThrow(common_1.ConflictException);
        });
        it('should allow multiple users to like the same post', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            await service.likePost(post.id, user1.id);
            await service.likePost(post.id, user2.id);
            const found = await service.getPostById(post.id);
            expect(found.likes).toHaveLength(2);
        });
    });
    describe('addComment / deleteComment', () => {
        it('should add a comment to a post', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            const comment = await service.addComment(post.id, user2.id, user2.username, {
                content: 'Great post!',
            });
            expect(comment.id).toBeDefined();
            expect(comment.content).toBe('Great post!');
            expect(comment.authorId).toBe(user2.id);
            expect(comment.postId).toBe(post.id);
        });
        it('should reflect the comment inside the post', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            await service.addComment(post.id, user2.id, user2.username, {
                content: 'Nice!',
            });
            const found = await service.getPostById(post.id);
            expect(found.comments).toHaveLength(1);
            expect(found.comments[0].content).toBe('Nice!');
        });
        it('should allow multiple comments on a post', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            await service.addComment(post.id, user1.id, user1.username, { content: 'A' });
            await service.addComment(post.id, user2.id, user2.username, { content: 'B' });
            const found = await service.getPostById(post.id);
            expect(found.comments).toHaveLength(2);
        });
        it('should delete a comment by its author', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            const comment = await service.addComment(post.id, user2.id, user2.username, { content: 'Delete me' });
            const result = await service.deleteComment(post.id, comment.id, user2.id);
            expect(result.message).toBe('Comment deleted successfully');
            const found = await service.getPostById(post.id);
            expect(found.comments).toHaveLength(0);
        });
        it('should throw ForbiddenException when non-author deletes a comment', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            const comment = await service.addComment(post.id, user2.id, user2.username, { content: 'My comment' });
            await expect(service.deleteComment(post.id, comment.id, user1.id)).rejects.toThrow(common_1.ForbiddenException);
        });
        it('should throw NotFoundException for non-existent comment', async () => {
            const post = await service.createPost(user1.id, user1.username, samplePost());
            await expect(service.deleteComment(post.id, 'no-such-comment', user1.id)).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw NotFoundException when adding comment to non-existent post', async () => {
            await expect(service.addComment('bad-post-id', user1.id, user1.username, {
                content: 'Hello',
            })).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('getUserFeed', () => {
        it('should return posts from other users only', async () => {
            await service.createPost(user1.id, user1.username, samplePost());
            await service.createPost(user2.id, user2.username, {
                title: 'Bob post',
                content: 'From bob',
            });
            const feed = await service.getUserFeed(user1.id);
            expect(feed.every((p) => p.authorId !== user1.id)).toBe(true);
            expect(feed).toHaveLength(1);
        });
        it('should return empty feed when no other users posted', async () => {
            await service.createPost(user1.id, user1.username, samplePost());
            const feed = await service.getUserFeed(user1.id);
            expect(feed).toHaveLength(0);
        });
    });
    describe('edge cases', () => {
        it('should assign unique IDs to each post', async () => {
            const p1 = await service.createPost(user1.id, user1.username, samplePost());
            const p2 = await service.createPost(user2.id, user2.username, samplePost());
            expect(p1.id).not.toBe(p2.id);
        });
        it('should allow empty tags array', async () => {
            const post = await service.createPost(user1.id, user1.username, {
                title: 'No tags',
                content: 'Some content',
                tags: [],
            });
            expect(post.tags).toEqual([]);
        });
        it('clearAll should reset post count to 0', async () => {
            await service.createPost(user1.id, user1.username, samplePost());
            await service.createPost(user2.id, user2.username, samplePost());
            service.clearAll();
            expect(service.getCount()).toBe(0);
        });
    });
});
//# sourceMappingURL=posts.service.spec.js.map