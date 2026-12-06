import { DataTypes, Model } from "sequelize";
import sequelize from "../db";
import type {
  Product as ProductAttributes,
  ProductCreation,
} from "../types/models";

class Product extends Model<ProductAttributes, ProductCreation> {
  declare id: number;
  declare name: string;
  declare category_id: number;
  declare manufacturer_name: string;
  declare composition: string;
  declare description: string;
  declare base_price: number;
  declare image: string;
}

Product.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    category_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    manufacturer_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    composition: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    base_price: {
      type: DataTypes.DECIMAL(10, 2),
      validate: {
        min: 0,
      },
      allowNull: false,
    },
    image: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: "products",
    timestamps: false,
  }
);
export default Product;
