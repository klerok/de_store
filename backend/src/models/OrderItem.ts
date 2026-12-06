import { DataTypes, Model } from "sequelize";
import sequelize from "../db";
import type {
  OrderItem as OrderItemAttributes,
  OrderItemCreation,
} from "../types/models";

class OrderItem extends Model<OrderItemAttributes, OrderItemCreation> {
  declare id: number;
  declare order_id: number;
  declare variant_id: number;
  declare product_id: number;
  declare product_name: string;
  declare manufacturer_name: string;
  declare size: string;
  declare quantity: number;
  declare unit_price: number;
}

OrderItem.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    order_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    variant_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    product_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    manufacturer_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    size: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
    unit_price: {
      type: DataTypes.DECIMAL(10, 2),
      validate: {
        min: 0,
      },
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: "order_items",
    timestamps: false,
  }
);
export default OrderItem;
