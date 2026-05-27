"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const request = require("supertest");
const app_module_1 = require("../src/app.module");
const users_service_1 = require("../src/users/users.service");
const posts_service_1 = require("../src/posts/posts.service");
describe('Social Media API (e2e)', () => {
    let app;
    let usersService;
    let postsService;
    let user1Token;
    let user2Token;
    let user1Id;
    let user2Id;
    let postId;
    let commentId;
    beforeAll(async () => {
        const moduleFixture = await testing_1.Test.createTestingModule({
            imports: [app_module_1.AppModule],
        }).compile();
        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new common_1.ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }));
        usersService = moduleFixture.get(users_service_1.UsersService);
        postsService = moduleFixture.get(posts_service_1.PostsService);
        await app.init();
    });
    afterAll(async () => {
        await app.close();
    });
    beforeEach(() => {
        usersService.clearAll();
        postsService.clearAll();
    });
    describe('POST /auth/register', () => {
        it('should register a user successfully', async () => {
            const res = await request(app.getHttpServer())
                .post('/auth/register')
                .send({ username: 'alice', email: 'alice@test.com', password: 'password123' })
                .expect(201);
            expect(res.body.accessToken).toBeDefined();
            expect(res.body.user.email).toBe('alice@test.com');
            expect(res.body.user.password).toBeUndefined();
        });
        it('should return 409 on duplicate email', async () => {
            await request(app.getHttpServer())
                .post('/auth/register')
                .send({ username: 'alice', email: 'alice@test.com', password: 'pass123' });
            await request(app.getHttpServer())
                .post('/auth/register')
                .send({ username: 'alice2', email: 'alice@test.com', password: 'pass456' })
                .expect(409);
        });
        it('should return 400 on invalid email format', async () => {
            await request(app.getHttpServer())
                .post('/auth/register')
                .send({ username: 'user', email: 'not-an-email', password: 'pass123' })
                .expect(400);
        });
        it('should return 400 when password is too short', async () => {
            await request(app.getHttpServer())
                .post('/auth/register')
                .send({ username: 'user', email: 'user@test.com', password: '123' })
                .expect(400);
        });
        it('should return 400 when username is too short', async () => {
            await request(app.getHttpServer())
                .post('/auth/register')
                .send({ username: 'ab', email: 'user@test.com', password: 'password123' })
                .expect(400);
        });
    });
    describe('POST /auth/login', () => {
        beforeEach(async () => {
            await request(app.getHttpServer())
                .post('/auth/register')
                .send({ username: 'testuser', email: 'test@test.com', password: 'password123' });
        });
        it('should login with correct credentials', async () => {
            const res = await request(app.getHttpServer())
                .post('/auth/login')
                .send({ email: 'test@test.com', password: 'password123' })
                .expect(200);
            expect(res.body.accessToken).toBeDefined();
            expect(res.body.message).toBe('Login successful');
        });
        it('should return 401 on wrong password', async () => {
            await request(app.getHttpServer())
                .post('/auth/login')
                .send({ email: 'test@test.com', password: 'wrongpass' })
                .expect(401);
        });
        it('should return 401 on non-existent user', async () => {
            await request(app.getHttpServer())
                .post('/auth/login')
                .send({ email: 'nobody@test.com', password: 'password123' })
                .expect(401);
        });
    });
    describe('Posts CRUD (full flow)', () => {
        beforeEach(async () => {
            const r1 = await request(app.getHttpServer())
                .post('/auth/register')
                .send({ username: 'alice', email: 'alice@test.com', password: 'password123' });
            user1Token = r1.body.accessToken;
            user1Id = r1.body.user.id;
            const r2 = await request(app.getHttpServer())
                .post('/auth/register')
                .send({ username: 'bob', email: 'bob@test.com', password: 'password123' });
            user2Token = r2.body.accessToken;
            user2Id = r2.body.user.id;
        });
        it('POST /posts - should create a post when authenticated', async () => {
            const res = await request(app.getHttpServer())
                .post('/posts')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({ title: 'My Post', content: 'Hello world content', tags: ['test'] })
                .expect(201);
            expect(res.body.id).toBeDefined();
            expect(res.body.title).toBe('My Post');
            expect(res.body.authorId).toBe(user1Id);
            postId = res.body.id;
        });
        it('POST /posts - should return 401 without auth token', async () => {
            await request(app.getHttpServer())
                .post('/posts')
                .send({ title: 'No auth', content: 'Some content' })
                .expect(401);
        });
        it('POST /posts - should return 400 on missing required fields', async () => {
            await request(app.getHttpServer())
                .post('/posts')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({ content: 'No title provided' })
                .expect(400);
        });
        it('GET /posts - should return all posts (public)', async () => {
            await request(app.getHttpServer())
                .post('/posts')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({ title: 'Post A', content: 'Content A' });
            const res = await request(app.getHttpServer()).get('/posts').expect(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBeGreaterThan(0);
        });
        it('GET /posts/:id - should return a single post', async () => {
            const created = await request(app.getHttpServer())
                .post('/posts')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({ title: 'Single Post', content: 'Content here' });
            const res = await request(app.getHttpServer())
                .get(`/posts/${created.body.id}`)
                .expect(200);
            expect(res.body.title).toBe('Single Post');
        });
        it('GET /posts/:id - should return 404 for non-existent post', async () => {
            await request(app.getHttpServer())
                .get('/posts/non-existent-id')
                .expect(404);
        });
        it('PATCH /posts/:id - should update own post', async () => {
            const created = await request(app.getHttpServer())
                .post('/posts')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({ title: 'Original', content: 'Original content' });
            const res = await request(app.getHttpServer())
                .patch(`/posts/${created.body.id}`)
                .set('Authorization', `Bearer ${user1Token}`)
                .send({ title: 'Updated Title' })
                .expect(200);
            expect(res.body.title).toBe('Updated Title');
            expect(res.body.content).toBe('Original content');
        });
        it('PATCH /posts/:id - should return 403 when another user edits', async () => {
            const created = await request(app.getHttpServer())
                .post('/posts')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({ title: 'Alice Post', content: 'Alice content' });
            await request(app.getHttpServer())
                .patch(`/posts/${created.body.id}`)
                .set('Authorization', `Bearer ${user2Token}`)
                .send({ title: 'Bob Hacks!' })
                .expect(403);
        });
        it('DELETE /posts/:id - should delete own post', async () => {
            const created = await request(app.getHttpServer())
                .post('/posts')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({ title: 'To Delete', content: 'Goodbye' });
            await request(app.getHttpServer())
                .delete(`/posts/${created.body.id}`)
                .set('Authorization', `Bearer ${user1Token}`)
                .expect(200);
            await request(app.getHttpServer())
                .get(`/posts/${created.body.id}`)
                .expect(404);
        });
        it('DELETE /posts/:id - should return 403 when another user deletes', async () => {
            const created = await request(app.getHttpServer())
                .post('/posts')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({ title: 'Alice Post', content: 'Content' });
            await request(app.getHttpServer())
                .delete(`/posts/${created.body.id}`)
                .set('Authorization', `Bearer ${user2Token}`)
                .expect(403);
        });
    });
    describe('Likes (POST /posts/:id/like, DELETE /posts/:id/like)', () => {
        beforeEach(async () => {
            const r1 = await request(app.getHttpServer())
                .post('/auth/register')
                .send({ username: 'alice', email: 'alice@test.com', password: 'password123' });
            user1Token = r1.body.accessToken;
            const r2 = await request(app.getHttpServer())
                .post('/auth/register')
                .send({ username: 'bob', email: 'bob@test.com', password: 'password123' });
            user2Token = r2.body.accessToken;
            const post = await request(app.getHttpServer())
                .post('/posts')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({ title: 'Likeable', content: 'Like this!' });
            postId = post.body.id;
        });
        it('should like a post', async () => {
            const res = await request(app.getHttpServer())
                .post(`/posts/${postId}/like`)
                .set('Authorization', `Bearer ${user2Token}`)
                .expect(200);
            expect(res.body.likes).toHaveLength(1);
        });
        it('should return 409 on double like', async () => {
            await request(app.getHttpServer())
                .post(`/posts/${postId}/like`)
                .set('Authorization', `Bearer ${user2Token}`);
            await request(app.getHttpServer())
                .post(`/posts/${postId}/like`)
                .set('Authorization', `Bearer ${user2Token}`)
                .expect(409);
        });
        it('should unlike a post', async () => {
            await request(app.getHttpServer())
                .post(`/posts/${postId}/like`)
                .set('Authorization', `Bearer ${user2Token}`);
            const res = await request(app.getHttpServer())
                .delete(`/posts/${postId}/like`)
                .set('Authorization', `Bearer ${user2Token}`)
                .expect(200);
            expect(res.body.likes).toHaveLength(0);
        });
    });
    describe('Comments', () => {
        beforeEach(async () => {
            const r1 = await request(app.getHttpServer())
                .post('/auth/register')
                .send({ username: 'alice', email: 'alice@test.com', password: 'password123' });
            user1Token = r1.body.accessToken;
            const r2 = await request(app.getHttpServer())
                .post('/auth/register')
                .send({ username: 'bob', email: 'bob@test.com', password: 'password123' });
            user2Token = r2.body.accessToken;
            const post = await request(app.getHttpServer())
                .post('/posts')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({ title: 'Commentable', content: 'Comment on me!' });
            postId = post.body.id;
        });
        it('POST /posts/:id/comments - should add a comment', async () => {
            const res = await request(app.getHttpServer())
                .post(`/posts/${postId}/comments`)
                .set('Authorization', `Bearer ${user2Token}`)
                .send({ content: 'Nice post!' })
                .expect(201);
            expect(res.body.content).toBe('Nice post!');
            expect(res.body.id).toBeDefined();
            commentId = res.body.id;
        });
        it('DELETE /posts/:postId/comments/:commentId - should delete own comment', async () => {
            const comment = await request(app.getHttpServer())
                .post(`/posts/${postId}/comments`)
                .set('Authorization', `Bearer ${user2Token}`)
                .send({ content: 'Delete this' });
            await request(app.getHttpServer())
                .delete(`/posts/${postId}/comments/${comment.body.id}`)
                .set('Authorization', `Bearer ${user2Token}`)
                .expect(200);
        });
        it('should return 403 when non-author deletes comment', async () => {
            const comment = await request(app.getHttpServer())
                .post(`/posts/${postId}/comments`)
                .set('Authorization', `Bearer ${user2Token}`)
                .send({ content: 'Bob comment' });
            await request(app.getHttpServer())
                .delete(`/posts/${postId}/comments/${comment.body.id}`)
                .set('Authorization', `Bearer ${user1Token}`)
                .expect(403);
        });
    });
    describe('User Profile', () => {
        beforeEach(async () => {
            const r1 = await request(app.getHttpServer())
                .post('/auth/register')
                .send({ username: 'alice', email: 'alice@test.com', password: 'password123' });
            user1Token = r1.body.accessToken;
            user1Id = r1.body.user.id;
        });
        it('GET /users/me - should return own profile', async () => {
            const res = await request(app.getHttpServer())
                .get('/users/me')
                .set('Authorization', `Bearer ${user1Token}`)
                .expect(200);
            expect(res.body.username).toBe('alice');
            expect(res.body.password).toBeUndefined();
        });
        it('GET /users/me - should return 401 without token', async () => {
            await request(app.getHttpServer()).get('/users/me').expect(401);
        });
        it('GET /users/:id - should return public profile', async () => {
            const res = await request(app.getHttpServer())
                .get(`/users/${user1Id}`)
                .expect(200);
            expect(res.body.username).toBe('alice');
        });
        it('PATCH /users/me - should update profile', async () => {
            const res = await request(app.getHttpServer())
                .patch('/users/me')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({ bio: 'I love coding!' })
                .expect(200);
            expect(res.body.bio).toBe('I love coding!');
        });
    });
    describe('GET /posts/feed', () => {
        it('should return posts from others only', async () => {
            const r1 = await request(app.getHttpServer())
                .post('/auth/register')
                .send({ username: 'alice', email: 'alice@test.com', password: 'password123' });
            user1Token = r1.body.accessToken;
            const r2 = await request(app.getHttpServer())
                .post('/auth/register')
                .send({ username: 'bob', email: 'bob@test.com', password: 'password123' });
            user2Token = r2.body.accessToken;
            await request(app.getHttpServer())
                .post('/posts')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({ title: 'Alice post', content: 'Hi everyone' });
            const res = await request(app.getHttpServer())
                .get('/posts/feed')
                .set('Authorization', `Bearer ${user2Token}`)
                .expect(200);
            expect(res.body.length).toBe(1);
            expect(res.body[0].title).toBe('Alice post');
        });
    });
});
//# sourceMappingURL=app.e2e-spec.js.map