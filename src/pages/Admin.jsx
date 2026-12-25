import { Fragment, useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Tags,
  ClipboardList,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  Store,
  Clock,
  Wallet,
  X,
  Pencil,
  Bell,
  BellRing,
  Volume2,
  VolumeX,
  ShoppingBag,
  Settings,
  CheckCircle2,
} from "lucide-react";
import api, { money, imageUrl } from "../api";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

function playOrderAlert() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const context = new AudioContextClass();
    const now = context.currentTime;

    [660, 880].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, now + index * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.12, now + index * 0.16 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.16 + 0.13);

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now + index * 0.16);
      oscillator.stop(now + index * 0.16 + 0.14);
    });

    window.setTimeout(() => context.close(), 650);
  } catch {
    // Audio is optional.
  }
}

const statusNames = {
  pending: "در انتظار بررسی",
  confirmed: "تأیید شده",
  preparing: "در حال آماده‌سازی",
  shipped: "ارسال شده",
  delivered: "تحویل شده",
  cancelled: "لغو شده",
};

const paymentMethodNames = {
  online: "پرداخت آنلاین (کارت‌به‌کارت)",
  cash_on_delivery: "پرداخت درب منزل",
};

const paymentStatusNames = {
  pending: "در انتظار تأیید پرداخت",
  unpaid: "پرداخت نشده",
  paid: "پرداخت تأیید شده",
  failed: "پرداخت ناموفق",
};

const getPaymentStatus = (order) =>
  order.paymentStatus ||
  (order.paymentMethod === "cash_on_delivery" ? "unpaid" : "pending");

export function AdminLogin() {
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const { data } = await api.post("/admin/login", { email, password });
      localStorage.setItem("daneh_admin_token", data.token);
      nav("/admin");
    } catch (err) {
      setError(err.response?.data?.message || "ورود ناموفق بود.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-login-page">
      <form className="admin-login-card" onSubmit={submit}>
        <div className="admin-logo">
          <Store size={25} />
        </div>

        <span className="eyebrow">ABOTORAB ADMIN</span>
        <h1>خوش برگشتی!</h1>
        <p>برای مدیریت فروشگاه وارد شو.</p>

        <label>
          ایمیل
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            dir="ltr"
          />
        </label>

        <label>
          رمز عبور
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            dir="ltr"
          />
        </label>

        {error && <div className="form-error">{error}</div>}

        <button className="btn btn-primary full-btn" disabled={busy}>
          {busy ? "در حال ورود..." : "ورود به پنل مدیریت"}
        </button>

        <Link to="/" className="continue-link">
          بازگشت به فروشگاه
        </Link>
      </form>
    </div>
  );
}

