import { Router } from "express";
import {
  sequelize,
  Order,
  OrderItem,
  Product,
  ProductVariant,
  User,
} from "../models";
import { requireUser, type AuthedRequest } from "../middleware/requireUser";
import { getProductDiscount } from "../utils/discount";
import type { OrderStatus } from "../types/models";

const router = Router();

router.use(requireUser);

function todayIso(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

async function loadOrder(id: string | number) {
  return Order.findByPk(id, {
    include: [{ association: "user" }, { association: "items" }],
  });
}

router.get("/", async (req, res) => {
  try {
    const { user } = req as unknown as AuthedRequest;
    const where =
      user.role_code === "client" ? { user_id: user.id } : undefined;

    const orders = await Order.findAll({
      where,
      include: [{ association: "user" }, { association: "items" }],
      order: [
        ["order_date", "DESC"],
        ["id", "DESC"],
      ],
    });

    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Не удалось загрузить заказы" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { user } = req as unknown as AuthedRequest;
    const items = Array.isArray(req.body?.items) ? req.body.items : null;

    if (!items || items.length === 0) {
      res.status(400).json({
        error: "Передайте items: [{ productId, variantId, quantity }]",
      });
      return;
    }

    let orderOwner = user;
    const clientUserId = req.body?.clientUserId
      ? Number(req.body.clientUserId)
      : null;

    if (
      clientUserId &&
      (user.role_code === "manager" || user.role_code === "admin")
    ) {
      const client = await User.findByPk(clientUserId);
      if (!client || client.role_code !== "client") {
        res.status(400).json({ error: "Укажите существующего клиента" });
        return;
      }
      orderOwner = client;
    }

    const created = await sequelize.transaction(async (t) => {
      const orderItemsData: Array<{
        variant_id: number;
        product_id: number;
        product_name: string;
        manufacturer_name: string;
        size: string;
        quantity: number;
        unit_price: number;
      }> = [];

      for (const raw of items) {
        const productId = Number(raw.productId ?? raw.product_id);
        const variantId = Number(raw.variantId ?? raw.variant_id);
        const quantity = Number(raw.quantity);

        if (
          !productId ||
          !variantId ||
          !Number.isInteger(quantity) ||
          quantity < 1
        ) {
          throw Object.assign(
            new Error("Некорректные productId / variantId / quantity"),
            {
              status: 400,
            }
          );
        }

        const product = await Product.findByPk(productId, { transaction: t });
        if (!product) {
          throw Object.assign(new Error(`Товар ${productId} не найден`), {
            status: 400,
          });
        }

        const variant = await ProductVariant.findOne({
          where: { id: variantId, product_id: productId },
          transaction: t,
          lock: t.LOCK.UPDATE,
        });

        if (!variant) {
          throw Object.assign(new Error(`Вариант ${variantId} не найден`), {
            status: 400,
          });
        }

        if (variant.quantity < quantity) {
          throw Object.assign(
            new Error(`Недостаточно остатка для размера ${variant.size}`),
            { status: 400 }
          );
        }

        const { finalPrice } = await getProductDiscount(
          product.id,
          Number(product.base_price)
        );

        orderItemsData.push({
          variant_id: variant.id,
          product_id: product.id,
          product_name: product.name,
          manufacturer_name: product.manufacturer_name,
          size: variant.size,
          quantity,
          unit_price: Math.round(finalPrice),
        });

        await variant.update(
          { quantity: variant.quantity - quantity },
          { transaction: t }
        );
      }

      const order = await Order.create(
        {
          user_id: orderOwner.id,
          client_full_name: orderOwner.full_name,
          order_date: todayIso(),
          status: "new",
        },
        { transaction: t }
      );

      for (const row of orderItemsData) {
        await OrderItem.create(
          { ...row, order_id: order.id },
          { transaction: t }
        );
      }

      return order.id;
    });

    const order = await loadOrder(created);
    res.status(201).json(order);
  } catch (err: any) {
    console.error(err);
    const status = err?.status ?? 500;
    res.status(status).json({
      error: status === 500 ? "Не удалось создать заказ" : err.message,
    });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { user } = req as unknown as AuthedRequest;
    const status = String(req.body?.status ?? "") as OrderStatus;
    const allowed: OrderStatus[] = ["new", "pending", "completed", "cancelled"];

    if (!allowed.includes(status)) {
      res
        .status(400)
        .json({ error: "status: new | pending | completed | cancelled" });
      return;
    }

    const order = await Order.findByPk(req.params.id, {
      include: [{ association: "items" }],
    });

    if (!order) {
      res.status(404).json({ error: "Заказ не найден" });
      return;
    }

    if (user.role_code === "client") {
      if (order.user_id !== user.id) {
        res.status(403).json({ error: "Нельзя менять чужой заказ" });
        return;
      }
      if (status !== "cancelled") {
        res.status(403).json({ error: "Клиент может только отменить заказ" });
        return;
      }
    }

    if (order.status === "cancelled" || order.status === "completed") {
      res
        .status(400)
        .json({
          error: "Нельзя изменить статус завершённого или отменённого заказа",
        });
      return;
    }

    if (status === "cancelled") {
      await sequelize.transaction(async (t) => {
        for (const item of (order as any).items ?? []) {
          const variant = await ProductVariant.findByPk(item.variant_id, {
            transaction: t,
            lock: t.LOCK.UPDATE,
          });
          if (variant) {
            await variant.update(
              { quantity: variant.quantity + item.quantity },
              { transaction: t }
            );
          }
        }
        await order.update({ status: "cancelled" }, { transaction: t });
      });
    } else {
      await order.update({ status });
    }

    res.json(await loadOrder(order.id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Не удалось обновить заказ" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { user } = req as unknown as AuthedRequest;

    if (user.role_code !== "admin") {
      res
        .status(403)
        .json({ error: "Удаление доступно только администратору" });
      return;
    }

    const order = await Order.findByPk(req.params.id, {
      include: [{ association: "items" }],
    });

    if (!order) {
      res.status(404).json({ error: "Заказ не найден" });
      return;
    }
    await sequelize.transaction(async (t) => {
      if (order.status !== "cancelled") {
        for (const item of (order as any).items ?? []) {
          const variant = await ProductVariant.findByPk(item.variant_id, {
            transaction: t,
            lock: t.LOCK.UPDATE,
          });
          if (variant) {
            await variant.update(
              { quantity: variant.quantity + item.quantity },
              { transaction: t }
            );
          }
        }
      }
      await OrderItem.destroy({
        where: { order_id: order.id },
        transaction: t,
      });
      await order.destroy({ transaction: t });
    });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Не удалось удалить заказ" });
  }
});
export default router;
