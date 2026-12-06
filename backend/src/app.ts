import express from "express";
import cors from "cors";
import authRouter from "./routes/auth";
import categoriesRouter from "./routes/categories";
import productsRouter from "./routes/products";
import orderRouter from "./routes/order";
import usersRouter from "./routes/users";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/products", productsRouter);
app.use("/api/users", usersRouter);
app.use("/api/orders", orderRouter);

export default app;
