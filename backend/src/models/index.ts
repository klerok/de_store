import sequelize from "../db";
import User from "./User";
import Category from "./Category";
import Product from "./Product";
import ProductVariant from "./ProductVariant";
import Order from "./Order";
import OrderItem from "./OrderItem";

// Category ↔ Product
Category.hasMany(Product, { foreignKey: "category_id", as: "products" });
Product.belongsTo(Category, { foreignKey: "category_id", as: "category" });

// Product ↔ ProductVariant
Product.hasMany(ProductVariant, { foreignKey: "product_id", as: "variants" });
ProductVariant.belongsTo(Product, { foreignKey: "product_id", as: "product" });

// User ↔ Order
User.hasMany(Order, { foreignKey: "user_id", as: "orders" });
Order.belongsTo(User, { foreignKey: "user_id", as: "user" });

// Order ↔ OrderItem
Order.hasMany(OrderItem, { foreignKey: "order_id", as: "items" });
OrderItem.belongsTo(Order, { foreignKey: "order_id", as: "order" });

// OrderItem → Product / ProductVariant (для удобных include)
OrderItem.belongsTo(Product, { foreignKey: "product_id", as: "product" });
OrderItem.belongsTo(ProductVariant, {
  foreignKey: "variant_id",
  as: "variant",
});

export { sequelize, User, Category, Product, ProductVariant, Order, OrderItem };
