import { Router } from "express";
import { Category } from "../models";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const categories = await Category.findAll({
      order: [["id", "ASC"]],
    });
    res.json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Ошибка при получении категорий" });
  }
});

export default router;
