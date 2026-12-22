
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
import { imageUrl } from "../api";
import { useState } from "react";

export function Header() {
  const { count } = useShop();
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <>
      <div className="topline">
        <span>کیفیت، در جزئیات است</span>
        <i />
        ارسال رایگان برای سفارش‌های بالای ۱,۵۰۰,۰۰۰ تومان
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
            <Link
              to="/products"
              className="header-search"
              aria-label="جستجو"
            >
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

          <p>
            انتخابی خوش‌طعم از دل طبیعت؛ همراه شما برای لحظه‌های ساده و
            دوست‌داشتنی.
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
          <p>شنبه تا پنجشنبه، ۹ تا ۱۸</p>
          <p dir="ltr">۰۹۱۲ ۱۲۳ ۴۵۶۷</p>
          <a href="https://instagram.com" className="social">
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

  const handleAdd = () => {
    if (product.saleType === "weight") {
      window.location.href = `/product/${product.slug}`;
      return;
    }
    add(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1300);
  };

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
          <strong>
            {Number(product.saleType === "weight" && product.weightOptions?.length ? Math.min(...product.weightOptions.map((option) => Number(option.price))) : product.price).toLocaleString("fa-IR")}
            <small> تومان</small>
          </strong>

          <button
            onClick={handleAdd}
            disabled={product.saleType === "weight" ? !product.weightOptions?.some((option) => option.stock > 0) : !product.stock}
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
