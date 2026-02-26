import { BaseResponse } from "@/common/interfaces/base.interface.js";
import { UserRole } from "@prisma/client";
export interface UserResponse extends BaseResponse {
  name: string ;
  email: string;
  role: UserRole;
  department: string;
}