export function Admin() {
  const [tab, setTab] = useState("dashboard");
  const [stats, setStats] = useState({});
  const [products, setProducts] = useState([]);
  const [cats, setCats] = useState([]);
  const [orders, setOrders] = useState([]);

  const [storeSettings, setStoreSettings] = useState({
    shippingCost: "75000",
    freeShippingThreshold: "1500000",
    paymentMethods: {
      online: true,
      cashOnDelivery: false,
    },
  });

  const [settingsSaving, setSettingsSaving] = useState(false);
  const [productModal, setProductModal] = useState(false);
  const [categoryModal, setCategoryModal] = useState(false);
  const [productEdit, setProductEdit] = useState(null);
  const [categoryEdit, setCategoryEdit] = useState(null);

  const [productForm, setProductForm] = useState({
    name: "",
    slug: "",
    description: "",
    saleType: "piece",
    price: "",
    packagingCost: "0",
    weightOptions: [],
    compareAtPrice: "",
    image: "",
    category: "",
    stock: 20,
    featured: false,
    active: true,
  });

  const [categoryForm, setCategoryForm] = useState({
    name: "",
    slug: "",
    description: "",
    image: "",
  });

  const [productPreview, setProductPreview] = useState("");
  const [categoryPreview, setCategoryPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [newOrderQueue, setNewOrderQueue] = useState([]);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(
    () => localStorage.getItem("abotorab_order_sound") !== "off"
  );

  const nav = useNavigate();

  const load = async () => {
    try {
      const [s, p, c, o, settings] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/products"),
        api.get("/admin/categories"),
        api.get("/admin/orders"),
        api.get("/admin/settings"),
      ]);

      setStats(s.data);
      setProducts(p.data);
      setCats(c.data);
      setOrders(o.data);

      setStoreSettings({
        shippingCost: String(settings.data.shippingCost ?? 75000),
        freeShippingThreshold: String(
          settings.data.freeShippingThreshold ?? 1500000
        ),
        paymentMethods: {
          online: settings.data.paymentMethods?.online ?? true,
          cashOnDelivery: settings.data.paymentMethods?.cashOnDelivery ?? false,
        },
      });
    } catch (e) {
      if (e.response?.status === 401) {
        localStorage.removeItem("daneh_admin_token");
        nav("/admin/login");
      }
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;

    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => registration.pushManager.getSubscription())
      .then((subscription) => setPushEnabled(Boolean(subscription)))
      .catch((error) => console.warn("Service worker registration:", error));
  }, []);

  const enablePushNotifications = async () => {
    if (
      !("serviceWorker" in navigator) ||
      !("PushManager" in window) ||
      !("Notification" in window)
    ) {
      setMessage("این مرورگر از اعلان‌های وب پشتیبانی نمی‌کند.");
      return;
    }

    setPushBusy(true);

    try {
      const permission = await Notification.requestPermission();

      if (permission !== "granted") {
        setMessage("اجازه نمایش اعلان را در تنظیمات مرورگر فعال کن.");
        return;
      }

      const registration = await navigator.serviceWorker.register("/sw.js");
      const { data } = await api.get("/admin/push/vapid-public");

      let subscription = await registration.pushManager.getSubscription();

      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(data.publicKey),
        });
      }

      await api.post("/admin/push/subscribe", subscription.toJSON());

      setPushEnabled(true);
      setMessage("اعلان سفارش جدید روی این دستگاه فعال شد.");
    } catch (error) {
      setMessage(error.response?.data?.message || "فعال‌سازی اعلان انجام نشد.");
    } finally {
      setPushBusy(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("daneh_admin_token");
    if (!token) return undefined;

    const controller = new AbortController();

    const apiBase = (
      import.meta.env.VITE_API_URL || "http://localhost:5000/api"
    ).replace(/\/$/, "");

    const streamUrl = `${apiBase}/admin/events`;

    const connectStream = async () => {
      try {
        const response = await fetch(streamUrl, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          throw new Error("اتصال اعلان‌ها برقرار نشد.");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (!controller.signal.aborted) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          const blocks = buffer.split(/\r?\n\r?\n/);
          buffer = blocks.pop() || "";

          for (const block of blocks) {
            const eventName = block.match(/^event:\s*(.+)$/m)?.[1]?.trim();
            const dataLine = block.match(/^data:\s*(.+)$/m)?.[1];

            if (eventName !== "order:new" || !dataLine) continue;

            try {
              const order = JSON.parse(dataLine);

              setNewOrderQueue((queue) => [...queue, order]);
              load();

              if (soundEnabled) playOrderAlert();
            } catch (error) {
              console.warn("Invalid order notification payload:", error);
            }
          }
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.warn("Order notification stream:", error.message);
        }
      }
    };

    connectStream();

    return () => controller.abort();
  }, [soundEnabled]);

  const openProduct = (product) => {
    setProductEdit(product || null);

    setProductForm(
      product
        ? {
            ...product,
            category: product.category?._id || product.category,
            saleType: product.saleType || "piece",
            price: String(product.price ?? ""),
            packagingCost: String(product.packagingCost ?? 0),
            weightOptions: (product.weightOptions || []).map((option) => ({
              ...option,
              price: String(option.price ?? ""),
              stock: String(option.stock ?? 0),
              packagingCost: String(option.packagingCost ?? 0),
            })),
            compareAtPrice: product.compareAtPrice || 0,
          }
        : {
            name: "",
            slug: "",
            description: "",
            saleType: "piece",
            price: "",
            packagingCost: "0",
            weightOptions: [],
            compareAtPrice: "",
            image: "",
            category: cats[0]?._id || "",
            stock: 20,
            featured: false,
            active: true,
          }
    );

    setProductPreview(imageUrl(product?.image) || "");
    setMessage("");
    setProductModal(true);
  };

  const openCategory = (category) => {
    setCategoryEdit(category || null);

    setCategoryForm(
      category
        ? {
            name: category.name || "",
            slug: category.slug || "",
            description: category.description || "",
            image: category.image || "",
          }
        : { name: "", slug: "", description: "", image: "" }
    );

    setCategoryPreview(imageUrl(category?.image) || "");
    setMessage("");
    setCategoryModal(true);
  };

  const uploadImage = async (file, kind) => {
    if (!file) return;

    if (
      !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
        file.type
      )
    ) {
      setMessage("فرمت تصویر باید JPG، PNG، WEBP یا GIF باشد.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("حجم تصویر نباید بیشتر از ۵ مگابایت باشد.");
      return;
    }

    const body = new FormData();
    body.append("image", file);

    setUploading(true);
    setMessage("");

    try {
      const endpoint =
        kind === "category" ? "/admin/upload/category" : "/admin/upload";

      const { data } = await api.post(endpoint, body);

      if (kind === "category") {
        setCategoryForm((current) => ({ ...current, image: data.url }));
        setCategoryPreview(imageUrl(data.url));
      } else {
        setProductForm((current) => ({ ...current, image: data.url }));
        setProductPreview(imageUrl(data.url));
      }
    } catch (e) {
      setMessage(e.response?.data?.message || "آپلود تصویر انجام نشد.");
    } finally {
      setUploading(false);
    }
  };

  const saveProduct = async (e) => {
    e.preventDefault();

    if (
      productForm.saleType === "weight" &&
      (!productForm.weightOptions?.length ||
        productForm.weightOptions.some(
          (option) =>
            !option.label.trim() || option.price === "" || option.stock === ""
        ))
    ) {
      setMessage(
        "برای محصول وزنی، حداقل یک گزینه وزن با قیمت و موجودی کامل وارد کن."
      );
      return;
    }

    try {
      const payload = {
        ...productForm,

        price:
          productForm.saleType === "weight"
            ? Math.min(
                ...productForm.weightOptions.map((option) =>
                  Number(option.price)
                )
              )
            : Number(productForm.price),

        packagingCost:
          productForm.saleType === "piece"
            ? Number(productForm.packagingCost) || 0
            : 0,

        saleType: productForm.saleType,

        weightOptions:
          productForm.saleType === "weight"
            ? productForm.weightOptions.map((option) => ({
                ...option,
                price: Number(option.price),
                stock: Number(option.stock),
                packagingCost: Number(option.packagingCost) || 0,
              }))
            : [],

        compareAtPrice: Number(productForm.compareAtPrice) || 0,
        stock: Number(productForm.stock),
      };

      if (productEdit) {
        await api.put(`/admin/products/${productEdit._id}`, payload);
      } else {
        await api.post("/admin/products", payload);
      }

      setProductModal(false);
      setMessage("محصول ذخیره شد.");
      load();
    } catch (e) {
      setMessage(e.response?.data?.message || "ذخیره محصول انجام نشد.");
    }
  };

  const saveCategory = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        name: categoryForm.name.trim(),
        slug: categoryForm.slug.trim().toLowerCase(),
        description: categoryForm.description.trim(),
        image: categoryForm.image,
      };

      if (categoryEdit) {
        await api.put(`/admin/categories/${categoryEdit._id}`, payload);
      } else {
        await api.post("/admin/categories", payload);
      }

      setCategoryModal(false);
      setMessage("دسته‌بندی ذخیره شد.");
      await load();
    } catch (e) {
      setMessage(e.response?.data?.message || "ذخیره دسته‌بندی انجام نشد.");
    }
  };

  const deleteProduct = async (id) => {
    if (!confirm("از حذف این محصول مطمئنی؟")) return;

    try {
      await api.delete(`/admin/products/${id}`);
      load();
    } catch (e) {
      setMessage(e.response?.data?.message || "حذف محصول انجام نشد.");
    }
  };

  const deleteCategory = async (id) => {
    if (!confirm("این دسته‌بندی حذف شود؟")) return;

    try {
      await api.delete(`/admin/categories/${id}`);
      await load();
    } catch (e) {
      setMessage(e.response?.data?.message || "حذف دسته‌بندی انجام نشد.");
    }
  };

  const saveStoreSettings = async (event) => {
    event.preventDefault();
    setSettingsSaving(true);
    setMessage("");

    try {
      const shippingCost = Number(storeSettings.shippingCost);
      const freeShippingThreshold = Number(storeSettings.freeShippingThreshold);

      if (
        !Number.isFinite(shippingCost) ||
        shippingCost < 0 ||
        !Number.isFinite(freeShippingThreshold) ||
        freeShippingThreshold < 0
      ) {
        setMessage("مقادیر هزینه ارسال باید عددی معتبر و صفر یا بیشتر باشند.");
        return;
      }

      if (
        !storeSettings.paymentMethods.online &&
        !storeSettings.paymentMethods.cashOnDelivery
      ) {
        setMessage("حداقل یکی از روش‌های پرداخت باید فعال باشد.");
        return;
      }

      const { data } = await api.put("/admin/settings", {
        shippingCost,
        freeShippingThreshold,
        paymentMethods: storeSettings.paymentMethods,
      });

      setStoreSettings({
        shippingCost: String(data.settings.shippingCost),
        freeShippingThreshold: String(data.settings.freeShippingThreshold),
        paymentMethods: {
          online: data.settings.paymentMethods?.online ?? true,
          cashOnDelivery: data.settings.paymentMethods?.cashOnDelivery ?? false,
        },
      });

      setMessage(data.message || "تنظیمات فروشگاه ذخیره شد.");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "ذخیره تنظیمات فروشگاه انجام نشد."
      );
    } finally {
      setSettingsSaving(false);
    }
  };

  const changeStatus = async (id, status) => {
    try {
      await api.patch(`/admin/orders/${id}/status`, { status });
      setMessage("وضعیت سفارش به‌روزرسانی شد.");
      await load();
    } catch (e) {
      setMessage(e.response?.data?.message || "تغییر وضعیت انجام نشد.");
    }
  };

  const changePaymentStatus = async (id, paymentStatus) => {
    if (
      paymentStatus === "paid" &&
      !confirm("آیا رسید پرداخت این سفارش را بررسی و پرداخت را تأیید کرده‌ای؟")
    ) {
      return;
    }

    try {
      await api.patch(`/admin/orders/${id}/payment`, {
        paymentStatus,
      });

      setMessage("وضعیت پرداخت سفارش به‌روزرسانی شد.");
      await load();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "تغییر وضعیت پرداخت انجام نشد."
      );
    }
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="brand admin-brand">
          <span className="brand-mark">
            <Store />
          </span>
          <span>
            ابوتراب<small>مدیریت فروشگاه</small>
          </span>
        </Link>

        <div className="admin-nav">
          {[
            ["dashboard", LayoutDashboard, "داشبورد"],
            ["products", Package, "محصولات"],
            ["categories", Tags, "دسته‌بندی‌ها"],
            ["orders", ClipboardList, "سفارش‌ها"],
            ["settings", Settings, "تنظیمات فروشگاه"],
          ].map(([id, Icon, label]) => (
            <button
              key={id}
              className={tab === id ? "selected" : ""}
              onClick={() => setTab(id)}
            >
              <Icon size={19} />
              {label}
            </button>
          ))}
        </div>

        <button
          className="logout-btn"
          onClick={() => {
            localStorage.removeItem("daneh_admin_token");
            nav("/admin/login");
          }}
        >
          <LogOut size={18} /> خروج از پنل
        </button>
      </aside>

      <main className="admin-main">
        <div className="admin-top">
          <div>
            <span className="eyebrow">مدیریت فروشگاه ابوتراب</span>
            <h1>
              {
                {
                  dashboard: "داشبورد",
                  products: "مدیریت محصولات",
                  categories: "دسته‌بندی‌ها",
                  orders: "سفارش‌ها",
                  settings: "تنظیمات فروشگاه",
                }[tab]
              }
            </h1>
          </div>

          <div className="admin-top-actions">
            <button
              className="order-sound-toggle"
              onClick={enablePushNotifications}
              disabled={pushBusy || pushEnabled}
              title={
                pushEnabled
                  ? "اعلان گوشی فعال است"
                  : "فعال‌سازی اعلان سفارش روی گوشی"
              }
              aria-label="فعال‌سازی اعلان سفارش روی گوشی"
            >
              <BellRing size={17} />
            </button>

            {newOrderQueue.length > 0 && (
              <button
                className="order-notification-count"
                onClick={() => setNewOrderQueue((queue) => queue.slice(1))}
              >
                <Bell size={15} />{" "}
                {newOrderQueue.length.toLocaleString("fa-IR")} سفارش جدید
              </button>
            )}

            <button
              className="order-sound-toggle"
              onClick={() =>
                setSoundEnabled((value) => {
                  localStorage.setItem(
                    "abotorab_order_sound",
                    value ? "off" : "on"
                  );
                  return !value;
                })
              }
              title={soundEnabled ? "قطع صدای اعلان" : "فعال‌کردن صدای اعلان"}
            >
              {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>

            <Link to="/" className="view-store">
              مشاهده فروشگاه ↗
            </Link>
          </div>
        </div>

        {message && (
          <div className="admin-message">
            {message}
            <button onClick={() => setMessage("")}>
              <X size={15} />
            </button>
          </div>
        )}

        {tab === "dashboard" && (
          <>
            <div className="stat-grid">
              <div className="stat-card">
                <span>
                  <Package />
                </span>
                <small>کل محصولات</small>
                <strong>{(stats.products || 0).toLocaleString("fa-IR")}</strong>
              </div>

              <div className="stat-card">
                <span>
                  <ClipboardList />
                </span>
                <small>کل سفارش‌ها</small>
                <strong>{(stats.orders || 0).toLocaleString("fa-IR")}</strong>
              </div>

              <div className="stat-card">
                <span>
                  <Clock />
                </span>
                <small>سفارش‌های جدید</small>
                <strong>{(stats.pending || 0).toLocaleString("fa-IR")}</strong>
              </div>

              <div className="stat-card">
                <span>
                  <Wallet />
                </span>
                <small>مجموع فروش ثبت‌شده</small>
                <strong>{money(stats.revenue)}</strong>
              </div>
            </div>

            <section className="admin-panel">
              <div className="panel-heading">
                <h3>آخرین سفارش‌ها</h3>
                <button onClick={() => setTab("orders")}>مشاهده همه</button>
              </div>

              <OrdersTable
                orders={orders.slice(0, 5)}
                changeStatus={changeStatus}
                changePaymentStatus={changePaymentStatus}
              />
            </section>
          </>
        )}

        {tab === "products" && (
          <section className="admin-panel">
            <div className="panel-heading">
              <h3>محصولات فروشگاه ({products.length})</h3>
              <button className="btn btn-primary" onClick={() => openProduct()}>
                <Plus size={17} /> محصول جدید
              </button>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>محصول</th>
                    <th>دسته‌بندی</th>
                    <th>قیمت</th>
                    <th>موجودی</th>
                    <th>وضعیت</th>
                    <th>عملیات</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <div className="table-product">
                          <img
                            src={imageUrl(p.image)}
                            alt={p.name}
                            loading="lazy"
                          />
                          <b>{p.name}</b>
                        </div>
                      </td>

                      <td>{p.category?.name}</td>

                      <td>
                        {p.saleType === "weight"
                          ? (p.weightOptions || []).length
                            ? `از ${money(
                                Math.min(
                                  ...p.weightOptions.map(
                                    (o) =>
                                      Number(o.price || 0) +
                                      Number(o.packagingCost || 0)
                                  )
                                )
                              )}`
                            : "بدون گزینه وزن"
                          : money(
                              Number(p.price || 0) +
                                Number(p.packagingCost || 0)
                            )}
                      </td>

                      <td>
                        {p.saleType === "weight"
                          ? (p.weightOptions || [])
                              .reduce(
                                (sum, option) =>
                                  sum + Number(option.stock || 0),
                                0
                              )
                              .toLocaleString("fa-IR")
                          : Number(p.stock || 0).toLocaleString("fa-IR")}
                      </td>

                      <td>
                        <span
                          className={`status-pill ${
                            p.active ? "green" : "gray"
                          }`}
                        >
                          {p.active ? "فعال" : "غیرفعال"}
                        </span>
                      </td>

                      <td>
                        <div className="table-actions">
                          <button onClick={() => openProduct(p)}>
                            <Edit3 size={16} />
                          </button>
                          <button onClick={() => deleteProduct(p._id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === "categories" && (
          <section className="admin-panel">
            <div className="panel-heading">
              <h3>دسته‌بندی‌ها ({cats.length})</h3>
              <button
                className="btn btn-primary"
                onClick={() => openCategory()}
              >
                <Plus size={17} /> دسته‌بندی جدید
              </button>
            </div>

            <div className="category-admin-list">
              {cats.map((c) => (
                <div key={c._id} className="category-admin-row">
                  <img
                    src={imageUrl(c.image)}
                    alt={c.name}
                    onError={(e) => {
                      e.currentTarget.style.visibility = "hidden";
                    }}
                  />

                  <span className="category-admin-name">
                    <b>{c.name}</b>
                    <small>{c.slug}</small>
                  </span>

                  <div className="table-actions">
                    <button
                      aria-label="ویرایش دسته‌بندی"
                      onClick={() => openCategory(c)}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      aria-label="حذف دسته‌بندی"
                      onClick={() => deleteCategory(c._id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}

              {!cats.length && (
                <p className="table-empty">هنوز دسته‌بندی‌ای ثبت نشده است.</p>
              )}
            </div>
          </section>
        )}

        {tab === "orders" && (
          <section className="admin-panel">
            <div className="panel-heading">
              <h3>مدیریت سفارش‌ها ({orders.length})</h3>
            </div>

            <OrdersTable
              orders={orders}
              changeStatus={changeStatus}
              changePaymentStatus={changePaymentStatus}
            />
          </section>
        )}

        {tab === "settings" && (
          <section className="admin-panel">
            <div className="panel-heading">
              <h3>تنظیمات فروشگاه</h3>
            </div>

            <form onSubmit={saveStoreSettings}>
              <h4>تنظیمات هزینه ارسال</h4>

              <div className="form-grid">
                <label>
                  هزینه ارسال (تومان)
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    required
                    value={storeSettings.shippingCost}
                    onChange={(event) =>
                      setStoreSettings((current) => ({
                        ...current,
                        shippingCost: event.target.value,
                      }))
                    }
                    placeholder="مثلاً ۷۵۰۰۰"
                  />
                </label>

                <label>
                  حداقل مبلغ خرید برای ارسال رایگان (تومان)
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    required
                    value={storeSettings.freeShippingThreshold}
                    onChange={(event) =>
                      setStoreSettings((current) => ({
                        ...current,
                        freeShippingThreshold: event.target.value,
                      }))
                    }
                    placeholder="مثلاً ۱۵۰۰۰۰۰"
                  />
                </label>
              </div>

              <p className="form-hint">
                اگر مبلغ سبد خرید به حداقل تعیین‌شده برسد، هزینه ارسال رایگان
                محاسبه می‌شود. برای رایگان بودن ارسال همه سفارش‌ها، حداقل مبلغ
                را روی صفر قرار بده.
              </p>

              <div
                style={{
                  marginTop: 32,
                  paddingTop: 24,
                  borderTop: "1px solid var(--border, #e5e5e5)",
                }}
              >
                <h4>روش‌های پرداخت</h4>

                <p className="form-hint">
                  مشخص کن مشتریان هنگام ثبت سفارش از کدام روش‌های پرداخت بتوانند
                  استفاده کنند.
                </p>

                <div style={{ display: "grid", gap: 16, marginTop: 20 }}>
                  <label
                    className="check-label"
                    style={{
                      padding: 16,
                      border: "1px solid var(--border, #e5e5e5)",
                      borderRadius: 12,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={storeSettings.paymentMethods.online}
                      onChange={(event) =>
                        setStoreSettings((current) => ({
                          ...current,
                          paymentMethods: {
                            ...current.paymentMethods,
                            online: event.target.checked,
                          },
                        }))
                      }
                    />

                    <span>
                      <b>پرداخت آنلاین (کارت‌به‌کارت)</b>
                      <small className="cell-sub">
                        مشتری مبلغ سفارش را کارت‌به‌کارت می‌کند و رسید را برای
                        پشتیبانی ارسال می‌کند.
                      </small>
                    </span>
                  </label>

                  <label
                    className="check-label"
                    style={{
                      padding: 16,
                      border: "1px solid var(--border, #e5e5e5)",
                      borderRadius: 12,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={storeSettings.paymentMethods.cashOnDelivery}
                      onChange={(event) =>
                        setStoreSettings((current) => ({
                          ...current,
                          paymentMethods: {
                            ...current.paymentMethods,
                            cashOnDelivery: event.target.checked,
                          },
                        }))
                      }
                    />

                    <span>
                      <b>پرداخت درب منزل</b>
                      <small className="cell-sub">
                        مشتری مبلغ سفارش را هنگام تحویل پرداخت می‌کند.
                      </small>
                    </span>
                  </label>
                </div>

                <p className="form-hint">
                  حداقل یکی از روش‌های پرداخت باید فعال باشد.
                </p>
              </div>

              <button
                className="btn btn-primary"
                type="submit"
                disabled={settingsSaving}
                style={{ marginTop: 24 }}
              >
                {settingsSaving ? "در حال ذخیره..." : "ذخیره تنظیمات"}
              </button>
            </form>
          </section>
        )}

        {productModal && (
          <div
            className="modal-backdrop"
            onClick={() => !uploading && setProductModal(false)}
          >
            <form
              className="product-modal"
              onClick={(e) => e.stopPropagation()}
              onSubmit={saveProduct}
            >
              <div className="panel-heading">
                <h3>{productEdit ? "ویرایش محصول" : "افزودن محصول"}</h3>
                <button type="button" onClick={() => setProductModal(false)}>
                  <X />
                </button>
              </div>

              <div className="form-grid">
                <label>
                  نام محصول
                  <input
                    required
                    value={productForm.name}
                    onChange={(e) =>
                      setProductForm({ ...productForm, name: e.target.value })
                    }
                  />
                </label>

                <label>
                  شناسه انگلیسی
                  <input
                    required
                    dir="ltr"
                    value={productForm.slug}
                    onChange={(e) =>
                      setProductForm({ ...productForm, slug: e.target.value })
                    }
                  />
                </label>

                <label>
                  نوع فروش
                  <select
                    value={productForm.saleType || "piece"}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        saleType: e.target.value,
                      })
                    }
                  >
                    <option value="piece">دانه‌ای</option>
                    <option value="weight">وزنی (گرمی/کیلویی)</option>
                  </select>
                </label>

                {productForm.saleType === "weight" ? (
                  <div className="span-2">
                    <div className="panel-heading">
                      <b>وزن‌ها و قیمت‌ها</b>

                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() =>
                          setProductForm({
                            ...productForm,
                            weightOptions: [
                              ...(productForm.weightOptions || []),
                              {
                                label: "",
                                price: "",
                                stock: "0",
                                packagingCost: "0",
                              },
                            ],
                          })
                        }
                      >
                        <Plus size={15} /> افزودن وزن
                      </button>
                    </div>

                    {(productForm.weightOptions || []).map((option, index) => (
                      <div className="form-grid" key={index}>
                        <label>
                          عنوان وزن
                          <input
                            required
                            placeholder="مثلاً ۲۴۰ گرم"
                            value={option.label}
                            onChange={(e) =>
                              setProductForm({
                                ...productForm,
                                weightOptions: productForm.weightOptions.map(
                                  (v, i) =>
                                    i === index
                                      ? { ...v, label: e.target.value }
                                      : v
                                ),
                              })
                            }
                          />
                        </label>

                        <label>
                          قیمت (تومان)
                          <input
                            required
                            type="number"
                            min="0"
                            value={option.price}
                            onChange={(e) =>
                              setProductForm({
                                ...productForm,
                                weightOptions: productForm.weightOptions.map(
                                  (v, i) =>
                                    i === index
                                      ? { ...v, price: e.target.value }
                                      : v
                                ),
                              })
                            }
                          />
                        </label>

                        <label>
                          هزینه بسته‌بندی (تومان)
                          <input
                            type="number"
                            min="0"
                            value={option.packagingCost ?? "0"}
                            onChange={(e) =>
                              setProductForm({
                                ...productForm,
                                weightOptions: productForm.weightOptions.map(
                                  (v, i) =>
                                    i === index
                                      ? {
                                          ...v,
                                          packagingCost: e.target.value,
                                        }
                                      : v
                                ),
                              })
                            }
                            placeholder="مثلاً ۲۰۰۰"
                          />
                        </label>

                        <label>
                          موجودی این وزن
                          <input
                            required
                            type="number"
                            min="0"
                            value={option.stock}
                            onChange={(e) =>
                              setProductForm({
                                ...productForm,
                                weightOptions: productForm.weightOptions.map(
                                  (v, i) =>
                                    i === index
                                      ? { ...v, stock: e.target.value }
                                      : v
                                ),
                              })
                            }
                          />
                        </label>

                        <button
                          type="button"
                          className="remove-btn"
                          onClick={() =>
                            setProductForm({
                              ...productForm,
                              weightOptions: productForm.weightOptions.filter(
                                (_, i) => i !== index
                              ),
                            })
                          }
                        >
                          حذف وزن
                        </button>
                      </div>
                    ))}

                    {!productForm.weightOptions?.length && (
                      <small>برای این محصول حداقل یک وزن اضافه کن.</small>
                    )}
                  </div>
                ) : (
                  <>
                    <label>
                      قیمت هر عدد (تومان)
                      <input
                        type="number"
                        min="0"
                        required
                        value={productForm.price}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            price: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      هزینه بسته‌بندی (تومان)
                      <input
                        type="number"
                        min="0"
                        value={productForm.packagingCost}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            packagingCost: e.target.value,
                          })
                        }
                        placeholder="مثلاً ۳۰۰۰"
                      />
                      <small>
                        این مبلغ به قیمت محصول اضافه می‌شود و جداگانه به مشتری
                        نمایش داده نمی‌شود.
                      </small>
                    </label>
                  </>
                )}

                <label>
                  قیمت قبل از تخفیف
                  <input
                    type="number"
                    min="0"
                    value={productForm.compareAtPrice}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        compareAtPrice: e.target.value,
                      })
                    }
                  />
                </label>

                {productForm.saleType !== "weight" && (
                  <label>
                    موجودی
                    <input
                      type="number"
                      min="0"
                      value={productForm.stock}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          stock: e.target.value,
                        })
                      }
                    />
                  </label>
                )}

                <label>
                  دسته‌بندی
                  <select
                    required
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        category: e.target.value,
                      })
                    }
                  >
                    <option value="">انتخاب دسته</option>
                    {cats.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="span-2 image-upload-field">
                  <label>تصویر محصول</label>

                  <ImagePicker
                    id="product-image-picker"
                    preview={productPreview}
                    uploading={uploading}
                    onSelect={(file) => uploadImage(file, "product")}
                    title="انتخاب تصویر محصول"
                  />

                  <input
                    className="image-url-fallback"
                    dir="ltr"
                    placeholder="یا آدرس تصویر را وارد کنید"
                    value={productForm.image}
                    onChange={(e) => {
                      setProductForm({
                        ...productForm,
                        image: e.target.value,
                      });
                      setProductPreview(imageUrl(e.target.value));
                    }}
                  />
                </div>

                <label className="span-2">
                  توضیحات
                  <textarea
                    rows="3"
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        description: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={!!productForm.featured}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        featured: e.target.checked,
                      })
                    }
                  />{" "}
                  محصول ویژه
                </label>

                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={!!productForm.active}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        active: e.target.checked,
                      })
                    }
                  />{" "}
                  فعال در فروشگاه
                </label>
              </div>

              <button className="btn btn-primary full-btn" disabled={uploading}>
                {uploading ? "در حال آپلود تصویر…" : "ذخیره محصول"}
              </button>
            </form>
          </div>
        )}

        {categoryModal && (
          <div
            className="modal-backdrop"
            onClick={() => !uploading && setCategoryModal(false)}
          >
            <form
              className="product-modal category-modal"
              onClick={(e) => e.stopPropagation()}
              onSubmit={saveCategory}
            >
              <div className="panel-heading">
                <h3>
                  {categoryEdit ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی"}
                </h3>
                <button type="button" onClick={() => setCategoryModal(false)}>
                  <X />
                </button>
              </div>

              <div className="form-grid">
                <label>
                  نام دسته‌بندی
                  <input
                    required
                    value={categoryForm.name}
                    onChange={(e) =>
                      setCategoryForm({ ...categoryForm, name: e.target.value })
                    }
                    placeholder="مثلاً آجیل و مغزها"
                  />
                </label>

                <label>
                  شناسه انگلیسی (Slug)
                  <input
                    required
                    dir="ltr"
                    value={categoryForm.slug}
                    onChange={(e) =>
                      setCategoryForm({ ...categoryForm, slug: e.target.value })
                    }
                    placeholder="مثلاً nuts"
                  />
                </label>

                <div className="span-2 image-upload-field">
                  <label>تصویر دسته‌بندی</label>

                  <ImagePicker
                    id="category-image-picker"
                    preview={categoryPreview}
                    uploading={uploading}
                    onSelect={(file) => uploadImage(file, "category")}
                    title="انتخاب تصویر دسته‌بندی"
                  />

                  <input
                    className="image-url-fallback"
                    dir="ltr"
                    placeholder="یا آدرس تصویر را وارد کنید"
                    value={categoryForm.image}
                    onChange={(e) => {
                      setCategoryForm({
                        ...categoryForm,
                        image: e.target.value,
                      });
                      setCategoryPreview(imageUrl(e.target.value));
                    }}
                  />
                </div>

                <label className="span-2">
                  توضیحات
                  <textarea
                    rows="3"
                    value={categoryForm.description}
                    onChange={(e) =>
                      setCategoryForm({
                        ...categoryForm,
                        description: e.target.value,
                      })
                    }
                    placeholder="توضیح کوتاه درباره این دسته‌بندی"
                  />
                </label>
              </div>

              <button className="btn btn-primary full-btn" disabled={uploading}>
                {uploading ? "در حال آپلود تصویر…" : "ذخیره دسته‌بندی"}
              </button>
            </form>
          </div>
        )}

        {newOrderQueue.length > 0 && (
          <div
            className="modal-backdrop order-alert-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="سفارش جدید"
          >
            <section
              className="product-modal order-alert-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="order-alert-heading">
                <span className="order-alert-icon">
                  <Bell size={22} />
                </span>

                <button
                  type="button"
                  aria-label="بستن اعلان"
                  onClick={() => setNewOrderQueue((queue) => queue.slice(1))}
                >
                  <X size={20} />
                </button>
              </div>

              <span className="eyebrow">ABOTORAB / NEW ORDER</span>
              <h2>یک سفارش جدید ثبت شد!</h2>

              <p className="order-alert-number">
                شماره سفارش: <b>{newOrderQueue[0].orderNumber}</b>
              </p>

              <strong className="order-alert-total">
                {money(newOrderQueue[0].total)}
              </strong>

              <div className="order-alert-details">
                <div>
                  <span>نام مشتری</span>
                  <b>{newOrderQueue[0].customer?.name || "—"}</b>
                </div>

                <div>
                  <span>شماره تماس</span>
                  <b dir="ltr">{newOrderQueue[0].customer?.phone || "—"}</b>
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <span>آدرس گیرنده</span>
                  <b style={{ lineHeight: 1.9 }}>
                    {newOrderQueue[0].customer?.address || "آدرسی ثبت نشده"}
                  </b>
                </div>

                <div>
                  <span>کد پستی</span>
                  <b>{newOrderQueue[0].customer?.postalCode || "ثبت نشده"}</b>
                </div>

                <div>
                  <span>تعداد اقلام</span>
                  <b>
                    {(newOrderQueue[0].items || [])
                      .reduce(
                        (sum, item) => sum + Number(item.quantity || 0),
                        0
                      )
                      .toLocaleString("fa-IR")}
                  </b>
                </div>

                <div>
                  <span>روش پرداخت</span>
                  <b>
                    {paymentMethodNames[newOrderQueue[0].paymentMethod] || "—"}
                  </b>
                </div>

                <div>
                  <span>وضعیت پرداخت</span>
                  <b>
                    {paymentStatusNames[getPaymentStatus(newOrderQueue[0])] ||
                      "—"}
                  </b>
                </div>
              </div>

              <div className="order-alert-items">
                {(newOrderQueue[0].items || []).map((item, index) => (
                  <div key={`${item.name}-${index}`}>
                    <span>
                      {item.name} ×{" "}
                      {Number(item.quantity).toLocaleString("fa-IR")}
                    </span>
                    <b>{money(item.price * item.quantity)}</b>
                  </div>
                ))}
              </div>

              <div className="order-alert-actions">
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setTab("orders");
                    setNewOrderQueue((queue) => queue.slice(1));
                    load();
                  }}
                >
                  مشاهده سفارش‌ها <ShoppingBag size={16} />
                </button>

                <button
                  className="order-alert-dismiss"
                  onClick={() => setNewOrderQueue((queue) => queue.slice(1))}
                >
                  بعداً
                </button>
              </div>

              {newOrderQueue.length > 1 && (
                <small className="order-alert-pending">
                  {(newOrderQueue.length - 1).toLocaleString("fa-IR")} اعلان
                  دیگر در صف است.
                </small>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

function ImagePicker({ id, preview, uploading, onSelect, title }) {
  return (
    <div className="upload-dropzone">
      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        disabled={uploading}
        onChange={(e) => {
          onSelect(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      <label htmlFor={id} className="upload-picker-label">
        {preview ? (
          <img src={preview} alt="پیش‌نمایش تصویر" />
        ) : (
          <span className="upload-placeholder">
            <Plus size={24} />
            <b>{title}</b>
            <small>JPG، PNG یا WEBP · حداکثر ۵ مگابایت</small>
          </span>
        )}
      </label>

      {uploading && (
        <span className="upload-progress">در حال آپلود تصویر…</span>
      )}
    </div>
  );
}

function OrdersTable({ orders, changeStatus, changePaymentStatus }) {
  const [expandedOrders, setExpandedOrders] = useState({});

  const toggleOrder = (id) => {
    setExpandedOrders((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>شماره سفارش</th>
            <th>مشتری</th>
            <th>آدرس گیرنده</th>
            <th>مبلغ</th>
            <th>روش پرداخت</th>
            <th>وضعیت پرداخت</th>
            <th>تاریخ</th>
            <th>وضعیت سفارش</th>
          </tr>
        </thead>

        <tbody>
          {orders.map((o) => {
            const isExpanded = !!expandedOrders[o._id];
            const items = Array.isArray(o.items) ? o.items : [];
            const paymentStatus = getPaymentStatus(o);

            return (
              <Fragment key={o._id}>
                <tr>
                  <td>
                    <b>{o.orderNumber}</b>

                    <button
                      type="button"
                      onClick={() => toggleOrder(o._id)}
                      aria-expanded={isExpanded}
                      style={{
                        display: "block",
                        marginTop: 9,
                        padding: 0,
                        border: 0,
                        background: "transparent",
                        color: "var(--green)",
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {isExpanded ? "بستن جزئیات ↑" : "مشاهده اقلام ↓"}
                    </button>
                  </td>

                  <td>
                    {o.customer?.name || "—"}
                    <small className="cell-sub">
                      {o.customer?.phone || "—"}
                    </small>
                  </td>

                  <td
                    style={{
                      minWidth: 220,
                      whiteSpace: "normal",
                      lineHeight: 1.8,
                    }}
                  >
                    {o.customer?.address || "آدرسی ثبت نشده"}
                    <small className="cell-sub">
                      کد پستی: {o.customer?.postalCode || "ثبت نشده"}
                    </small>
                  </td>

                  <td>{money(o.total)}</td>

                  <td>
                    <span className="status-pill gray">
                      {paymentMethodNames[o.paymentMethod] || "نامشخص"}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`status-pill ${
                        paymentStatus === "paid"
                          ? "green"
                          : paymentStatus === "failed"
                          ? "gray"
                          : "orange"
                      }`}
                    >
                      {paymentStatusNames[paymentStatus] || "نامشخص"}
                    </span>

                    {paymentStatus !== "paid" &&
                      o.paymentMethod === "online" && (
                        <button
                          type="button"
                          className="payment-confirm-btn"
                          onClick={() => changePaymentStatus(o._id, "paid")}
                        >
                          <CheckCircle2 size={15} strokeWidth={2.2} />
                          <span>تأیید پرداخت</span>
                        </button>
                      )}
                  </td>

                  <td>
                    {o.createdAt
                      ? new Date(o.createdAt).toLocaleDateString("fa-IR")
                      : "—"}
                  </td>

                  <td>
                    <div className={`status-control status-${o.status}`}>
                      <select
                        className="status-select"
                        value={o.status}
                        onChange={(e) => changeStatus(o._id, e.target.value)}
                      >
                        {Object.entries(statusNames).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>

                {isExpanded && (
                  <tr>
                    <td
                      colSpan={8}
                      style={{ padding: 18, whiteSpace: "normal" }}
                    >
                      <div style={{ display: "grid", gap: 16 }}>
                        <div>
                          <b style={{ fontSize: 14 }}>
                            جزئیات سفارش {o.orderNumber}
                          </b>
                          <small className="cell-sub" style={{ marginTop: 5 }}>
                            {items.length.toLocaleString("fa-IR")} نوع محصول
                          </small>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            gap: 12,
                            flexWrap: "wrap",
                          }}
                        >
                          <span>
                            روش پرداخت:{" "}
                            <b>
                              {paymentMethodNames[o.paymentMethod] || "نامشخص"}
                            </b>
                          </span>

                          <span>
                            وضعیت پرداخت:{" "}
                            <b>
                              {paymentStatusNames[paymentStatus] || "نامشخص"}
                            </b>
                          </span>
                        </div>

                        {items.length > 0 ? (
                          <div style={{ display: "grid", gap: 10 }}>
                            {items.map((item, index) => (
                              <div
                                key={`${o._id}-item-${index}`}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 14,
                                  flexWrap: "wrap",
                                  padding: 12,
                                  border: "1px solid var(--border, #e5e5e5)",
                                  borderRadius: 12,
                                  background: "var(--paper, #fff)",
                                }}
                              >
                                {item.image && (
                                  <img
                                    src={imageUrl(item.image)}
                                    alt={item.name || "محصول"}
                                    style={{
                                      width: 58,
                                      height: 58,
                                      objectFit: "cover",
                                      borderRadius: 9,
                                      flexShrink: 0,
                                    }}
                                  />
                                )}

                                <div style={{ flex: 1, minWidth: 130 }}>
                                  <b>{item.name || "محصول بدون نام"}</b>
                                  {item.variantLabel && (
                                    <small className="cell-sub">
                                      وزن انتخابی: {item.variantLabel}
                                    </small>
                                  )}
                                </div>

                                <div>
                                  <small className="cell-sub">تعداد</small>
                                  <b>
                                    {Number(item.quantity || 0).toLocaleString(
                                      "fa-IR"
                                    )}
                                  </b>
                                </div>

                                <div>
                                  <small className="cell-sub">قیمت واحد</small>
                                  <b>{money(item.price)}</b>
                                </div>

                                <div>
                                  <small className="cell-sub">جمع محصول</small>
                                  <b>
                                    {money(
                                      Number(item.price || 0) *
                                        Number(item.quantity || 0)
                                    )}
                                  </b>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="table-empty">
                            اطلاعات محصولات این سفارش در دیتابیس موجود نیست.
                          </p>
                        )}

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "flex-end",
                            flexWrap: "wrap",
                            gap: 20,
                            paddingTop: 12,
                            borderTop: "1px solid var(--border, #e5e5e5)",
                          }}
                        >
                          <div>
                            <small className="cell-sub">جمع محصولات</small>
                            <b>{money(o.subtotal)}</b>
                          </div>

                          <div>
                            <small className="cell-sub">هزینه ارسال</small>
                            <b>{money(o.shipping)}</b>
                          </div>

                          <div>
                            <small className="cell-sub">مبلغ نهایی</small>
                            <b>{money(o.total)}</b>
                          </div>
                        </div>

                        {o.note && (
                          <div>
                            <b>توضیحات مشتری: </b>
                            <span>{o.note}</span>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>

      {!orders.length && (
        <p className="table-empty">هنوز سفارشی ثبت نشده است.</p>
      )}
    </div>
  );
}
