import { Link, NavLink, Outlet } from "react-router-dom";
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  Instagram,
  ArrowLeft,
  Leaf,
  ArrowUpLeft,
  LogIn,
} from "lucide-react";
import { useShop } from "../context/ShopContext";
import api, { money, imageUrl } from "../api";
import { useEffect, useState } from "react";

export function Header() {
  const { count } = useShop();
  const [menuOpen, setMenuOpen] = useState(false);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(1500000);

  const close = () => setMenuOpen(false);

  useEffect(() => {
    let active = true;

    api
      .get("/settings/shipping")
      .then(({ data }) => {
        if (active && Number.isFinite(Number(data.freeShippingThreshold))) {
          setFreeShippingThreshold(Number(data.freeShippingThreshold));
        }
      })
      .catch((error) => {
        console.error("Could not load shipping settings:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <div className="topline">
        <span>کیفیت، در جزئیات است</span>
        <i />
        ارسال رایگان برای سفارش‌های بالای {money(freeShippingThreshold)}
        <span className="topline-en">ABOTORAB / GOODNESS GATHERED</span>
      </div>

      <header className="header">
        <div className="header-inner wrap">
          <Link to="/" className="brand" onClick={close}>
            <img
              src="/images/golden-persian-emblem-on-cream.png"
              alt="لوگوی خشکبار ابوتراب"
              className="brand-logo"
            />
            <span>
              ابوتراب
              <small>خشکبار و آجیل ممتاز</small>
            </span>
          </Link>

          <nav className="desktop-nav">
            <NavLink to="/">خانه</NavLink>
            <a href="/#products">منتخب‌ها</a>
            <a href="/#categories">مجموعه‌ها</a>
            <a href="/#about">داستان ابوتراب</a>
          </nav>

          <div className="header-actions">
            <Link to="/products" className="header-search" aria-label="جستجو">
              <Search size={18} />
            </Link>

            <Link to="/admin/login" className="header-login">
              <LogIn size={16} />
              <span>ورود</span>
            </Link>

            <Link to="/cart" className="cart-btn">
              <ShoppingBag size={17} />
              <span>سبد خرید</span>
              <b>{count.toLocaleString("fa-IR")}</b>
            </Link>

            <button
              className="mobile-menu"
              aria-label={menuOpen ? "بستن منو" : "باز کردن منو"}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>

        <div className={`mobile-nav ${menuOpen ? "open" : ""}`}>
          <NavLink to="/" onClick={close}>
            خانه <ArrowUpLeft size={15} />
          </NavLink>
          <a href="/#products" onClick={close}>
            منتخب‌ها <ArrowUpLeft size={15} />
          </a>
          <a href="/#categories" onClick={close}>
            مجموعه‌ها <ArrowUpLeft size={15} />
          </a>
          <a href="/#about" onClick={close}>
            داستان ابوتراب <ArrowUpLeft size={15} />
          </a>
          <Link to="/admin/login" onClick={close}>
            ورود مدیریت <LogIn size={15} />
          </Link>
        </div>
      </header>
    </>
  );
}

export function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="wrap footer-grid">
        <div className="footer-about">
          <Link to="/" className="brand footer-brand">
            <span className="brand-mark">
              <Leaf />
            </span>
            <span>
              ابوتراب
              <small>خشکبار و آجیل ممتاز</small>
            </span>
          </Link>

          <p dir="rtl">
            تهران، حکیمیه، کوی دانشگاه، فاز ۲، مجتمع تجاری لاله، بلوار شهیدان
          </p>
          <span className="footer-motto">GOODNESS, GATHERED.</span>
        </div>

        <div>
          <h4>دسترسی سریع</h4>
          <Link to="/products">همه محصولات</Link>
          <Link to="/cart">سبد خرید</Link>
          <Link to="/admin/login">ورود مدیریت</Link>
        </div>

        <div>
          <h4>راهنمای خرید</h4>
          <a href="#footer">شیوه ثبت سفارش</a>
          <a href="#footer">رویه ارسال</a>
          <a href="#footer">پشتیبانی مشتریان</a>
        </div>

        <div>
          <h4>همراه شما هستیم</h4>
          <p>شنبه تا پنجشنبه: ۹ تا ۱۳:۴۵ و ۱۶:۱۵ تا ۲۱</p>
          <p dir="ltr">۰۹۳۷ ۱۱۸ ۶۰۰۰</p>{" "}
          <a
            href="https://www.instagram.com/abutorabnuts/"
            className="social"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Instagram size={17} />
            اینستاگرام
          </a>
        </div>
      </div>

      <div className="copyright wrap">
        <span>© تمامی حقوق برای فروشگاه خشکبار ابوتراب محفوظ است.</span>
        <span>
          MADE WITH CARE <i>✳</i>
        </span>
      </div>
    </footer>
  );
}

export default function Layout() {
  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

export function ProductCard({ product, index = 0 }) {
  const { add } = useShop();
  const [added, setAdded] = useState(false);

  const weighted = product.saleType === "weight";

  const handleAdd = () => {
    if (weighted) {
      window.location.href = `/product/${product.slug}`;
      return;
    }

    add(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1300);
  };

  const packagingCost = Number(product.packagingCost) || 0;
  const basePrice = Number(product.price) || 0;

  const finalPrice = weighted
    ? Math.min(
        ...(product.weightOptions || [])
          .filter((option) => Number(option.stock) > 0)
          .map(
            (option) =>
              Number(option.price || 0) + Number(option.packagingCost || 0)
          )
      )
    : basePrice + packagingCost;

  const hasAvailableWeight = (product.weightOptions || []).some(
    (option) => Number(option.stock) > 0
  );

  const oldPrice = Number(product.compareAtPrice || 0) + packagingCost;

  const hasDiscount = !weighted && oldPrice > finalPrice && finalPrice > 0;

  const discountPercent = hasDiscount
    ? Math.round(((oldPrice - finalPrice) / oldPrice) * 100)
    : 0;

  return (
    <article className="product-card" style={{ "--card-index": index }}>
      <Link to={`/product/${product.slug}`} className="product-image">
        <img
          src={
            imageUrl(product.image) ||
            "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=800"
          }
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src =
              "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=800";
          }}
        />

        <span className="product-image-wash" />

        {product.featured && (
          <span className="product-tag">
            <i>✳</i> انتخاب ابوتراب
          </span>
        )}

        {hasDiscount && (
          <span className="product-discount-badge">
            {discountPercent.toLocaleString("fa-IR")}٪ تخفیف
          </span>
        )}

        <span className="product-view">
          مشاهده محصول <ArrowUpLeft size={14} />
        </span>
      </Link>

      <div className="product-info">
        <span className="product-category">
          {product.category?.name || "خشکبار تازه"}
        </span>

        <Link to={`/product/${product.slug}`}>
          <h3>{product.name}</h3>
        </Link>

        <div className="product-bottom">
          <div className="product-prices">
            {hasDiscount && (
              <del className="product-old-price">{money(oldPrice)}</del>
            )}

            <strong>
              {weighted && Number.isFinite(finalPrice) && <small>از </small>}
              {Number.isFinite(finalPrice) ? money(finalPrice) : "ناموجود"}
            </strong>
          </div>

          <button
            onClick={handleAdd}
            disabled={
              weighted ? !hasAvailableWeight : Number(product.stock) <= 0
            }
            className={`add-btn ${added ? "added" : ""}`}
            aria-label="افزودن به سبد"
          >
            {added ? "✓" : <ShoppingBag size={16} />}
            <span>{added ? "اضافه شد" : "افزودن"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
