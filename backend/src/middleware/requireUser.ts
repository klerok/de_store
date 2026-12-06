import type { Request, Response, NextFunction } from "express";
import { User } from "../models";

export type AuthedRequest = Request & {
  user: InstanceType<typeof User>;
};

export async function requireUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawId = req.header("x-user-id");

    if (!rawId) {
      res.status(401).json({ error: "Нет заголовка x-user-id" });
      return;
    }

    const userId = Number(rawId);
    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(401).json({ error: "Некорректный x-user-id" });
      return;
    }

    const user = await User.findByPk(userId);
    if (!user) {
      res.status(401).json({ error: "Пользователь не найден" });
      return;
    }

    (req as AuthedRequest).user = user;
    next();
  } catch (err) {
    next(err);
  }
}