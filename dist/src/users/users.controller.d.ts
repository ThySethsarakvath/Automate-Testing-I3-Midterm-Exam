import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getMe(req: any): Promise<import("./users.service").UserProfile>;
    getProfile(id: string): Promise<import("./users.service").UserProfile>;
    updateProfile(req: any, updateProfileDto: UpdateProfileDto): Promise<import("./users.service").UserProfile>;
}
