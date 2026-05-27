import { PostsService } from './posts.service';
import { CreatePostDto, UpdatePostDto, CreateCommentDto } from './dto/posts.dto';
import { UsersService } from '../users/users.service';
export declare class PostsController {
    private readonly postsService;
    private readonly usersService;
    constructor(postsService: PostsService, usersService: UsersService);
    getFeed(req: any): Promise<import("./posts.service").Post[]>;
    getAllPosts(): Promise<import("./posts.service").Post[]>;
    getPost(id: string): Promise<import("./posts.service").Post>;
    getUserPosts(userId: string): Promise<import("./posts.service").Post[]>;
    createPost(req: any, createPostDto: CreatePostDto): Promise<import("./posts.service").Post>;
    updatePost(req: any, id: string, updatePostDto: UpdatePostDto): Promise<import("./posts.service").Post>;
    deletePost(req: any, id: string): Promise<{
        message: string;
    }>;
    likePost(req: any, id: string): Promise<import("./posts.service").Post>;
    unlikePost(req: any, id: string): Promise<import("./posts.service").Post>;
    addComment(req: any, id: string, createCommentDto: CreateCommentDto): Promise<import("./posts.service").Comment>;
    deleteComment(req: any, postId: string, commentId: string): Promise<{
        message: string;
    }>;
}
