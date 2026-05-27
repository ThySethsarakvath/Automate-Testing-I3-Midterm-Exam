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
export declare class PostsService {
    private posts;
    createPost(authorId: string, authorUsername: string, dto: CreatePostDto): Promise<Post>;
    getAllPosts(): Promise<Post[]>;
    getPostById(id: string): Promise<Post>;
    updatePost(postId: string, userId: string, dto: UpdatePostDto): Promise<Post>;
    deletePost(postId: string, userId: string): Promise<{
        message: string;
    }>;
    likePost(postId: string, userId: string): Promise<Post>;
    unlikePost(postId: string, userId: string): Promise<Post>;
    addComment(postId: string, userId: string, authorUsername: string, dto: CreateCommentDto): Promise<Comment>;
    deleteComment(postId: string, commentId: string, userId: string): Promise<{
        message: string;
    }>;
    getUserFeed(userId: string): Promise<Post[]>;
    getUserPosts(authorId: string): Promise<Post[]>;
    clearAll(): void;
    getCount(): number;
}
