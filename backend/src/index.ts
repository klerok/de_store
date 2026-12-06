import app from "./app";
import { sequelize } from "./models";

const PORT = process.env.PORT || 3000;

async function main() {
  try {
    await sequelize.authenticate();
    console.log("БД подключена");

    await sequelize.sync({ alter: true });
    console.log("Модели синхронизированы");

    app.listen(PORT, () => {
      console.log(`Сервер запущен на http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Ошибка при запуске сервера:", error);
    process.exit(1);
  }
}

main();
