import { useEffect, useRef, useState } from "react";

type Screen =
  | "welcome"
  | "products"
  | "detail"
  | "cart"
  | "payment"
  | "paid"
  | "dispensing"
  | "nearby"
  | "comfort";

type Product = {
  id: string;
  code: string;
  name: string;
  thai: { name: string; description: string; unit: string };
  brand: string;
  description: string;
  price: number;
  unit: string;
  length?: string;
  image: string;
  stock: number | null;
};

type CartItem = Product & { stock: number; quantity: number };

const products: Product[] = [
  {
    id: "padora-medium",
    code: "B3",
    name: "Medium Sanitary Pad",
    thai: { name: "ผ้าอนามัยขนาดกลาง", description: "นุ่ม ซึมซับดี ป้องกันการรั่วซึม · แถมทิชชูเปียก 1 แผ่น", unit: "1 ชิ้น" },
    brand: "PADORA",
    description: "Super absorbent, leak-proof and soft · Includes 1 wet wipe",
    price: 8,
    unit: "1 piece",
    length: "24 cm",
    image: "/assets/slot-b3.png",
    stock: 12,
  },
  {
    id: "padora-large",
    code: "B2",
    name: "Large Sanitary Pad",
    thai: { name: "ผ้าอนามัยขนาดใหญ่", description: "ปกปิดได้มากขึ้น มีปีกป้องกันการรั่วซึม · แถมทิชชูเปียก 1 แผ่น", unit: "1 ชิ้น" },
    brand: "PADORA",
    description: "Extra coverage, leak-proof wings · Includes 1 wet wipe",
    price: 10,
    unit: "1 piece",
    length: "30 cm",
    image: "/assets/slot-b2.png",
    stock: 0,
  },
  {
    id: "padora-liner",
    code: "A1",
    name: "Pantyliner",
    thai: { name: "แผ่นอนามัย", description: "แผ่นอนามัยบางเบาสำหรับใช้ทุกวัน", unit: "5 แผ่น" },
    brand: "PADORA",
    description: "Light liner for everyday care.",
    price: 6,
    unit: "5 pieces",
    image: "/assets/slot-a1.png",
    stock: 15,
  },
  {
    id: "padora-tampon",
    code: "A3",
    name: "Regular Tampon",
    thai: { name: "ผ้าอนามัยแบบสอดชนิดปกติ", description: "ซึมซับระดับปกติ ช่วยป้องกันการรั่วซึม พร้อมอุปกรณ์ช่วยสอด", unit: "1 ชิ้น" },
    brand: "PADORA",
    description: "Leak-proof regular absorbency with applicator",
    price: 12,
    unit: "1 piece",
    image: "/assets/slot-a3.png",
    stock: 13,
  },
  {
    id: "padora-sanitizer",
    code: "A2",
    name: "Hand Sanitizer",
    thai: { name: "ผลิตภัณฑ์ทำความสะอาดมือ", description: "ผลิตภัณฑ์ทำความสะอาดมือแบบพกพา ขวดฝาพับ", unit: "80 มล." },
    brand: "PADORA",
    description: "Portable hand sanitizer in a flip-top bottle.",
    price: 30,
    unit: "80 mL",
    image: "/assets/slot-a2.png",
    stock: 3,
  },
  {
    id: "padora-pouch",
    code: "B1",
    name: "Emergency Panty",
    thai: { name: "กางเกงในสำรอง", description: "กางเกงในสำรองสำหรับใช้ยามฉุกเฉิน", unit: "2 ตัว" },
    brand: "PADORA",
    description: "Spare underwear for unexpected needs.",
    price: 30,
    unit: "2 pieces",
    image: "/assets/slot-b1.png",
    stock: 5,
  },
  {
    id: "sara-500",
    code: "A4",
    name: "SaRa Paracetamol",
    thai: { name: "SaRa พาราเซตามอล", description: "พาราเซตามอล 500 มก. ช่วยบรรเทาอาการปวดประจำเดือน", unit: "1 แผง 10 เม็ด" },
    brand: "SaRa",
    description: "Paracetamol 500 mg. Helps relieve menstrual cramps.",
    price: 15,
    unit: "1 strip of 10 tablets",
    image: "/assets/slot-a4.png",
    stock: 14,
  },
];

const sortedProducts = [...products].sort((a, b) => a.code.localeCompare(b.code));

const comfortNotes = [
  ["Be gentle with yourself today.", "วันนี้ใจดีกับตัวเองหน่อยนะ"],
  ["Your body deserves a little extra care.", "ให้เวลาดูแลร่างกายของคุณอีกสักนิดนะ"],
  ["Rest is part of healing.", "การพักผ่อนช่วยให้ร่างกายได้ฟื้นตัว"],
  ["A warm hug for your tummy.", "ส่งอ้อมกอดอุ่น ๆ ให้ท้องของคุณ"],
  ["Listen to what your body needs.", "ลองฟังว่าร่างกายของคุณต้องการอะไร"],
  ["You deserve a little kindness.", "คุณสมควรได้รับความอ่อนโยน"],
  ["Your comfort matters.", "ความสบายของคุณสำคัญนะ"],
  ["Take today at your own pace.", "วันนี้ไม่ต้องรีบ ค่อย ๆ ไปในจังหวะของตัวเอง"],
  ["Small comforts can make a big difference.", "ความสบายเล็ก ๆ น้อย ๆ ช่วยให้วันดีขึ้นได้"],
  ["Breathe. You are taking good care of yourself.", "หายใจลึก ๆ คุณกำลังดูแลตัวเองได้ดีแล้ว"],
] as const;

