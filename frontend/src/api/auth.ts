import type { User } from "../types";
import { apiRequest } from "../services/api";

export async function loginByUsername(login: string): Promise<User> {
  return apiRequest<User>("/auth/login", {
    method: "POST",
    body: { login },
  });
}
