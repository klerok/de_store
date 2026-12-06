import { Router } from "express";
import { User } from "../models";
import { requireUser, type AuthedRequest } from "../middleware/requireUser";

const router = Router();

router.use(requireUser);

// GET /api/users — менеджер и админ видят список (для оформления заказа на клиента)
router.get("/", async (req, res) => {
  try {
    const { user } = req as unknown as AuthedRequest;

    if (user.role_code !== "manager" && user.role_code !== "admin") {
      res.status(403).json({ error: "Недостаточно прав" });
      return;
    }

    const users = await User.findAll({
      attributes: ["id", "login", "full_name", "role_code", "role_name"],
      order: [["id", "ASC"]],
    });

    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Не удалось загрузить пользователей" });
  }
});

export default router;
