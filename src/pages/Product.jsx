
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Minus,
  Plus,
  ShoppingBag,
  ShieldCheck,
  Check,
} from "lucide-react";
import api, { money, imageUrl } from "../api";
import { useShop } from "../context/ShopContext";

export default function Product() {
  const { slug } = useParams();

  const [p, setP] = useState(null);
  const [qty, setQty] = useState(1);
  const [selectedOption, setSelectedOption] = useState("");

  const { add } = useShop();

  useEffect(() => {
    let cancelled = false;

    setP(null);
    setSelectedOption("");
    setQty(1);

    api
      .get(`/products/${slug}`)
      .then((r) => {
        if (cancelled) return;

        const product = r.data;
        setP(product);

        if (
          product.saleType === "weight" &&
          product.weightOptions?.length
        ) {
          const firstAvailable =
            product.weightOptions.find(
              (item) => Number(item.stock) > 0
            ) || product.weightOptions[0];

          setSelectedOption(String(firstAvailable._id));
        }
      })
      .catch(() => {
        if (!cancelled) setP(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (p === null) {
    return <div className="wrap loading-page">در حال بارگذاری...</div>;
  }

  if (!p) {
    return (
      <div className="wrap empty-state">
        <h2>محصول پیدا نشد</h2>
        <Link to="/products">بازگشت به فروشگاه</Link>
      </div>
    );
  }

  const weighted = p.saleType === "weight";

  const option = weighted
    ? p.weightOptions?.find(
        (item) => String(item._id) === String(selectedOption)
      )
    : null;

  const availableStock = weighted
    ? Number(option?.stock) || 0
    : Number(p.stock) || 0;

  const basePrice = weighted
    ? Number(option?.price) || 0
    : Number(p.price) || 0;

  const packagingCost = weighted
    ? Number(option?.packagingCost) || 0
    : Number(p.packagingCost) || 0;

  const currentPrice = basePrice + packagingCost;

  // تخفیف فقط برای محصولات دانه‌ای
  const compareAtPrice = Number(p.compareAtPrice) || 0;
  const oldFinalPrice = compareAtPrice + packagingCost;

  const hasDiscount =
    !weighted &&
    compareAtPrice > Number(p.price) &&
    Number(p.price) > 0;

  const discountPercent = hasDiscount
    ? Math.round(
        ((compareAtPrice - Number(p.price)) / compareAtPrice) * 100
      )
    : 0;

  const formatLabel = (value) =>
    String(value).replace(
      /[0-9]/g,
      (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]
    );

  const canAdd =
    availableStock > 0 &&
    (!weighted || Boolean(option)) &&
    qty > 0 &&
    qty <= availableStock;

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
          <span className="eyebrow">
            {p.category?.name || "محصول ابوتراب"}
          </span>

          <h1>{p.name}</h1>

          <p className="detail-desc">{p.description}</p>

          {weighted && (
            <div className="weight-options">
              <label className="weight-options-title">
                انتخاب وزن
              </label>

              <div className="weight-options-grid">
                {p.weightOptions?.map((item) => {
                  const active =
                    String(selectedOption) === String(item._id);

                  const unavailable = Number(item.stock) <= 0;

                  const finalPrice =
                    (Number(item.price) || 0) +
                    (Number(item.packagingCost) || 0);

                  return (
                    <button
                      type="button"
                      key={item._id}
                      className={`weight-option-card ${
                        active ? "active" : ""
                      } ${unavailable ? "unavailable" : ""}`}
                      disabled={unavailable}
                      onClick={() => {
                        setSelectedOption(String(item._id));
                        setQty(1);
                      }}
                    >
                      {active && (
                        <span className="weight-option-check">
                          <Check size={13} />
                        </span>
                      )}

                      <span className="weight-option-label">
                        {formatLabel(item.label)}
                      </span>

                      <span className="weight-option-price">
                        {money(finalPrice)}
                      </span>

                      {unavailable && (
                        <small>ناموجود</small>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="detail-price">
            <div>
              {option || !weighted ? money(currentPrice) : "—"}

              {hasDiscount && (
                <del>{money(oldFinalPrice)}</del>
              )}
            </div>

            <small>
              / {weighted ? option?.label || "وزن" : "هر عدد"}
            </small>

            {hasDiscount && (
              <span className="product-discount-badge">
                {formatLabel(discountPercent)}٪ تخفیف
              </span>
            )}
          </div>

          <div className="stock-line">
            {availableStock > 0 ? "موجود در انبار" : "ناموجود"}
          </div>

          <div className="buy-row">
            <div className="quantity">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
              >
                <Minus size={16} />
              </button>

              <b>{qty.toLocaleString("fa-IR")}</b>

              <button
                type="button"
                onClick={() =>
                  setQty((q) => Math.min(availableStock, q + 1))
                }
                disabled={qty >= availableStock}
              >
                <Plus size={16} />
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={!canAdd}
              onClick={() => add(p, qty, option)}
            >
              <ShoppingBag size={18} />
              افزودن به سبد خرید
            </button>
          </div>

          <div className="detail-assurance">
            <ShieldCheck />
            خرید آسان و بسته‌بندی مطمئن
          </div>
        </div>
      </div>
    </div>
  );
}
