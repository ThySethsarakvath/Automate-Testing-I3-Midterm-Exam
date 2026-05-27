import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CreatePostDto, UpdatePostDto, CreateCommentDto } from './dto/posts.dto';

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorUsername: string;
  content: string;
  createdAt: Date;
}

export interface Post {
  id: string;
  authorId: string;
  authorUsername: string;
  title: string;
  content: string;
  tags: string[];
  likes: string[];
  comments: Comment[];
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class PostsService {
  private posts: Post[] = [];

  async createPost(
    authorId: string,
    authorUsername: string,
    dto: CreatePostDto,
  ): Promise<Post> {
    const now = new Date();
    const post: Post = {
      id: uuidv4(),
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

  // ─── READ ALL ─────────────────────────────────────────────────────────────

  async getAllPosts(): Promise<Post[]> {
    return [...this.posts].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );
  }

  // ─── READ ONE ─────────────────────────────────────────────────────────────

  async getPostById(id: string): Promise<Post> {
    const post = this.posts.find((p) => p.id === id);
    if (!post) throw new NotFoundException(`Post with id "${id}" not found`);
    return post;
  }

  // ─── UPDATE ───────────────────────────────────────────────────────────────

  async updatePost(
    postId: string,
    userId: string,
    dto: UpdatePostDto,
  ): Promise<Post> {
    const post = await this.getPostById(postId);

    if (post.authorId !== userId) {
      throw new ForbiddenException('You can only edit your own posts');
    }

    if (dto.title !== undefined) post.title = dto.title;
    if (dto.content !== undefined) post.content = dto.content;
    if (dto.tags !== undefined) post.tags = dto.tags;
    post.updatedAt = new Date();

    return post;
  }

  // ─── DELETE ───────────────────────────────────────────────────────────────

  async deletePost(postId: string, userId: string): Promise<{ message: string }> {
    const post = await this.getPostById(postId);

    if (post.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own posts');
    }

    this.posts = this.posts.filter((p) => p.id !== postId);
    return { message: 'Post deleted successfully' };
  }

  // ─── LIKE / UNLIKE ────────────────────────────────────────────────────────

  async likePost(postId: string, userId: string): Promise<Post> {
    const post = await this.getPostById(postId);

    if (post.likes.includes(userId)) {
      throw new ConflictException('You have already liked this post');
    }

    post.likes.push(userId);
    return post;
  }

  async unlikePost(postId: string, userId: string): Promise<Post> {
    const post = await this.getPostById(postId);

    if (!post.likes.includes(userId)) {
      throw new ConflictException('You have not liked this post');
    }

    post.likes = post.likes.filter((id) => id !== userId);
    return post;
  }

  // ─── COMMENTS ─────────────────────────────────────────────────────────────

  async addComment(
    postId: string,
    userId: string,
    authorUsername: string,
    dto: CreateCommentDto,
  ): Promise<Comment> {
    const post = await this.getPostById(postId);

    const comment: Comment = {
      id: uuidv4(),
      postId,
      authorId: userId,
      authorUsername,
      content: dto.content,
      createdAt: new Date(),
    };

    post.comments.push(comment);
    return comment;
  }

  async deleteComment(
    postId: string,
    commentId: string,
    userId: string,
  ): Promise<{ message: string }> {
    const post = await this.getPostById(postId);

    const comment = post.comments.find((c) => c.id === commentId);
    if (!comment) throw new NotFoundException('Comment not found');

    if (comment.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    post.comments = post.comments.filter((c) => c.id !== commentId);
    return { message: 'Comment deleted successfully' };
  }

  // ─── FEED ─────────────────────────────────────────────────────────────────

  async getUserFeed(userId: string): Promise<Post[]> {
    // Feed: posts by others, sorted by newest, paginated (first 20)
    return this.posts
      .filter((p) => p.authorId !== userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 20);
  }

  async getUserPosts(authorId: string): Promise<Post[]> {
    return this.posts
      .filter((p) => p.authorId === authorId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  // For testing: reset state
  clearAll(): void {
    this.posts = [];
  }

  getCount(): number {
    return this.posts.length;
  }
}
