
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, Minus, Plus, ArrowLeft, ShoppingBag } from "lucide-react";
import { useShop } from "../context/ShopContext";
import api, { money, imageUrl } from "../api";

export default function Cart() {
  const { cart, update, remove, subtotal } = useShop();

  const [shippingSettings, setShippingSettings] = useState({
    shippingCost: 75000,
    freeShippingThreshold: 1500000,
  });

  useEffect(() => {
    let active = true;

    api
      .get("/settings/shipping")
      .then(({ data }) => {
        if (active) {
          setShippingSettings({
            shippingCost: Number(data.shippingCost) || 0,
            freeShippingThreshold:
              Number(data.freeShippingThreshold) || 0,
          });
        }
      })
      .catch((error) => {
        console.error("Could not load shipping settings:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  const { shippingCost, freeShippingThreshold } = shippingSettings;

  const shipping =
    subtotal === 0 || subtotal >= freeShippingThreshold
      ? 0
      : shippingCost;

  const remainingForFreeShipping = Math.max(
    0,
    freeShippingThreshold - subtotal
  );

  return (
    <div className="wrap cart-page">
      <div className="breadcrumb">
        <Link to="/">خانه</Link>
        <span>/</span> سبد خرید
      </div>

      <div className="page-title">
        <span className="eyebrow">انتخاب‌های تو</span>
        <h1>سبد خرید</h1>
        <p>یک نگاه آخر به انتخاب‌های خوشمزه‌ات.</p>
      </div>

      {!cart.length ? (
        <div className="empty-state">
          <ShoppingBag size={42} />
          <h2>سبدت هنوز خالیه!</h2>
          <p>وقتشه یه انتخاب خوشمزه داشته باشی.</p>

          <Link to="/products" className="btn btn-primary">
            رفتن به فروشگاه <ArrowLeft />
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map((p) => (
              <div className="cart-item" key={p.cartKey}>
                <img
                  src={
                    imageUrl(p.image) ||
                    "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=800"
                  }
                  alt={p.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src =
                      "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=800";
                  }}
                />

                <div className="cart-item-info">
                  <Link to={`/product/${p.slug}`}>
                    <h3>{p.name}</h3>
                  </Link>

                  <span>
                    {money(p.price)}
                    {p.variantLabel ? ` / ${p.variantLabel}` : " / هر عدد"}
                  </span>

                  <div className="quantity">
                    <button
                      onClick={() => update(p.cartKey, p.quantity - 1)}
                      disabled={p.quantity <= 1}
                    >
                      <Minus size={14} />
                    </button>

                    <b>{p.quantity.toLocaleString("fa-IR")}</b>

                    <button
                      onClick={() => update(p.cartKey, p.quantity + 1)}
                      disabled={p.quantity >= p.stock}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <strong>{money(p.price * p.quantity)}</strong>

                <button
                  className="remove-btn"
                  onClick={() => remove(p.cartKey)}
                  aria-label="حذف"
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </div>

          <aside className="summary-card">
            <h3>خلاصه سفارش</h3>

            <div>
              <span>جمع محصولات</span>
              <b>{money(subtotal)}</b>
            </div>

            <div>
              <span>هزینه ارسال</span>
              <b>{shipping ? money(shipping) : "رایگان"}</b>
            </div>

            <small>
              {remainingForFreeShipping > 0
                ? `با خرید ${money(
                    remainingForFreeShipping
                  )} بیشتر، ارسال رایگان می‌شود.`
                : "هزینه ارسال برای شما رایگان شد."}
            </small>

            <div className="summary-total">
              <span>مبلغ قابل پرداخت</span>
              <b>{money(subtotal + shipping)}</b>
            </div>

            <Link to="/checkout" className="btn btn-primary full-btn">
              ادامه و ثبت سفارش <ArrowLeft />
            </Link>

            <Link to="/products" className="continue-link">
              بازگشت به فروشگاه
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
