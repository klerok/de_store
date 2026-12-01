import "./App.css";
import Header from "./components/Header";
import Catalog from "./pages/Catalog";
import data from "./data/mockData.json";
import type { Product } from "./types";

function App() {
  const { products, categories, orders } = data.variantA;

  return (
    <>
      <Header />
      <main>
        <Catalog
          products={products as Product[]}
          categories={categories}
          orders={orders}
        />
      </main>
    </>
  );
}

export default App;
