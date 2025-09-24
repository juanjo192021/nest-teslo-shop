import { IsUUID } from "class-validator";

export class JwtPayload {
  @IsUUID()
  id: string;
}