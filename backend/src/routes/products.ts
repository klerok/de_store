import { Router } from "express";
import { Op, type WhereOptions } from "sequelize";
import { Product } from "../models";
import { getProductDiscount } from "../utils/discount";

const router = Router();
const LOW = 3;

async function serializeProduct(product: Product) {
  const json = product.toJSON() as any;
  const basePrice = Number(json.base_price);
  const { discountPercent, finalPrice } = await getProductDiscount(
    json.id,
    basePrice
  );
  const variants = (json.variants ?? []).map((v: any) => ({
    id: v.id,
    size: v.size,
    quantity: v.quantity,
  }));
  const totalStock = variants.reduce(
    (sum: number, v: { quantity: number }) => sum + v.quantity,
    0
  );
  const categoryName = json.category?.name ?? "Без категории";

  return {
    id: json.id,
    name: json.name,
    category_id: json.category_id,
    category_name: categoryName,
    categoryName,
    manufacturer_name: json.manufacturer_name,
    composition: json.composition,
    description: json.description,
    base_price: basePrice,
    image: json.image ?? "",
    variants,
    totalStock,
    stockLabel: totalStock > LOW ? "много" : "мало",
    isLowStock: totalStock <= LOW,
    discountPercent,
    discountedPrice: Math.round(finalPrice),
  };
}

// GET /api/products?search=&categoryId=&sort=price_asc|price_desc
router.get("/", async (req, res) => {
  try {
    const search = String(req.query.search ?? "").trim();
    const categoryId = String(req.query.categoryId ?? "").trim();
    const sort = String(req.query.sort ?? "").trim();

    const where: WhereOptions = {};

    if (search) {
      Object.assign(where, {
        [Op.or]: [
          { name: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
          { manufacturer_name: { [Op.iLike]: `%${search}%` } },
        ],
      });
    }

    if (categoryId) {
      Object.assign(where, { category_id: Number(categoryId) });
    }

    const products = await Product.findAll({
      where,
      include: [{ association: "category" }, { association: "variants" }],
      order: [["id", "ASC"]],
    });

    const payload = [];
    for (const product of products) {
      payload.push(await serializeProduct(product));
    }

    if (sort === "price_asc") {
      payload.sort((a, b) => a.discountedPrice - b.discountedPrice);
    } else if (sort === "price_desc") {
      payload.sort((a, b) => b.discountedPrice - a.discountedPrice);
    }

    res.json(payload);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Не удалось загрузить товары" });
  }
});

// GET /api/products/:id
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ association: "category" }, { association: "variants" }],
    });

    if (!product) {
      res.status(404).json({ error: "Товар не найден" });
      return;
    }

    res.json(await serializeProduct(product));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Не удалось загрузить товар" });
  }
});

export default router;
