import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, ArrowLeft } from "lucide-react";
import api, { money } from "../api";
import { ProductCard } from "../components/Layout";
export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]),
    [cats, setCats] = useState([]),
    [search, setSearch] = useState(params.get("search") || ""),
    [sort, setSort] = useState("newest"),
    [loading, setLoading] = useState(true);
  const category = params.get("category") || "";
  useEffect(() => {
    api
      .get("/categories")
      .then((r) => setCats(r.data))
      .catch(() => {});
  }, []);
  useEffect(() => {
    setLoading(true);
    api
      .get("/products", {
        params: { category, search: params.get("search") || "", sort },
      })
      .then((r) => setProducts(r.data))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category, params, sort]);
  const submit = (e) => {
    e.preventDefault();
    setParams(search ? { search } : {});
  };
  return (
    <div className="wrap shop-page">
      <div className="breadcrumb">
        <Link to="/">خانه</Link>
        <span>/</span> فروشگاه
      </div>
      <div className="page-title">
        <span className="eyebrow">ویترین ابوتراب</span>
        <h1>محصولات خوش‌طعم</h1>
        <p>انتخاب کن، سفارش بده و از طعم خوب لذت ببر.</p>
      </div>
      <div className="shop-toolbar">
        <form className="search-box" onSubmit={submit}>
          <Search />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="دنبال چی می‌گردی؟"
          />
          <button>جستجو</button>
        </form>
        <label className="sort-select">
          <SlidersHorizontal size={17} />
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">جدیدترین</option>
            <option value="price_asc">ارزان‌ترین</option>
            <option value="price_desc">گران‌ترین</option>
          </select>
        </label>
      </div>
      <div className="shop-layout">
        <aside className="filter-panel">
          <h3>دسته‌بندی‌ها</h3>
          <button
            className={!category ? "active" : ""}
            onClick={() => setParams({})}
          >
            همه محصولات
          </button>
          {cats.map((c) => (
            <button
              key={c._id}
              className={category === c._id ? "active" : ""}
              onClick={() => setParams({ category: c._id })}
            >
              {c.name}
            </button>
          ))}
        </aside>
        <div className="shop-results">
          <div className="results-count">
            {products.length.toLocaleString("fa-IR")} محصول پیدا شد
          </div>
          {loading ? (
            <p>در حال دریافت محصولات...</p>
          ) : products.length ? (
            <div className="product-grid">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span>🍃</span>
              <h3>محصولی پیدا نشد</h3>
              <p>عبارت جستجو یا دسته‌بندی را تغییر بده.</p>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setSearch("");
                  setParams({});
                }}
              >
                نمایش همه محصولات
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