const machines = [
  { name: "CL Building", thaiName: "อาคาร CL", floor: "Ground floor · Main lobby", thaiFloor: "ชั้นล่าง · โถงหลัก", minutes: 2, stock: 8 },
  { name: "MSME Building", thaiName: "อาคาร MSME", floor: "2nd floor · Restrooms", thaiFloor: "ชั้น 2 · บริเวณห้องน้ำ", minutes: 4, stock: 4 },
  { name: "AR Building", thaiName: "อาคาร AR", floor: "Ground floor · Student lounge", thaiFloor: "ชั้นล่าง · ห้องพักผ่อนนักศึกษา", minutes: 7, stock: 5 },
  { name: "Dorm", thaiName: "หอพัก", floor: "Lobby · Near reception", thaiFloor: "โถง · ใกล้จุดต้อนรับ", minutes: 11, stock: 0 },
];

function Icon({ name, size = 24 }: { name: string; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (name === "arrow") return <svg {...common}><path d="m15 18-6-6 6-6" /></svg>;
  if (name === "cart") return <svg {...common}><path d="M4 5h2l2 10h9l2-7H7" /><circle cx="10" cy="19" r="1" /><circle cx="17" cy="19" r="1" /></svg>;
  if (name === "check") return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>;
  if (name === "plus") return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
  if (name === "minus") return <svg {...common}><path d="M5 12h14" /></svg>;
  if (name === "expand") return <svg {...common}><path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6" /></svg>;
  if (name === "collapse") return <svg {...common}><path d="M3 9h6V3m12 6h-6V3m-6 18v-6H3m12 6v-6h6" /></svg>;
  if (name === "location") return <svg {...common}><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>;
  if (name === "search") return <svg {...common}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>;
  if (name === "qr") return <svg {...common}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h4v4h-7v-3" /></svg>;
  if (name === "cash") return <svg {...common}><rect x="2" y="6" width="20" height="13" rx="2" /><circle cx="12" cy="12.5" r="3" /><path d="M6 9h.01M18 16h.01" /></svg>;
  if (name === "bag") return <svg {...common}><path d="M6 8h12l1 13H5L6 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></svg>;
  if (name === "sparkle") return <svg {...common}><path d="M12 2c.6 5.3 3 7.5 8 8-5 .7-7.4 2.7-8 8-.6-5.3-3-7.3-8-8 5-.5 7.4-2.7 8-8Z" /><path d="M19 17c.2 2 1.1 2.8 3 3-1.9.3-2.8 1-3 3-.2-2-1.1-2.7-3-3 1.9-.2 2.8-1 3-3Z" /></svg>;
  return <svg {...common}><circle cx="12" cy="12" r="8" /></svg>;
}

function ProductVisual({ product, alt, large = false }: { product: Product; alt: string; large?: boolean }) {
  const [failedImage, setFailedImage] = useState<string>();
  return (
    <div className={`relative grid aspect-4/3 w-full place-items-center overflow-hidden rounded-xl bg-[var(--blush-light)] ${large ? "max-w-[360px]" : ""}`}>
      {failedImage !== product.image ? (
        <img
          className={`absolute inset-0 h-full w-full object-cover ${product.code === "A2" ? "object-[50%_60%]" : ""}`}
          src={product.image}
          alt={alt}
          onError={() => setFailedImage(product.image)}
        />
      ) : (
        <span className="px-1 text-center text-sm font-semibold text-[var(--berry-dark)]">{product.code}</span>
      )}
    </div>
  );
}

function App() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [language, setLanguage] = useState<"EN" | "TH">("EN");
  const [productSearch, setProductSearch] = useState("");
  const productSearchInput = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<Product>(products[0]);
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<"qr" | "cash">("qr");
  const [comfortIndex, setComfortIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [showNearbyMachines, setShowNearbyMachines] = useState(false);
  const [listQuantities, setListQuantities] = useState<Record<string, number>>({});
  const [showMap, setShowMap] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [mapImageFailed, setMapImageFailed] = useState(false);
  const mapDialog = useRef<HTMLDialogElement>(null);
  const mapPanel = useRef<HTMLDivElement>(null);
  const thai = language === "TH";
  const locale = thai ? "th" : "en";
  const t = (en: string, th: string) => thai ? th : en;
  const productCopy = (product: Product) => thai ? product.thai : product;
  const productLength = (length: string) => thai ? length.replace(" cm", " ซม.") : length;
  const unavailable = t("Currently unavailable", "สินค้าหมดชั่วคราว");
  const addToCartLabel = t("Add to cart", "เพิ่มลงตะกร้า");
  const addMoreLabel = t("Add more", "เพิ่มอีก");
  const decreaseLabel = t("Decrease quantity", "ลดจำนวน");
  const increaseLabel = t("Increase quantity", "เพิ่มจำนวน");
  const totalLabel = t("Total", "ยอดรวม");
  const currency = t("THB", "บาท");

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = "PADORA";
  }, [locale]);

  useEffect(() => {
    if (!showMap) return;
    const dialog = mapDialog.current;
    if (dialog && !dialog.open) dialog.showModal();
    const syncFullscreen = () => setMapExpanded(document.fullscreenElement === mapPanel.current);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, [showMap]);

  const toggleMapFullscreen = async () => {
    if (mapExpanded) {
      if (document.fullscreenElement === mapPanel.current) {
        await document.exitFullscreen();
      }
      setMapExpanded(false);
      return;
    }

    // Expand within the preview even if the host blocks native fullscreen.
    setMapExpanded(true);
    try {
      await mapPanel.current?.requestFullscreen?.();
    } catch {
      // The viewport-sized map remains available.
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const productQuery = productSearch.trim().toLowerCase();
  const catalogProducts = productQuery
    ? sortedProducts.filter((product) => {
        const searchable = `${product.brand} ${product.name} ${product.thai.name} ${product.code} ${product.code === "A1" ? "panty liner" : ""}`.toLowerCase();
        return product.code.toLowerCase() === productQuery.replace(/\s+/g, "") ||
          productQuery.split(/\s+/).every((word) => searchable.includes(word));
      })
    : sortedProducts;
  const filteredMachines = machines.filter((machine) => `${machine.name} ${machine.thaiName} ${machine.name === "Dorm" ? "dormitory" : ""}`.toLowerCase().includes(search.trim().toLowerCase()));
  const selectedCopy = productCopy(selected);

  const openProduct = (product: Product) => {
    setSelected(product);
    setQuantity(1);
    setShowNearbyMachines(false);
    setShowMap(false);
    setSearch("");
    setScreen(product.stock === 0 ? "nearby" : "detail");
  };

  const addProductToCart = (product: Product, amount: number, goToCart = false) => {
    const { stock } = product;
    if (stock === null || stock === 0) return;
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: Math.min(item.quantity + amount, item.stock) } : item,
        );
      }
      return [...current, { ...product, stock, quantity: amount }];
    });
    if (goToCart) setScreen("cart");
  };

  const addToCart = () => {
    addProductToCart(selected, quantity, true);
  };

  const changeListQuantity = (product: Product, change: number) => {
    const { stock } = product;
    if (stock === null || stock === 0) return;
    setListQuantities((current) => ({
      ...current,
      [product.id]: Math.max(1, Math.min(stock, (current[product.id] ?? 1) + change)),
    }));
  };

  const changeCartQuantity = (id: string, change: number) => {
    setCart((current) =>
      current
        .map((item) => (item.id === id ? { ...item, quantity: Math.max(0, Math.min(item.stock, item.quantity + change)) } : item))
        .filter((item) => item.quantity > 0),
    );
  };

  const reset = () => {
    setCart([]);
    setProductSearch("");
    setScreen("welcome");
    setQuantity(1);
  };

  const Header = ({ title, back }: { title?: string; back?: Screen }) => (
    <header className="topbar">
      {back ? (
        <button className="icon-button" onClick={() => setScreen(back)} aria-label={t("Go back", "ย้อนกลับ")}>
          <Icon name="arrow" />
        </button>
      ) : (
        <div className="icon-spacer" />
      )}
      {title ? <h1>{title}</h1> : <div className="mini-brand">PADORA</div>}
      <button className="cart-button" onClick={() => setScreen("cart")} aria-label={t(`Cart with ${cartCount} items`, `ตะกร้าสินค้า ${cartCount} รายการ`)}>
        <Icon name="cart" />
        {cartCount > 0 && <span>{cartCount}</span>}
      </button>
    </header>
  );

  return (
    <main className="kiosk-stage">
      <section className="machine-screen">
        {screen === "welcome" && (
          <div className="welcome-screen screen-content">
            <div className="language-switch" role="group" aria-label={t("Select language", "เลือกภาษา")}>
              <button className={language === "EN" ? "active" : ""} aria-label={t("English", "ภาษาอังกฤษ")} aria-pressed={language === "EN"} onClick={() => setLanguage("EN")}>{t("EN", "อังกฤษ")}</button>
              <button className={language === "TH" ? "active" : ""} lang="th" aria-pressed={language === "TH"} onClick={() => setLanguage("TH")}>ไทย</button>
            </div>
            <div className="welcome-art" aria-hidden="true">
              <span className="orb one" />
              <span className="orb two" />
              <span className="petal p1" />
              <span className="petal p2" />
              <span className="petal p3" />
              <span className="spark s1">✦</span>
              <span className="spark s2">✦</span>
            </div>
            <div className="welcome-copy">
              <img src="/assets/padora-logo-transparent.png" alt="PADORA — Care, Whenever You Need It." lang="en" className="brand-logo" />
              <h1>{thai ? "มาตรฐานใหม่แห่งการดูแลผู้หญิง" : "A New Standard of Feminine Care"}</h1>
              <p className="welcome-sub">{thai ? "สิ่งจำเป็นที่อ่อนโยน พร้อมเสมอในทุกช่วงเวลา" : "Thoughtful essentials, here whenever you need them."}</p>
            </div>
            <div className="welcome-actions">
              <button className="primary-button welcome-start" onClick={() => setScreen("products")}>
                {t("Start", "เริ่มต้น")}<span><Icon name="arrow" /></span>
              </button>
              <p className="touch-hint">{t("Touch to begin · Private & convenient", "แตะเพื่อเริ่ม · เป็นส่วนตัวและสะดวก")}</p>
            </div>
          </div>
        )}

        {screen === "products" && (
          <div className="screen-content app-screen">
            <Header back="welcome" />
            <section className="screen-heading compact">
              <span className="eyebrow">{t("ESSENTIAL CARE", "ของใช้จำเป็น")}</span>
              <h2>{t("What do you need today?", "วันนี้คุณต้องการอะไร?")}</h2>
              <p>{t("Browse below or search by product name or slot code.", "เลือกสินค้าด้านล่าง หรือค้นหาด้วยชื่อสินค้าหรือรหัสช่อง")}</p>
            </section>
            <div role="search" aria-label={t("Product catalog", "รายการสินค้า")} className="mb-5">
              <label htmlFor="product-search" className="mb-2 block text-sm font-semibold">{t("Search products", "ค้นหาสินค้า")}</label>
              <div className="flex min-h-14 items-center gap-3 rounded-2xl border border-[var(--line)] bg-white px-3 text-[var(--berry-dark)]">
                <span className="shrink-0"><Icon name="search" size={20} /></span>
                <input
                  ref={productSearchInput}
                  id="product-search"
                  type="search"
                  autoComplete="off"
                  value={productSearch}
                  onChange={(event) => setProductSearch(event.target.value)}
                  placeholder={t("Name or code (A1)", "ชื่อหรือรหัสช่อง (A1)")}
                  className="min-h-11 min-w-0 flex-1 rounded-sm text-base text-[var(--ink)] placeholder:text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-[var(--berry-dark)] [&::-webkit-search-cancel-button]:hidden"
                />
                {productSearch && <button type="button" onClick={() => { setProductSearch(""); productSearchInput.current?.focus(); }} className="min-h-11 min-w-11 shrink-0 rounded-sm text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[var(--berry-dark)]" aria-label={t("Clear product search", "ล้างคำค้นหาสินค้า")}>{t("Clear", "ล้าง")}</button>}
              </div>
            </div>
            <p role="status" className="mb-3 text-sm font-semibold text-[var(--muted)]">
              {t(`${catalogProducts.length} ${catalogProducts.length === 1 ? "product" : "products"}${productQuery ? " found" : ""}`, `${productQuery ? "พบสินค้า" : "สินค้าทั้งหมด"} ${catalogProducts.length} รายการ`)}
            </p>
            {!catalogProducts.length && (
              <p className="rounded-2xl bg-white p-5 text-sm text-[var(--muted)]">{t("Try a product name like “tampon” or a slot code like “A1”.", "ลองค้นหาด้วยชื่อสินค้า เช่น “ผ้าอนามัย” หรือรหัสช่อง เช่น “A1”")}</p>
            )}
            <div className="grid gap-3 min-[400px]:grid-cols-2">
              {catalogProducts.map((product) => {
                const productQuantity = listQuantities[product.id] ?? 1;
                const inCart = cart.some((item) => item.id === product.id);
                const { name, description, unit } = productCopy(product);
                return (
                <article className="product-card flex min-w-0 flex-col gap-3" key={product.id}>
                  <ProductVisual product={product} alt={name} />
                  <div className="product-info min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--berry-dark)]">
                      {product.brand}
                      <span className="order-first rounded-full bg-[var(--blush)] px-2.5 py-1 text-xs" aria-label={t(`Slot ${product.code}`, `ช่อง ${product.code}`)}>{product.code}</span>
                    </div>
                    <h3>{name}</h3>
                    <p className="length">{unit}{product.length ? ` · ${productLength(product.length)}` : ""}</p>
                    <p>{description}</p>
                    <div className="price-row">
                      <strong>฿{product.price}</strong>
                      <span>{product.stock === null ? t("Availability not confirmed", "ยังไม่ยืนยันจำนวนคงเหลือ") : product.stock === 0 ? unavailable : t(`${product.stock} in stock`, `เหลือ ${product.stock} หน่วย`)}</span>
                    </div>
                    {product.stock !== null && (product.stock === 0 ? (
                      <button className="find-nearby-inline" onClick={() => openProduct(product)}>
                        <Icon name="location" size={17} /> {t("Find nearby machines", "ค้นหาตู้ใกล้เคียง")}
                      </button>
                    ) : (
                      <div className="quick-buy-row">
                        <div className="quick-quantity" role="group" aria-label={t(`Quantity for ${name}`, `จำนวน ${name}`)}>
                          <button onClick={() => changeListQuantity(product, -1)} aria-label={`${decreaseLabel}: ${name}`}><Icon name="minus" size={16} /></button>
                          <span>{productQuantity}</span>
                          <button onClick={() => changeListQuantity(product, 1)} aria-label={`${increaseLabel}: ${name}`}><Icon name="plus" size={16} /></button>
                        </div>
                        <button className={`quick-add-button ${inCart ? "added" : ""}`} onClick={() => addProductToCart(product, productQuantity)} aria-label={`${inCart ? addMoreLabel : addToCartLabel}: ${name}`}>
                          <Icon name={inCart ? "check" : "cart"} size={17} />
                          {inCart ? addMoreLabel : addToCartLabel}
                        </button>
                      </div>
                    ))}
                  </div>
                </article>
              )})}
            </div>
          </div>
        )}

        {screen === "detail" && selected.stock !== null && (
          <div className="screen-content app-screen">
            <Header title={t("Product details", "รายละเอียดสินค้า")} back="products" />
            <div className="detail-hero">
              <div className="detail-visual">
                <ProductVisual product={selected} alt={selectedCopy.name} large />
                <span className="stock-badge"><i /> {t("In stock", "มีสินค้า")}</span>
              </div>
              <span className="eyebrow">{selected.brand}</span>
              <h2>{selectedCopy.name}</h2>
              {selected.length && <span className="length-pill">{productLength(selected.length)} · {t("With wings", "แบบมีปีก")}</span>}
              <p>{selectedCopy.description}</p>
              {selected.length && (
                <div className="included-note">
                  <div className="mini-wipe">PADORA<small>{t("WET WIPE", "ทิชชูเปียก")}</small></div>
                  <span><strong>{t("A little extra care, included", "ของแถมเพื่อการดูแลอีกขั้น")}</strong><small>{t("1 gentle wet wipe with every pad", "แถมทิชชูเปียก 1 แผ่นกับผ้าอนามัยทุกชิ้น")}</small></span>
                  <Icon name="check" />
                </div>
              )}
            </div>
            <div className="detail-purchase">
              <div>
                <small>{t("PRICE", "ราคา")}</small>
                <strong>฿{selected.price}</strong>
                <span>{t("per", "ต่อ")} {selectedCopy.unit}</span>
              </div>
              <div className="quantity-control" role="group" aria-label={t("Quantity selector", "เลือกจำนวนสินค้า")}>
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label={decreaseLabel}><Icon name="minus" /></button>
                <span><small>{t("QTY", "จำนวน")}</small>{quantity}</span>
                <button onClick={() => setQuantity(Math.min(selected.stock ?? 1, quantity + 1))} aria-label={increaseLabel}><Icon name="plus" /></button>
              </div>
            </div>
            <button className="primary-button sticky-action" onClick={addToCart}>
              <Icon name="bag" /> {addToCartLabel} <span>฿{selected.price * quantity}</span>
            </button>
          </div>
        )}

        {screen === "cart" && (
          <div className="screen-content app-screen">
            <Header title={t("Your cart", "ตะกร้าของคุณ")} back="products" />
            <section className="screen-heading compact cart-heading">
              <span className="eyebrow">{t("YOUR ESSENTIALS", "สินค้าที่คุณเลือก")}</span>
              <h2>{cart.length ? t("Ready when you are", "ตรวจสอบสินค้าก่อนชำระเงิน") : t("Your cart is empty", "ตะกร้าของคุณยังว่างอยู่")}</h2>
              <p>{cart.length ? t(`${cartCount} ${cartCount === 1 ? "item" : "items"} selected`, `เลือกสินค้าแล้ว ${cartCount} รายการ`) : t("Choose an essential to get started.", "เลือกสินค้าที่ต้องการเพื่อเริ่มต้น")}</p>
            </section>
            {cart.length ? (
              <>
                <div className="cart-list">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <ProductVisual product={item} alt={productCopy(item).name} />
                      <div className="cart-item-copy">
                        <small>{item.brand}</small>
                        <h3>{productCopy(item).name}</h3>
                        <p>{productCopy(item).unit}{item.length ? ` · ${productLength(item.length)} · ${t("Wet wipe included", "แถมทิชชูเปียก")}` : ""}</p>
                        <strong>฿{item.price * item.quantity}</strong>
                      </div>
                      <div className="cart-quantity">
                        <button onClick={() => changeCartQuantity(item.id, -1)} aria-label={`${decreaseLabel}: ${productCopy(item).name}`}><Icon name="minus" size={17} /></button>
                        <span>{item.quantity}</span>
                        <button onClick={() => changeCartQuantity(item.id, 1)} aria-label={`${increaseLabel}: ${productCopy(item).name}`}><Icon name="plus" size={17} /></button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="order-summary">
                  <div><span>{t("Subtotal", "รวมค่าสินค้า")}</span><span>฿{total}</span></div>
                  <div><span>{t("Service fee", "ค่าบริการ")}</span><span>฿0</span></div>
                  <div className="total-row"><strong>{totalLabel}</strong><strong>฿{total} {currency}</strong></div>
                </div>
                <div className="cart-actions">
                  <button className="outline-button" onClick={() => setScreen("products")}>{t("Continue shopping", "เลือกสินค้าเพิ่ม")}</button>
                  <button className="primary-button" onClick={() => setScreen("payment")}>{t("Proceed to payment", "ไปชำระเงิน")} <span>›</span></button>
                </div>
              </>
            ) : (
              <div className="empty-cart">
                <div><Icon name="bag" size={52} /></div>
                <button className="primary-button" onClick={() => setScreen("products")}>{t("Browse essentials", "เลือกดูสินค้า")}</button>
              </div>
            )}
          </div>
        )}

        {screen === "payment" && (
          <div className="screen-content app-screen">
            <Header title={t("Payment", "ชำระเงิน")} back="cart" />
            <section className="screen-heading compact payment-heading">
              <span className="eyebrow">{t("TOTAL TO PAY", "ยอดที่ต้องชำระ")}</span>
              <h2>฿{total} <small>{currency}</small></h2>
              <p>{t("Choose a payment method", "เลือกวิธีชำระเงิน")}</p>
            </section>
            <div className="payment-tabs" role="group" aria-label={t("Payment method", "วิธีชำระเงิน")}>
              <button aria-pressed={paymentMethod === "qr"} className={paymentMethod === "qr" ? "active" : ""} onClick={() => setPaymentMethod("qr")}>
                <Icon name="qr" /> {t("QR Payment", "สแกนจ่าย")}<small>PromptPay</small>
              </button>
              <button aria-pressed={paymentMethod === "cash"} className={paymentMethod === "cash" ? "active" : ""} onClick={() => setPaymentMethod("cash")}>
                <Icon name="cash" /> {t("Cash Payment", "จ่ายเงินสด")}<small>{t("Banknotes & coins", "ธนบัตรและเหรียญ")}</small>
              </button>
            </div>
            {paymentMethod === "qr" ? (
              <div className="payment-panel">
                <div className="promptpay-title"><span className="promptpay-mark" /> PromptPay</div>
                <div className="qr-code" role="img" aria-label={t("PromptPay QR code", "คิวอาร์โค้ด PromptPay")}>
                  <span className="qr-corner a" /><span className="qr-corner b" /><span className="qr-corner c" />
                  <span className="qr-pattern" />
                  <div className="qr-logo">P</div>
                </div>
                <h3>{t("Scan to pay", "สแกนเพื่อชำระ")} ฿{total}</h3>
                <p>{t("Open your banking app and scan the QR code.", "เปิดแอปธนาคารแล้วสแกนคิวอาร์โค้ด")}</p>
                <div className="payment-timer"><i /><span>{t("Waiting for payment", "กำลังรอชำระเงิน")}</span><strong>04:32</strong></div>
              </div>
            ) : (
              <div className="payment-panel cash-panel">
                <div className="cash-slot"><span /><span /><span /></div>
                <h3>{t("Insert cash into the slot below", "ใส่เงินสดในช่องด้านล่าง")}</h3>
                <p>{t("Accepted: ฿20, ฿50, ฿100 notes and ฿1, ฿2, ฿5, ฿10 coins", "รับธนบัตร 20, 50 และ 100 บาท และเหรียญ 1, 2, 5 และ 10 บาท")}</p>
                <div className="cash-progress"><span>{t("Inserted", "ยอดเงินที่ใส่")}</span><strong>฿0 / ฿{total}</strong><i /></div>
              </div>
            )}
            <div className="secure-note"><Icon name="check" size={17} /> {t("Secure payment · No payment details are stored", "ชำระเงินอย่างปลอดภัย · ไม่จัดเก็บข้อมูลการชำระเงิน")}</div>
            <button className="primary-button sticky-action" onClick={() => setScreen("paid")}>
              {paymentMethod === "qr" ? t("I’ve completed payment", "ชำระเงินแล้ว") : t("Simulate cash inserted", "จำลองการใส่เงินสด")} <span>›</span>
            </button>
          </div>
        )}

        {screen === "paid" && (
          <div className="screen-content centered-screen">
            <div className="success-rings">
              <span /><span />
              <div><Icon name="check" size={50} /></div>
            </div>
            <span className="eyebrow">{t("PAYMENT CONFIRMED", "ชำระเงินเรียบร้อย")}</span>
            <h2>{t("Thank you", "ขอบคุณค่ะ")}</h2>
            <p>{t("Your payment of", "ชำระเงินจำนวน")} <strong>฿{total}</strong> {t("was successful.", "เรียบร้อยแล้ว")}</p>
            <div className="receipt-card">
              <span>{t("Order", "คำสั่งซื้อ")}</span><strong>#PD-{String(6241 + cartCount).padStart(4, "0")}</strong>
              <span>{t("Items", "จำนวนสินค้า")}</span><strong>{cartCount}</strong>
              <span>{totalLabel}</span><strong>฿{total} {currency}</strong>
            </div>
            <button className="primary-button" onClick={() => setScreen("dispensing")}>{t("Collect my essentials", "รับสินค้า")} <span>›</span></button>
          </div>
        )}

        {screen === "dispensing" && (
          <div className="screen-content centered-screen dispensing-screen">
            <span className="eyebrow">{t("ORDER READY", "สินค้าพร้อมรับ")}</span>
            <h2>{t("Your essentials are ready!", "สินค้าของคุณพร้อมรับแล้ว!")}</h2>
            <p>{t("Please collect your items from the tray below.", "กรุณารับสินค้าจากช่องด้านล่าง")}</p>
            <div className="machine-illustration">
              <div className="machine-top">
                <span className="mini-brand">PADORA</span>
                <div className="machine-window">
                  <div className="falling-pack" aria-hidden="true">P</div>
                  <i />
                </div>
                <div className="machine-slot"><span /></div>
              </div>
              <div className="collect-tray"><span>{t("COLLECT HERE", "รับสินค้าที่นี่")}</span><div className="ready-pack">PADORA</div></div>
            </div>
            <div className="collection-note"><span><Icon name="bag" /></span><p><strong>{t("Check the collection tray", "ตรวจสอบช่องรับสินค้า")}</strong><small>{t("The flap will unlock automatically", "ฝาช่องรับสินค้าจะปลดล็อกอัตโนมัติ")}</small></p></div>
            <button
              className="primary-button"
              onClick={() => {
                setComfortIndex(Math.floor(Math.random() * comfortNotes.length));
                setScreen("comfort");
              }}
            >
              {t("Finish", "เสร็จสิ้น")}
            </button>
          </div>
        )}

        {screen === "comfort" && (
          <div className="screen-content centered-screen comfort-screen">
            <div className="comfort-copy">
              <div className="comfort-art">
                <img src="/assets/padora-logo-transparent.png" alt="PADORA" className="comfort-logo" />
                <span className="spark s1">✦</span>
                <span className="spark s2">✦</span>
              </div>
              <span className="eyebrow">{t("A LITTLE NOTE FOR YOU", "ข้อความเล็ก ๆ ถึงคุณ")}</span>
              <h2>“{comfortNotes[comfortIndex][thai ? 1 : 0]}”</h2>
              <p>{t("Take care, and have a gentle day.", "ดูแลตัวเองนะ ขอให้วันนี้เป็นวันที่ดีของคุณ")}</p>
              <div className="care-seal"><Icon name="sparkle" size={20} /> {t("PADORA CARE", "ด้วยความห่วงใยจาก PADORA")}</div>
            </div>
            <button className="primary-button focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--berry-dark)]" onClick={reset}>{t("Done", "เสร็จแล้ว")}</button>
          </div>
        )}

        {screen === "nearby" && (
          <div className="screen-content app-screen">
            <Header title={t("Find nearby", "ค้นหาตู้ใกล้เคียง")} back="products" />
            <div className="unavailable-banner">
              <div className="unavailable-visual"><ProductVisual product={selected} alt={selectedCopy.name} /></div>
              <div><span className="eyebrow">{t("CURRENTLY UNAVAILABLE", unavailable)}</span><h2>{selectedCopy.name}</h2><p>{t("This size is sold out at this machine.", "สินค้าขนาดนี้หมดที่ตู้นี้")}</p></div>
            </div>
            <button className="primary-button find-machines-button" onClick={() => setShowNearbyMachines(true)}>
              <Icon name="location" /> {t("Find Nearby Machines", "ค้นหาตู้ใกล้เคียง")} <span>›</span>
            </button>
            {showNearbyMachines ? (
              <div className="nearby-results">
                <label className="search-field">
                  <Icon name="search" />
                  <input value={search} onChange={(event) => setSearch(event.target.value)} aria-label={t("Search campus locations", "ค้นหาจุดติดตั้งในมหาวิทยาลัย")} placeholder={t("Search building or machine", "ค้นหาชื่ออาคารหรือตู้จำหน่าย")} />
                </label>
                <div className="nearby-title"><div><h3>{t("Nearby PADORA machines", "ตู้ PADORA ใกล้เคียง")}</h3><p>{t("Assumption University · Suvarnabhumi", "มหาวิทยาลัยอัสสัมชัญ · วิทยาเขตสุวรรณภูมิ")}</p></div><button className="min-h-11 shrink-0 rounded px-2 text-sm! focus-visible:outline-2" aria-haspopup="dialog" onClick={() => setShowMap(true)}>{t("Map view", "ดูแผนที่")}</button></div>
                <div className="machine-list">
                  {filteredMachines.map((machine) => (
                    <article className={`machine-card ${machine.stock ? "" : "unavailable-location"}`} key={machine.name}>
                      <span className="location-pin"><Icon name="location" /></span>
                      <span className="machine-copy">
                        <strong>{t(machine.name, machine.thaiName)}</strong>
                        <small>{t(machine.floor, machine.thaiFloor)}</small>
                        <span><i className={machine.stock ? "" : "empty"} /> {selectedCopy.name}: {machine.stock ? t(`In stock · ${machine.stock} left`, `มีสินค้า · เหลือ ${machine.stock} ชิ้น`) : unavailable}</span>
                      </span>
                      <span className="distance">{t(`${machine.minutes} min`, `${machine.minutes} นาที`)}<small>{t("walk", "เดิน")}</small></span>
                    </article>
                  ))}
                  {!filteredMachines.length && <div className="no-results">{t("No machines found. Try another building name.", "ไม่พบตู้จำหน่าย ลองค้นหาชื่ออาคารอื่น")}</div>}
                </div>
                <div className="location-note"><Icon name="location" size={18} /> {t("Sample availability · Not live", "ข้อมูลสต็อกตัวอย่าง · ไม่ใช่ข้อมูลปัจจุบัน")}</div>
              </div>
            ) : (
              <div className="nearby-prompt">
                <Icon name="location" size={28} />
                <p><strong>{t("Find another campus machine", "ค้นหาตู้อื่นในมหาวิทยาลัย")}</strong><span>{t("See building names, estimated walking times, and sample stock.", "ดูชื่ออาคาร เวลาเดินโดยประมาณ และข้อมูลสต็อกตัวอย่าง")}</span></p>
              </div>
            )}
            <button className="outline-button sticky-action" onClick={() => { setProductSearch(""); setScreen("products"); }}>{t("Choose a different product", "เลือกสินค้าอื่น")}</button>
            {showMap && (
              <dialog
                ref={mapDialog}
                onClose={() => { setShowMap(false); setMapExpanded(false); }}
                onCancel={(event) => {
                  if (mapExpanded) {
                    event.preventDefault();
                    void toggleMapFullscreen();
                  }
                }}
                className={`map-overlay m-auto max-h-none max-w-none backdrop:bg-black/40 ${mapExpanded ? "map-overlay-expanded" : ""}`}
                aria-labelledby="campus-map-title"
              >
                <div ref={mapPanel} className={`flex min-h-0 flex-1 flex-col ${mapExpanded ? "map-panel-expanded bg-[var(--cream)]" : ""}`}>
                  <div className={`map-header ${mapExpanded ? "px-3" : ""}`}>
                    <button className="icon-button focus-visible:outline-2" autoFocus onClick={() => mapDialog.current?.close()} aria-label={t("Close map", "ปิดแผนที่")}><Icon name="arrow" /></button>
                    <div><h2 id="campus-map-title">{t("Campus map", "แผนที่มหาวิทยาลัย")}</h2></div>
                    <button type="button" className="flex min-h-11 items-center gap-2 rounded-xl border border-[var(--line)] bg-white px-2 text-sm font-semibold text-[var(--berry-dark)] focus-visible:outline-2" onClick={() => void toggleMapFullscreen()}>
                      <Icon name={mapExpanded ? "collapse" : "expand"} size={18} />
                      {mapExpanded ? t("Exit full screen", "ออกจากเต็มหน้าจอ") : t("Full screen", "เต็มหน้าจอ")}
                    </button>
                  </div>
                  <div className={`campus-map-wrap relative ${mapExpanded ? "m-0! rounded-none! border-0! shadow-none!" : ""}`}>
                    {mapImageFailed ? (
                      <p className="p-4 text-sm text-[var(--ink)]">{t("The map could not load. View the location list for building and walking details.", "โหลดแผนที่ไม่ได้ โปรดดูรายการสถานที่เพื่อดูข้อมูลอาคารและเวลาเดิน")}</p>
                    ) : (
                      <>
                        <img src="/assets/au-campus-four-locations.png" alt={t("Assumption University campus map showing MSME, AR, CL, and Dorm", "แผนที่มหาวิทยาลัยอัสสัมชัญ แสดงอาคาร MSME, AR, CL และหอพัก")} onError={() => setMapImageFailed(true)} />
                        {thai && (
                          <svg viewBox="0 0 1024 1535" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
                            <rect x="438" y="190" width="125" height="52" rx="25" fill="#9d3f5c" />
                            <text x="500" y="218" textAnchor="middle" dominantBaseline="central" fontSize="30" fontWeight="700" fill="white">หอพัก</text>
                          </svg>
                        )}
                      </>
                    )}
                  </div>
                  {!mapExpanded && (
                    <>
                      <div className="map-legend">
                        <p className="text-sm!">{t("Locations shown:", "สถานที่บนแผนที่:")} <strong>{t("MSME, AR, CL, and Dorm", "อาคาร MSME, AR, CL และหอพัก")}</strong></p>
                      </div>
                      <button className="primary-button map-done" onClick={() => mapDialog.current?.close()}>{t("View location list", "ดูรายการสถานที่")}</button>
                    </>
                  )}
                </div>
              </dialog>
            )}
          </div>
        )}

      </section>
    </main>
  );
}

export default App;
