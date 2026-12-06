import { Router } from "express";
import { User } from "../models";

const router = Router();

router.post("/login", async (req, res) => {
  try {
    const login = String(req.body?.login ?? "").trim();
    if (!login) {
      res.status(400).json({ error: "Укажите логин" });
      return;
    }

    const user = await User.findOne({ where: { login } });
    if (!user) {
      res.status(404).json({ error: "Пользователь не найден" });
      return;
    }

    res.json({
      id: user.id,
      login: user.login,
      full_name: user.full_name,
      role_code: user.role_code,
      role_name: user.role_name,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Ошибка при авторизации" });
  }
});

export default router;
