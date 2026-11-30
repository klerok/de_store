import styles from "./styles/index.module.css";
import data from "../../data/mockData.json";

export default function Catalog() {
  const { catalogTitle } = data.variantA;
  return (
    <section>
      <div className={styles.container}>
        <h1>{catalogTitle}</h1>
        
      </div>
    </section>
  );
}
