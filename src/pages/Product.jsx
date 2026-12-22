import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Minus, Plus, ShoppingBag, ShieldCheck, Check } from "lucide-react";
import api, { money, imageUrl } from "../api";
import { useShop } from "../context/ShopContext";

export default function Product() {
  const { slug } = useParams();
  const [p, setP] = useState(null);
  const [qty, setQty] = useState(1);
  const [selectedOption, setSelectedOption] = useState("");
  const { add } = useShop();

  useEffect(() => {
    api
      .get(`/products/${slug}`)
      .then((r) => {
        setP(r.data);
        if (r.data.saleType === "weight" && r.data.weightOptions?.length) {
          setSelectedOption(
            (
              r.data.weightOptions.find((item) => item.stock > 0) ||
              r.data.weightOptions[0]
            )._id
          );
        }
      })
      .catch(() => setP(false));
  }, [slug]);

  if (p === null)
    return <div className="wrap loading-page">در حال بارگذاری...</div>;
  if (!p)
    return (
      <div className="wrap empty-state">
        <h2>محصول پیدا نشد</h2>
        <Link to="/products">بازگشت به فروشگاه</Link>
      </div>
    );

  const weighted = p.saleType === "weight";
  const option = weighted
    ? p.weightOptions?.find((item) => item._id === selectedOption)
    : null;
  const availableStock = weighted ? option?.stock || 0 : p.stock;
  const currentPrice = weighted ? option?.price : p.price;

  return (
    <div className="wrap product-detail">
      <div className="breadcrumb">
        <Link to="/">خانه</Link>
        <span>/</span>
        <Link to="/products">فروشگاه</Link>
        <span>/</span>
        {p.name}
      </div>
      <div className="detail-grid">
        <div className="detail-image">
          <img
            src={
              imageUrl(p.image) ||
              "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=1000"
            }
            alt={p.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src =
                "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=1000";
            }}
          />
        </div>
        <div className="detail-content">
          <span className="eyebrow">{p.category?.name || "محصول ابوتراب"}</span>
          <h1>{p.name}</h1>
          <p className="detail-desc">{p.description}</p>

          {weighted && (
            <div className="weight-options">
              <label className="weight-options-title">انتخاب وزن</label>
              <div className="weight-options-grid">
                {p.weightOptions?.map((item) => {
                  const active = selectedOption === item._id;
                  const unavailable = !item.stock;

                  return (
                    <button
                      type="button"
                      key={item._id}
                      className={`weight-option-card ${
                        active ? "active" : ""
                      } ${unavailable ? "unavailable" : ""}`}
                      disabled={unavailable}
                      onClick={() => {
                        setSelectedOption(item._id);
                        setQty(1);
                      }}
                    >
                      {active && (
                        <span className="weight-option-check">
                          <Check size={13} />
                        </span>
                      )}
                      <span className="weight-option-label">
                        {String(item.label).replace(
                          /[0-9]/g,
                          (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]
                        )}
                      </span>{" "}
                      <span className="weight-option-price">
                        {money(item.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="detail-price">
            {currentPrice == null ? "—" : money(currentPrice)}{" "}
            <small>/ {weighted ? option?.label || "وزن" : "هر عدد"}</small>
          </div>
          <div className="stock-line">
            {availableStock > 0 ? "موجود در انبار" : "ناموجود"}
          </div>
          <div className="buy-row">
            <div className="quantity">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))}>
                <Minus size={16} />
              </button>
              <b>{qty.toLocaleString("fa-IR")}</b>
              <button
                onClick={() => setQty((q) => Math.min(availableStock, q + 1))}
                disabled={qty >= availableStock}
              >
                <Plus size={16} />
              </button>
            </div>
            <button
              className="btn btn-primary"
              disabled={!availableStock || (weighted && !option)}
              onClick={() => add(p, qty, option)}
            >
              <ShoppingBag size={18} /> افزودن به سبد خرید
            </button>
          </div>
          <div className="detail-assurance">
            <ShieldCheck /> خرید آسان و بسته‌بندی مطمئن
          </div>
        </div>
      </div>
    </div>
  );
}
