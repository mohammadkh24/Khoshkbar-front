
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpLeft,
  Check,
  Leaf,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
  Star,
  MoveUpLeft,
  MessageCircle,
  Phone,
} from "lucide-react";
import api, { imageUrl } from "../api";
import { ProductCard } from "../components/Layout";

const SUPPORT_ID = "abutorab1001";
const SUPPORT_PHONE = "09371186000";

const fallbackCategories = [
  {
    name: "آجیل و مغزها",
    slug: "nuts",
    image: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=900",
  },
  {
    name: "خشکبار و میوه خشک",
    slug: "dried-fruit",
    image: "https://images.unsplash.com/photo-1596591606975-97ee5cef3a1e?w=900",
  },
  {
    name: "تخمه و دانه‌ها",
    slug: "seeds",
    image: "https://images.unsplash.com/photo-1599599810694-b5b37304c041?w=900",
  },
  {
    name: "خرما و محصولات طبیعی",
    slug: "dates",
    image: "https://images.unsplash.com/photo-1604495772376-9657f0035eb5?w=900",
  },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(fallbackCategories);
  const [loaded, setLoaded] = useState(false);
  const [showSupport, setShowSupport] = useState(false);

  useEffect(() => {
    let alive = true;

    Promise.allSettled([
      api.get("/products?featured=true"),
      api.get("/categories"),
    ]).then(([p, c]) => {
      if (!alive) return;

      if (p.status === "fulfilled") {
        setProducts(p.value.data);
      }

      if (c.status === "fulfilled" && c.value.data.length) {
        setCategories(c.value.data);
      }

      setLoaded(true);
    });

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setShowSupport((prev) => !prev);
    }, 7000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="home-v2">
      <section className="hero-v2">
        <div className="hero-grain" />

        <div className="hero-v2-inner wrap">
          <div className="hero-v2-copy">
            <span className="hero-kicker">
              <Sparkles size={14} /> گزیده‌ای از بهترین‌های طبیعت
            </span>

            <h1>
              طعمِ اصیل
              <br />
              <em>طبیعت،</em> در هر دانه.
            </h1>

            <p>
              از دل باغ‌ها و مزارع، تا لحظه‌های خوش خانه‌ات. خشکبار تازه و
              دست‌چین، با وسواس انتخاب شده تا کیفیت را در هر مشت حس کنی.
            </p>

            <div className="hero-v2-actions">
              <Link to="/products" className="hero-primary">
                کشف مجموعه <ArrowLeft size={17} />
              </Link>

              <a href="#categories" className="hero-secondary">
                دیدن دسته‌بندی‌ها <ArrowUpLeft size={16} />
              </a>
            </div>

            <div className="hero-v2-proof">
              <span>
                <Check size={14} /> انتخاب دقیق
              </span>
              <i />
              <span>
                <Check size={14} /> تازگی واقعی
              </span>
              <i />
              <span>
                <Check size={14} /> بسته‌بندی شیک
              </span>
            </div>
          </div>

          <div className="hero-v2-art">
            <div className="hero-orbit orbit-a" />
            <div className="hero-orbit orbit-b" />
            <div className="hero-art-disc" />

            <div className="hero-art-image">
              <img
                src="/images/75ed3c03-1db8-4451-a191-de1077a7de32-1000x1000-KO5ltxNw6vpakIEDwALqKJnA0XzkfvzTX3Ek7Yt4.png"
                alt="ترکیب آجیل و خشکبار تازه"
                fetchPriority="high"
              />
            </div>

            <div className="hero-art-chip chip-top">
              <span>THE NATURE EDIT</span>
              <b>خشکبار ابوتراب</b>
            </div>

            <div className="hero-art-chip chip-bottom">
              <span className="chip-icon">
                <Leaf size={18} />
              </span>
              <span>
                <b>از طبیعت تا خانه</b>
                <small>تازه، خوش‌طعم، اصیل</small>
              </span>
            </div>

            <span className="hero-art-spark spark-one">✳</span>
            <span className="hero-art-spark spark-two">✦</span>

            <div className="hero-side-note">
              GOODNESS
              <br />
              IN EVERY
              <br />
              GRAIN <span>✳</span>
            </div>
          </div>
        </div>

        <div className="hero-v2-bottom wrap">
          <div>
            <PackageCheck />
            <span>
              <b>ارسال مطمئن</b>
              <small>با بسته‌بندی استاندارد</small>
            </span>
          </div>

          <div>
            <ShieldCheck />
            <span>
              <b>کیفیت منتخب</b>
              <small>با دقت در هر انتخاب</small>
            </span>
          </div>

          <div>
            <Truck />
            <span>
              <b>تجربه آسان</b>
              <small>ساده از انتخاب تا تحویل</small>
            </span>
          </div>

          <div className="hero-number">
            <b>۰۱</b>
            <small>مجموعه منتخب ابوتراب</small>
          </div>
        </div>
      </section>

      <div className="ticker" aria-label="تازگی و کیفیت در انتخاب‌های ابوتراب">
        <div className="ticker-track">
          {Array.from({ length: 2 }).map((_, i) => (
            <span key={i}>
              NATURALLY GOOD <i>✳</i> تازه‌چین و دست‌چین <i>✳</i> A LITTLE JOY
              EVERY DAY <i>✳</i> کیفیتی که حس می‌کنی <i>✳</i>
            </span>
          ))}
        </div>
      </div>

      <section className="section wrap home-section-v2" id="categories">
        <div className="section-heading">
          <div>
            <span className="eyebrow">01 / مجموعه‌ها</span>
            <h2>از کجا شروع کنیم؟</h2>
            <p>برای هر ذائقه، یک انتخاب دوست‌داشتنی داریم.</p>
          </div>

          <Link to="/products" className="text-link">
            تمام محصولات <ArrowLeft size={16} />
          </Link>
        </div>

        <div className="category-grid category-grid-v2">
          {categories.map((c, i) => (
            <Link
              to={`/products?category=${c._id || c.slug}`}
              className={`category-card category-v2 category-v2-${i % 4}`}
              key={c._id || c.slug}
            >
              <img
                src={
                  imageUrl(c.image) ||
                  fallbackCategories[i % fallbackCategories.length].image
                }
                alt={c.name}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src =
                    fallbackCategories[i % fallbackCategories.length].image;
                }}
              />

              <div className="category-v2-overlay" />

              <div className="category-v2-meta">
                <span>COLLECTION / 0{i + 1}</span>
                <h3>{c.name}</h3>
                <b>
                  مشاهده مجموعه <MoveUpLeft size={15} />
                </b>
              </div>

              <span className="category-index">0{i + 1}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="featured-section featured-v2" id="products">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <span className="eyebrow">02 / انتخاب سردبیر</span>
              <h2>محبوب‌های این روزها</h2>
              <p>چیزهایی که ارزش چشیدن دارند.</p>
            </div>

            <Link to="/products" className="text-link">
              مشاهده ویترین <ArrowLeft size={16} />
            </Link>
          </div>

          {products.length ? (
            <div className="product-grid">
              {products.slice(0, 4).map((p, i) => (
                <ProductCard key={p._id} product={p} index={i} />
              ))}
            </div>
          ) : (
            <div className="empty-featured">
              {loaded
                ? "محصول منتخب برای نمایش وجود ندارد."
                : "در حال دریافت محصولات..."}
            </div>
          )}
        </div>
      </section>

      <section className="story-v2 wrap" id="about">
        <div className="story-v2-copy">
          <span className="eyebrow">03 / داستان ابوتراب</span>

          <h2>
            سادگیِ خوب،
            <br />
            <em>طعمِ ماندگار.</em>
          </h2>

          <p>
            ما باور داریم کیفیت، از انتخاب‌های کوچک شروع می‌شود. برای
            میان‌وعده‌های روزانه، دورهمی‌های گرم و لحظه‌هایی که دوستشان داریم.
          </p>

          <Link to="/products" className="story-v2-button">
            با ابوتراب آشنا شو <ArrowLeft size={17} />
          </Link>

          <span className="story-signature">
            ABOTORAB — GOODNESS, GATHERED.
          </span>
        </div>

        <div className="story-v2-image">
          <img
            src="/images/Warm%20Mixed%20Nuts%20Still%20Life.png"
            alt="خرما و میوه خشک طبیعی"
            loading="lazy"
          />
          <span>از طبیعت، با عشق</span>
        </div>

        <div className="story-stamp">
          <Star size={15} />
          <b>
            PURE
            <br />
            BY NATURE
          </b>
          <small>EST. ABOTORAB</small>
        </div>
      </section>

      {/* Eitaa Support - Bottom Right */}
      <a
        href={`https://eitaa.com/${SUPPORT_ID}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`home-support ${showSupport ? "is-expanded" : ""}`}
        aria-label="پشتیبانی ایتا"
        dir="rtl"
        style={{
          position: "fixed",
          bottom: "24px",
          right: "24px",
          left: "auto",
          zIndex: 1000,
        }}
      >
        <MessageCircle size={19} />
        <span className="home-support-label">پشتیبانی ایتا</span>
        <b dir="ltr">@{SUPPORT_ID}</b>
      </a>

      {/* Phone - Bottom Left */}
      <a
  href={`tel:${SUPPORT_PHONE}`}
  aria-label="تماس با خشکبار ابوتراب"
  dir="rtl"
  className={`home-support home-phone-support ${
    showSupport ? "is-expanded" : ""
  }`}  style={{
//     width: "auto",
// padding: "10px 12px",
    position: "fixed",
    bottom: "24px",
    left: "24px",
    right: "auto",
    zIndex: 1000,
    flexDirection: "row-reverse",
    padding: "10px 13px",
    minHeight: "42px",
    fontSize: "12px",
  }}
>
  <Phone size={19} />
  <span className="home-support-label">تماس با ما</span>
  <b dir="ltr">۰۹۳۷ ۱۱۸ ۶۰۰۰</b>
</a>
    </div>
  );
}
