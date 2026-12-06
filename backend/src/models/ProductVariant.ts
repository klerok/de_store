import { DataTypes, Model } from "sequelize";
import sequelize from "../db";
import type {
  ProductVariant as ProductVariantAttributes,
  ProductVariantCreation,
} from "../types/models";

class ProductVariant extends Model<
  ProductVariantAttributes,
  ProductVariantCreation
> {
  declare id: number;
  declare product_id: number;
  declare size: string;
  declare quantity: number;
}

ProductVariant.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    product_id: {
      type: DataTypes.INTEGER,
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
        min: 0,
      },
    },
  },
  {
    sequelize,
    tableName: "product_variants",
    timestamps: false,
  }
);
export default ProductVariant;
