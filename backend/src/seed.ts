import {
  sequelize,
  Category,
  User,
  Product,
  ProductVariant,
  Order,
  OrderItem,
} from "./models";
import raw from "./data/mockData.json";
import { RoleCode } from "./types/models";

const data = raw.variantA;

async function seed() {
  await sequelize.authenticate();
  await sequelize.sync();

  for (const category of data.categories) {
    await Category.findOrCreate({
      where: { id: category.id },
      defaults: {
        name: category.name,
      },
    });
  }

  for (const user of data.users) {
    await User.findOrCreate({
      where: { id: user.id },
      defaults: {
        login: user.login,
        full_name: user.full_name,
        role_code: user.role_code as RoleCode,
        role_name: user.role_name,
      },
    });
  }

  for (const product of data.products) {
    const { variants, category_name, ...fields } = product;

    await Product.findOrCreate({
      where: {
        id: product.id,
      },
      defaults: {
        ...fields,
        image: product.image ? product.image : null,
      },
    });

    for (const variant of variants) {
      await ProductVariant.findOrCreate({
        where: {
          id: variant.id,
        },
        defaults: {
          product_id: product.id,
          size: variant.size,
          quantity: variant.quantity,
        },
      });
    }
  }

  for (const order of data.orders) {
    const { items, ...orderFields } = order;

    await Order.findOrCreate({
      where: {
        id: order.id,
      },
      defaults: {
        ...orderFields,
        status: "completed",
      },
    });

    for (const item of items) {
      await OrderItem.findOrCreate({
        where: {
          id: item.id,
        },
        defaults: {
          order_id: order.id,
          variant_id: item.variant_id,
          product_id: item.product_id,
          product_name: item.product_name,
          manufacturer_name: item.manufacturer_name,
          size: item.size,
          quantity: item.quantity,
          unit_price: item.unit_price,
        },
      });
    }
  }

  const tables = [
    "categories",
    "users",
    "products",
    "product_variants",
    "orders",
    "order_items",
  ];
  for (const table of tables) {
    await sequelize.query(
      `SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE((SELECT MAX(id) FROM "${table}"), 1), true)`
    );
  }

  console.log("Seed завершен");
  await sequelize.close();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
