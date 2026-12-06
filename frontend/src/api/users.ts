import type { User } from "../types";
import { apiRequest } from "../services/api";

export async function getUsers(userId: number): Promise<User[]> {
  return apiRequest<User[]>("/users", { userId });
}
