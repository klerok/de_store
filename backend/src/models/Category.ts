import { DataTypes, Model } from "sequelize";
import sequelize from "../db";
import type {
  Category as CategoryAttributes,
  CategoryCreation,
} from "../types/models";

class Category extends Model<CategoryAttributes, CategoryCreation> {
  declare id: number;
  declare name: string;
}

Category.init(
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
  },
  {
    sequelize,
    tableName: "categories",
    timestamps: false,
  }
);
export default Category;
