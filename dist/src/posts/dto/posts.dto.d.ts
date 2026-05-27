export declare class CreatePostDto {
    title: string;
    content: string;
    tags?: string[];
}
export declare class UpdatePostDto {
    title?: string;
    content?: string;
    tags?: string[];
}
export declare class CreateCommentDto {
    content: string;
}
