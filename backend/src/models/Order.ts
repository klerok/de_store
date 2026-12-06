import { DataTypes, Model } from "sequelize";
import sequelize from "../db";
import type {
  Order as OrderAttributes,
  OrderCreation,
  OrderStatus,
} from "../types/models";

class Order extends Model<OrderAttributes, OrderCreation> {
  declare id: number;
  declare user_id: number;
  declare client_full_name: string;
  declare order_date: string;
  declare status: OrderStatus;
}

Order.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    client_full_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    order_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("new", "pending", "completed", "cancelled"),
      allowNull: false,
      defaultValue: "new",
    },
  },
  {
    sequelize,
    tableName: "orders",
    timestamps: false,
  }
);
export default Order;
