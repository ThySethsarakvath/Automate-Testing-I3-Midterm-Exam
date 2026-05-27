"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostsService = void 0;
const common_1 = require("@nestjs/common");
const uuid_1 = require("uuid");
let PostsService = class PostsService {
    constructor() {
        this.posts = [];
    }
    async createPost(authorId, authorUsername, dto) {
        const now = new Date();
        const post = {
            id: (0, uuid_1.v4)(),
            authorId,
            authorUsername,
            title: dto.title,
            content: dto.content,
            tags: dto.tags ?? [],
            likes: [],
            comments: [],
            createdAt: now,
            updatedAt: now,
        };
        this.posts.push(post);
        return post;
    }
    async getAllPosts() {
        return [...this.posts].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }
    async getPostById(id) {
        const post = this.posts.find((p) => p.id === id);
        if (!post)
            throw new common_1.NotFoundException(`Post with id "${id}" not found`);
        return post;
    }
    async updatePost(postId, userId, dto) {
        const post = await this.getPostById(postId);
        if (post.authorId !== userId) {
            throw new common_1.ForbiddenException('You can only edit your own posts');
        }
        if (dto.title !== undefined)
            post.title = dto.title;
        if (dto.content !== undefined)
            post.content = dto.content;
        if (dto.tags !== undefined)
            post.tags = dto.tags;
        post.updatedAt = new Date();
        return post;
    }
    async deletePost(postId, userId) {
        const post = await this.getPostById(postId);
        if (post.authorId !== userId) {
            throw new common_1.ForbiddenException('You can only delete your own posts');
        }
        this.posts = this.posts.filter((p) => p.id !== postId);
        return { message: 'Post deleted successfully' };
    }
    async likePost(postId, userId) {
        const post = await this.getPostById(postId);
        if (post.likes.includes(userId)) {
            throw new common_1.ConflictException('You have already liked this post');
        }
        post.likes.push(userId);
        return post;
    }
    async unlikePost(postId, userId) {
        const post = await this.getPostById(postId);
        if (!post.likes.includes(userId)) {
            throw new common_1.ConflictException('You have not liked this post');
        }
        post.likes = post.likes.filter((id) => id !== userId);
        return post;
    }
    async addComment(postId, userId, authorUsername, dto) {
        const post = await this.getPostById(postId);
        const comment = {
            id: (0, uuid_1.v4)(),
            postId,
            authorId: userId,
            authorUsername,
            content: dto.content,
            createdAt: new Date(),
        };
        post.comments.push(comment);
        return comment;
    }
    async deleteComment(postId, commentId, userId) {
        const post = await this.getPostById(postId);
        const comment = post.comments.find((c) => c.id === commentId);
        if (!comment)
            throw new common_1.NotFoundException('Comment not found');
        if (comment.authorId !== userId) {
            throw new common_1.ForbiddenException('You can only delete your own comments');
        }
        post.comments = post.comments.filter((c) => c.id !== commentId);
        return { message: 'Comment deleted successfully' };
    }
    async getUserFeed(userId) {
        return this.posts
            .filter((p) => p.authorId !== userId)
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
            .slice(0, 20);
    }
    async getUserPosts(authorId) {
        return this.posts
            .filter((p) => p.authorId === authorId)
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }
    clearAll() {
        this.posts = [];
    }
    getCount() {
        return this.posts.length;
    }
};
exports.PostsService = PostsService;
exports.PostsService = PostsService = __decorate([
    (0, common_1.Injectable)()
], PostsService);
//# sourceMappingURL=posts.service.js.map