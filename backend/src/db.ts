import "dotenv/config";
import { Sequelize } from "sequelize";

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Не задана переменная окружения`);
  }
  return value;
}

const sequelize = new Sequelize(
  requiredEnv("DB_NAME"),
  requiredEnv("DB_USER"),
  requiredEnv("DB_PASSWORD"),
  {
    host: requiredEnv("DB_HOST"),
    port: Number(requiredEnv("DB_PORT")),
    dialect: "postgres",
    logging: false,
  }
);

export default sequelize;
