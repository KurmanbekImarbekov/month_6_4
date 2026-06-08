import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import "./product.css";

const PRODUCTS_QUERY_KEY = ["products"];
const STORAGE_KEY = "lesson_4_products";

const initialProducts = [
  {
    id: 1,
    title: "Wireless Keyboard",
    description: "Compact keyboard with quiet keys and long battery life.",
    price: 59,
  },
  {
    id: 2,
    title: "Desk Lamp",
    description: "Adjustable LED lamp with warm and cool light modes.",
    price: 34,
  },
  {
    id: 3,
    title: "Travel Mug",
    description: "Insulated stainless steel mug for coffee and tea.",
    price: 22,
  },
];

const wait = (ms = 350) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const readProducts = () => {
  const savedProducts = localStorage.getItem(STORAGE_KEY);

  if (!savedProducts) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialProducts));
    return initialProducts;
  }

  return JSON.parse(savedProducts);
};

const saveProducts = (products) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
};

const productApi = {
  async getProducts() {
    await wait();
    return readProducts();
  },

  async createProduct(product) {
    await wait();

    const products = readProducts();
    const newProduct = {
      ...product,
      id: Date.now(),
      price: Number(product.price),
    };

    saveProducts([newProduct, ...products]);
    return newProduct;
  },

  async deleteProduct(productId) {
    await wait(250);

    const products = readProducts();
    saveProducts(products.filter((product) => product.id !== productId));
    return productId;
  },
};

function Product() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
  });

  const {
    data: products = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: PRODUCTS_QUERY_KEY,
    queryFn: productApi.getProducts,
  });

  const createProductMutation = useMutation({
    mutationFn: productApi.createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
      setForm({
        title: "",
        description: "",
        price: "",
      });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: productApi.deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
    },
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmedTitle = form.title.trim();
    const trimmedDescription = form.description.trim();
    const price = Number(form.price);

    if (!trimmedTitle || !trimmedDescription || price <= 0) {
      return;
    }

    createProductMutation.mutate({
      title: trimmedTitle,
      description: trimmedDescription,
      price,
    });
  };

  return (
    <main className="product-page">
      <section className="product-header">
        <div>
          <p className="product-eyebrow">React Query</p>
          <h1>Каталог товаров</h1>
        </div>
        <span className="product-count">{products.length} товаров</span>
      </section>

      <section className="product-layout">
        <form className="product-form" onSubmit={handleSubmit}>
          <h2>Добавить товар</h2>

          <label>
            Название
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Например, Smart Watch"
              type="text"
            />
          </label>

          <label>
            Описание
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Короткое описание продукта"
              rows="4"
            />
          </label>

          <label>
            Цена
            <input
              name="price"
              value={form.price}
              onChange={handleChange}
              placeholder="0"
              min="1"
              type="number"
            />
          </label>

          <button
            className="product-submit"
            disabled={createProductMutation.isPending}
            type="submit"
          >
            {createProductMutation.isPending ? "Добавление..." : "Добавить"}
          </button>
        </form>

        <div className="product-content">
          {isLoading && <p className="product-state">Загрузка товаров...</p>}

          {isError && (
            <p className="product-state product-state-error">
              Ошибка загрузки: {error.message}
            </p>
          )}

          {!isLoading && !isError && products.length === 0 && (
            <p className="product-state">Пока нет товаров</p>
          )}

          {!isLoading && !isError && products.length > 0 && (
            <div className="product-grid">
              {products.map((product) => (
                <article className="product-card" key={product.id}>
                  <div>
                    <h2>{product.title}</h2>
                    <p>{product.description}</p>
                  </div>

                  <div className="product-card-footer">
                    <span>${product.price}</span>
                    <button
                      disabled={deleteProductMutation.isPending}
                      onClick={() => deleteProductMutation.mutate(product.id)}
                      type="button"
                    >
                      Удалить
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Product;
