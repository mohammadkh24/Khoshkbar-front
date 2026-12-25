
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import api, { money } from "../api";
import { useShop } from "../context/ShopContext";

const PAYMENT_IBAN = "IR910600000000100417294062";
const SUPPORT_ID = "abotorab1001";

const defaultPaymentMethods = {
  online: false,
  cashOnDelivery: true,
};

export default function Checkout() {
  const { cart, subtotal, clear } = useShop();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    postalCode: "",
    note: "",
    paymentMethod: "cash_on_delivery",
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const [shippingSettings, setShippingSettings] = useState({
    shippingCost: 75000,
    freeShippingThreshold: 1500000,
  });

  const [paymentMethods, setPaymentMethods] = useState(
    defaultPaymentMethods
  );

  const [settingsLoading, setSettingsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      try {
        const [shippingResponse, paymentResponse] = await Promise.all([
          api.get("/settings/shipping"),
          api.get("/settings/payment-methods"),
        ]);

        if (!active) return;

        const shippingData = shippingResponse.data || {};
        const paymentData = paymentResponse.data?.paymentMethods || {};

        setShippingSettings({
          shippingCost: Number(shippingData.shippingCost) || 0,
          freeShippingThreshold:
            Number(shippingData.freeShippingThreshold) || 0,
        });

        const methods = {
          online: Boolean(paymentData.online),
          cashOnDelivery: Boolean(paymentData.cashOnDelivery),
        };

        setPaymentMethods(methods);

        setForm((previous) => {
          const currentEnabled =
            (previous.paymentMethod === "online" && methods.online) ||
            (previous.paymentMethod === "cash_on_delivery" &&
              methods.cashOnDelivery);

          if (currentEnabled) return previous;

          return {
            ...previous,
            paymentMethod: methods.online
              ? "online"
              : methods.cashOnDelivery
                ? "cash_on_delivery"
                : "",
          };
        });
      } catch (error) {
        console.error("Could not load checkout settings:", error);

        if (active) {
          setError("دریافت تنظیمات فروشگاه انجام نشد. صفحه را دوباره بارگذاری کن.");
        }
      } finally {
        if (active) setSettingsLoading(false);
      }
    };

    loadSettings();

    return () => {
      active = false;
    };
  }, []);

  const shipping =
    subtotal >= shippingSettings.freeShippingThreshold
      ? 0
      : shippingSettings.shippingCost;

  const total = subtotal + shipping;

  const hasPaymentMethod =
    paymentMethods.online || paymentMethods.cashOnDelivery;

  const change = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!hasPaymentMethod) {
      setError("در حال حاضر هیچ روش پرداختی توسط فروشگاه فعال نیست.");
      return;
    }

    if (
      (form.paymentMethod === "online" && !paymentMethods.online) ||
      (form.paymentMethod === "cash_on_delivery" &&
        !paymentMethods.cashOnDelivery)
    ) {
      setError("روش پرداخت انتخاب‌شده در حال حاضر فعال نیست.");
      return;
    }

    setBusy(true);

    try {
      const { data } = await api.post("/orders", {
        customer: {
          name: form.name,
          phone: form.phone,
          address: form.address,
          postalCode: form.postalCode,
        },
        items: cart.map((x) => ({
          productId: x._id,
          variantId: x.variantId || undefined,
          quantity: x.quantity,
        })),
        paymentMethod: form.paymentMethod,
        note: form.note,
      });

      clear();
      setDone(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "ثبت سفارش انجام نشد. دوباره تلاش کن."
      );
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    const isOnlinePayment = done.paymentMethod === "online";

    return (
      <div className="wrap success-state">
        <CheckCircle2 size={48} />

        <h1>سفارشت ثبت شد!</h1>

        <p>
          سفارش تو با شماره <b>{done.orderNumber}</b> ثبت شده.
        </p>

        {isOnlinePayment ? (
          <div className="payment-guide">
            <h3>تکمیل فرایند پرداخت</h3>

            <p>
              لطفاً مبلغ سفارش را به شماره شبای زیر واریز کن و تصویر فیش
              واریزی را برای تأیید سفارش به پشتیبانی ایتا بفرست.
            </p>

            <div className="payment-iban">
              <span>شماره شبا</span>
              <strong dir="ltr">
                IR91 0600 0000 0010 0417 2940 62
              </strong>
            </div>

            <div className="payment-order">
              <span>مبلغ قابل پرداخت</span>
              <strong>{money(done.total)}</strong>
            </div>

            <a
              className="payment-support"
              href={`https://eitaa.com/${SUPPORT_ID}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <b dir="ltr">@{SUPPORT_ID}</b>
              <span>: ارسال فیش به پشتیبانی ایتا</span>
            </a>

            <small className="payment-note">
              لطفاً شماره سفارش را نیز همراه تصویر فیش ارسال کن.
            </small>
          </div>
        ) : (
          <div className="payment-guide">
            <h3>پرداخت هنگام تحویل</h3>

            <p>
              سفارش تو با موفقیت ثبت شد. مبلغ سفارش هنگام تحویل کالا
              پرداخت می‌شود.
            </p>

            <div className="payment-order">
              <span>مبلغ قابل پرداخت هنگام تحویل</span>
              <strong>{money(done.total)}</strong>
            </div>
          </div>
        )}

        <Link className="btn btn-primary" to="/">
          بازگشت به صفحه اصلی
        </Link>
      </div>
    );
  }

  if (!cart.length) {
    return (
      <div className="wrap empty-state">
        <h2>سبد خرید خالی است</h2>
        <Link to="/products">مشاهده محصولات</Link>
      </div>
    );
  }

  return (
    <div className="wrap checkout-page">
      <div className="breadcrumb">
        <Link to="/">خانه</Link>
        <span>/</span>
        <Link to="/cart">سبد خرید</Link>
        <span>/</span> ثبت سفارش
      </div>

      <div className="page-title">
        <span className="eyebrow">فقط یک قدم تا خرید</span>
        <h1>اطلاعات ارسال</h1>
      </div>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={submit}>
          <h3>مشخصات گیرنده</h3>

          <div className="form-grid">
            <label>
              نام و نام خانوادگی *
              <input
                name="name"
                value={form.name}
                onChange={change}
                required
                placeholder="نام گیرنده"
              />
            </label>

            <label>
              شماره موبایل *
              <input
                name="phone"
                value={form.phone}
                onChange={change}
                required
                pattern="09[0-9]{9}"
                placeholder="09123456789"
                dir="ltr"
              />
            </label>

            <label className="span-2">
              آدرس کامل *
              <textarea
                name="address"
                value={form.address}
                onChange={change}
                required
                rows="3"
                placeholder="استان، شهر، خیابان، پلاک و واحد"
              />
            </label>

            <label>
              کد پستی
              <input
                name="postalCode"
                value={form.postalCode}
                onChange={change}
                placeholder="کد پستی ۱۰ رقمی"
                dir="ltr"
              />
            </label>

            <label className="span-2">
              توضیحات سفارش
              <textarea
                name="note"
                value={form.note}
                onChange={change}
                rows="2"
                placeholder="توضیحات تکمیلی (اختیاری)"
              />
            </label>
          </div>

          <h3>روش پرداخت</h3>

          {settingsLoading ? (
            <p>در حال دریافت روش‌های پرداخت...</p>
          ) : !hasPaymentMethod ? (
            <div className="form-error">
              در حال حاضر هیچ روش پرداختی فعال نیست. لطفاً با فروشگاه تماس
              بگیر.
            </div>
          ) : (
            <div className="payment-methods">
              {paymentMethods.online && (
                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="online"
                    checked={form.paymentMethod === "online"}
                    onChange={change}
                  />
                  پرداخت کارت‌به‌کارت
                  <small>
                    واریز مبلغ سفارش و ارسال تصویر فیش برای پشتیبانی
                  </small>
                </label>
              )}

              {paymentMethods.cashOnDelivery && (
                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash_on_delivery"
                    checked={form.paymentMethod === "cash_on_delivery"}
                    onChange={change}
                  />
                  پرداخت هنگام تحویل
                  <small>پرداخت مبلغ سفارش هنگام دریافت کالا</small>
                </label>
              )}
            </div>
          )}

          {error && <div className="form-error">{error}</div>}

          <button
            className="btn btn-primary full-btn"
            disabled={busy || settingsLoading || !hasPaymentMethod}
          >
            {busy ? "در حال ثبت سفارش..." : "ثبت نهایی سفارش"}
            <ArrowLeft />
          </button>
        </form>

        <aside className="summary-card">
          <h3>سفارش شما</h3>

          {cart.map((p) => (
            <div className="checkout-line" key={p.cartKey || p._id}>
              <span>
                {p.name}
                {p.variantLabel ? ` (${p.variantLabel})` : ""} ×{" "}
                {p.quantity.toLocaleString("fa-IR")}
              </span>
              <b>{money(p.price * p.quantity)}</b>
            </div>
          ))}

          <div>
            <span>جمع محصولات</span>
            <b>{money(subtotal)}</b>
          </div>

          <div>
            <span>ارسال</span>
            <b>{shipping ? money(shipping) : "رایگان"}</b>
          </div>

          <div className="summary-total">
            <span>مبلغ نهایی</span>
            <b>{money(total)}</b>
          </div>
        </aside>
      </div>
    </div>
  );
}
