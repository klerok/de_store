import { DataTypes, Model } from "sequelize";
import sequelize from "../db";
import type {
  RoleCode,
  User as UserAttributes,
  UserCreation,
} from "../types/models";

class User extends Model<UserAttributes, UserCreation> {
  declare id: number;
  declare login: string;
  declare full_name: string;
  declare role_code: RoleCode;
  declare role_name: string;
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    login: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    full_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role_code: {
      type: DataTypes.ENUM("client", "manager", "admin"),
      allowNull: false,
    },
    role_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: "users",
    timestamps: false,
  }
);
export default User;
