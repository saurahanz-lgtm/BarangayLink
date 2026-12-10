"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { Html5Qrcode } from "html5-qrcode";
import type { DemoData, Fulfillment, Order, OrderStatus, Product, Role, Store } from "@/lib/marketplace";

const initialStores: Store[] = [
  { id: "s1", name: "Lola Nena’s Kitchen", category: "Home-cooked meals", neighborhood: "Poblacion", emoji: "🍲", accent: "#f7e3cf", rating: 4.9, approved: true },
  { id: "s2", name: "The Daily Basket", category: "Fresh produce", neighborhood: "San Roque", emoji: "🥬", accent: "#dcebd8", rating: 4.8, approved: true },
  { id: "s3", name: "Kape’t Kakanin", category: "Coffee & merienda", neighborhood: "Santa Cruz", emoji: "☕", accent: "#eee0d5", rating: 4.9, approved: true },
  { id: "s4", name: "Tahi ni Aling Tess", category: "Handmade goods", neighborhood: "Poblacion", emoji: "🧶", accent: "#eadcf0", rating: 5.0, approved: true },
  { id: "s5", name: "Kuya Ben’s Bakery", category: "Bread & pastries", neighborhood: "San Roque", emoji: "🥐", accent: "#f3e8c8", rating: 4.7, approved: true },
  { id: "s6", name: "Munting Halaman", category: "Plants & garden", neighborhood: "Santa Cruz", emoji: "🪴", accent: "#dcebe8", rating: 4.8, approved: false },
];
const initialProducts: Product[] = [
  { id: "p1", name: "Chicken adobo meal", category: "Meals", price: 125, storeId: "s1", emoji: "🍗", description: "Slow-cooked family recipe, rice included.", stock: 12 },
  { id: "p2", name: "Pancit bihon tray", category: "Meals", price: 280, storeId: "s1", emoji: "🍜", description: "Good for sharing, freshly made to order.", stock: 7 },
  { id: "p3", name: "Fresh mangoes · 1 kg", category: "Produce", price: 95, storeId: "s2", emoji: "🥭", description: "Sweet, locally sourced and picked today.", stock: 20 },
  { id: "p4", name: "Seasonal veggie bundle", category: "Produce", price: 120, storeId: "s2", emoji: "🥦", description: "A colorful bundle from nearby farms.", stock: 15 },
  { id: "p5", name: "Iced latte", category: "Drinks", price: 110, storeId: "s3", emoji: "🧋", description: "Smooth local roast over ice.", stock: 18 },
  { id: "p6", name: "Ube cheese pandesal · 6", category: "Bakery", price: 90, storeId: "s5", emoji: "🥯", description: "Soft, warm and baked this morning.", stock: 10 },
  { id: "p7", name: "Handwoven market tote", category: "Handmade", price: 350, storeId: "s4", emoji: "👜", description: "Reusable, locally made with care.", stock: 5 },
  { id: "p8", name: "Puto bumbong · 4 pcs", category: "Merienda", price: 100, storeId: "s3", emoji: "🍡", description: "A classic favorite with coconut.", stock: 9 },
];
const initialOrders: Order[] = [
  { id: "BL-1042", storeId: "s1", items: [{ productId: "p1", name: "Chicken adobo meal", quantity: 2, price: 125 }], total: 250, status: "Ready for pickup", fulfillment: "Pickup", customer: "Maria Santos", createdAt: "Today, 10:42 AM" },
  { id: "BL-1039", storeId: "s2", items: [{ productId: "p3", name: "Fresh mangoes · 1 kg", quantity: 1, price: 95 }], total: 95, status: "Preparing", fulfillment: "Reservation", customer: "You", createdAt: "Yesterday, 4:18 PM" },
];
const seed: DemoData = { stores: initialStores, products: initialProducts, orders: initialOrders, cart: {}, fulfillment: "Pickup", fulfillmentOptions: ["Pickup", "Reservation", "Delivery"] };
const money = (amount: number) => `₱${amount.toLocaleString("en-PH")}`;

function Icon({ children }: { children: React.ReactNode }) { return <span className="nav-icon" aria-hidden="true">{children}</span>; }

export default function Home() {
  const [data, setData] = useState<DemoData>(seed);
  const [ready, setReady] = useState(false);
  const [role, setRole] = useState<Role>("Customer");
  const [tab, setTab] = useState("Discover");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Everything");
  const [notice, setNotice] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [customerName, setCustomerName] = useState("Maria Santos");
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [showScanner, setShowScanner] = useState(false);
  const [scannerInput, setScannerInput] = useState("");
  const [qrUrls, setQrUrls] = useState<Record<string, string>>({});
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [productCategory, setProductCategory] = useState("Meals");
  const [productDescription, setProductDescription] = useState("");
  const [productStock, setProductStock] = useState("10");
  const [productImage, setProductImage] = useState("");
  const [showAddStore, setShowAddStore] = useState(false);
  const [storeName, setStoreName] = useState("");
  const [storeCategory, setStoreCategory] = useState("");
  const [storeNeighborhood, setStoreNeighborhood] = useState("");
  const [storeOwnerName, setStoreOwnerName] = useState("");
  const [storeIdType, setStoreIdType] = useState<"Valid ID" | "Barangay ID" | "PhilSys ID" | "Driver's License">("Barangay ID");
  const [storeIdNumber, setStoreIdNumber] = useState("");
  const [storePermitImage, setStorePermitImage] = useState("");
  const [editingProductId, setEditingProductId] = useState("");
  const [ownerOrderFilter, setOwnerOrderFilter] = useState<"All" | "New" | "Preparing" | "Completed">("All");
  const [assistantActive, setAssistantActive] = useState(true);
  const [assistantOrderAccess, setAssistantOrderAccess] = useState(true);
  const [assistantProductAccess, setAssistantProductAccess] = useState(true);
  const [showReport, setShowReport] = useState(false);
  const [reportText, setReportText] = useState("");
  const [communityReports, setCommunityReports] = useState<string[]>([]);
  const [authenticated, setAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [authMode, setAuthMode] = useState<"signup" | "login">("signup");
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [pendingMessage, setPendingMessage] = useState("");
  const [pendingAccounts, setPendingAccounts] = useState<Record<string, { password: string; name: string }>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem("barangaylink-demo");
      if (saved) setData({ ...seed, ...JSON.parse(saved) as Partial<DemoData> });
      let accounts: Record<string, { password: string; role: Role; name: string; status: "approved" }> = {};
      try {
        accounts = JSON.parse(localStorage.getItem("barangaylink-accounts") ?? "{}");
      } catch {}
      if (!accounts["admin@barangaylink.ph"]) {
        accounts["admin@barangaylink.ph"] = {
          password: "admin2026",
          role: "Admin",
          name: "Barangay Administrator",
          status: "approved",
        };
        localStorage.setItem("barangaylink-accounts", JSON.stringify(accounts));
      }
      try {
        setPendingAccounts(JSON.parse(localStorage.getItem("barangaylink-pending-accounts") ?? "{}"));
      } catch {
        setPendingAccounts({});
      }
      const session = localStorage.getItem("barangaylink-session");
      if (session) {
        const savedSession = JSON.parse(session) as { role: Role; name: string };
        const savedAccounts = JSON.parse(localStorage.getItem("barangaylink-accounts") ?? "{}") as Record<string, { role: Role; name: string; status?: "approved" }>;
        const approved = Object.values(savedAccounts).find((account) => account.role === savedSession.role && account.name === savedSession.name && account.status === "approved");
        if (approved) {
          setRole(savedSession.role);
          setCustomerName(savedSession.name);
          setTab(savedSession.role === "Customer" ? "Discover" : "Overview");
          setAuthenticated(true);
        } else {
          localStorage.removeItem("barangaylink-session");
        }
      }
    } catch { /* Start with demo data if saved state is unavailable. */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem("barangaylink-demo", JSON.stringify(data));
  }, [data, ready]);

  const liveStores = data.stores.filter((store) => store.approved);
  const visibleProducts = useMemo(() => data.products.filter((product) => {
    const store = data.stores.find((item) => item.id === product.storeId);
    return store?.approved && (category === "Everything" || product.category === category)
      && `${product.name} ${product.description} ${store.name}`.toLowerCase().includes(query.toLowerCase());
  }), [category, data.products, data.stores, query]);
  const cartEntries = data.products.filter((product) => data.cart[product.id] > 0);
  const cartCount = Object.values(data.cart).reduce((sum, quantity) => sum + quantity, 0);
  const cartTotal = cartEntries.reduce((sum, product) => sum + product.price * data.cart[product.id], 0);
  const cartByStore = cartEntries.reduce<Record<string, Product[]>>((groups, product) => {
    (groups[product.storeId] ??= []).push(product);
    return groups;
  }, {});
  const ownerStore = data.stores.find((store) => store.id === "s1")!;
  const ownerOrders = data.orders.filter((order) => order.storeId === ownerStore.id);
  const customerOrders = data.orders.filter((order) => order.customer === "You" || order.customer === customerName);
  const categories = ["Everything", ...Array.from(new Set(data.products.map((product) => product.category)))];
  const customerOrderSignature = customerOrders.map((order) => `${order.id}:${order.status}`).join("|");

  useEffect(() => {
    let cancelled = false;
    Promise.all(customerOrders.map(async (order) => {
      const url = await QRCode.toDataURL(`BARANGAYLINK|${order.id}`, {
        width: 180,
        margin: 1,
        color: { dark: "#20352c", light: "#ffffff" },
      });
      return [order.id, url] as const;
    })).then((entries) => {
      if (!cancelled) setQrUrls(Object.fromEntries(entries));
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [customerOrderSignature]);

  useEffect(() => {
    if (!showScanner) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const scanner = new Html5Qrcode("barangaylink-scanner");
      scannerRef.current = scanner;
      scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => completeScannedOrder(decodedText),
        () => {},
      ).catch(() => {
        setNotice("Camera is unavailable. Enter the order ID below.");
      });
    }, 100);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {}).finally(() => {
          scannerRef.current?.clear();
        });
        scannerRef.current = null;
      }
    };
  }, [showScanner]);

  function updateData(updater: (current: DemoData) => DemoData) { setData((current) => updater(current)); }
  function addToCart(product: Product) {
    if (product.stock <= (data.cart[product.id] ?? 0)) {
      setNotice(`${product.name} has no more available stock`);
      window.setTimeout(() => setNotice(""), 2400);
      return;
    }
    updateData((current) => ({ ...current, cart: { ...current.cart, [product.id]: (current.cart[product.id] ?? 0) + 1 } }));
    setNotice(`${product.name} added to your basket`);
    window.setTimeout(() => setNotice(""), 2400);
  }
  function changeQuantity(productId: string, amount: number) {
    updateData((current) => {
      const product = current.products.find((item) => item.id === productId);
      const currentQuantity = current.cart[productId] ?? 0;
      if (amount > 0 && product && currentQuantity >= product.stock) return current;
      const next = { ...current.cart, [productId]: (current.cart[productId] ?? 0) + amount };
      if (next[productId] <= 0) delete next[productId];
      return { ...current, cart: next };
    });
  }
  function toggleFulfillmentOption(option: Fulfillment) {
    const currentOptions = data.fulfillmentOptions ?? seed.fulfillmentOptions;
    if (currentOptions.includes(option) && currentOptions.length === 1) {
      setNotice("Keep at least one collection option available.");
      window.setTimeout(() => setNotice(""), 2400);
      return;
    }
    updateData((current) => {
      const options = current.fulfillmentOptions ?? seed.fulfillmentOptions;
      const next = options.includes(option) ? options.filter((item) => item !== option) : [...options, option];
      return { ...current, fulfillmentOptions: next, fulfillment: next.includes(current.fulfillment) ? current.fulfillment : next[0] };
    });
  }
  function placeOrder() {
    const unavailable = cartEntries.find((product) => data.cart[product.id] > product.stock);
    if (unavailable) {
      setNotice(`${unavailable.name} does not have enough stock. Please adjust your basket.`);
      setShowCheckout(false);
      return;
    }
    const newOrders: Order[] = Object.entries(cartByStore).map(([storeId, products], index) => {
      const items = products.map((product) => ({ productId: product.id, name: product.name, quantity: data.cart[product.id], price: product.price }));
      const baseId = Date.now().toString(36).toUpperCase();
      return {
        id: `BL-${baseId.slice(-5)}-${index + 1}`, storeId, items,
        total: items.reduce((sum, item) => sum + item.price * item.quantity, 0), status: "New", fulfillment: data.fulfillment,
        paymentMethod: "COD", inventoryDeducted: false, customer: customerName, createdAt: "Just now",
      };
    });
    updateData((current) => ({ ...current, orders: [...newOrders, ...current.orders], cart: {} }));
    setShowCheckout(false);
    setTab("Orders");
    setRole("Customer");
    setNotice(`${newOrders.length} COD ${newOrders.length === 1 ? "order" : "orders"} placed. Scan the order QR after successful delivery.`);
    window.setTimeout(() => setNotice(""), 4200);
  }
  function updateOrder(id: string, status: OrderStatus) {
    updateData((current) => {
      const order = current.orders.find((item) => item.id === id);
      if (!order) return current;
      const shouldDeduct = status === "Completed" && !order.inventoryDeducted;
      const products = shouldDeduct
        ? current.products.map((product) => {
            const sold = order.items.find((item) => item.productId === product.id);
            return sold ? { ...product, stock: Math.max(0, product.stock - sold.quantity) } : product;
          })
        : current.products;
      return {
        ...current,
        products,
        orders: current.orders.map((item) => item.id === id
          ? { ...item, status, inventoryDeducted: shouldDeduct ? true : item.inventoryDeducted }
          : item),
      };
    });
  }
  function rejectOrCancelOrder(id: string) {
    updateOrder(id, "Cancelled");
    setNotice(`${id} was cancelled and any reserved stock was restored.`);
  }
  function deleteProduct(productId: string) {
    updateData((current) => ({
      ...current,
      products: current.products.filter((product) => product.id !== productId),
      cart: Object.fromEntries(Object.entries(current.cart).filter(([id]) => id !== productId)),
    }));
    setNotice("Product removed from the marketplace.");
  }
  function completeScannedOrder(decodedText: string) {
    const orderId = decodedText.includes("|") ? decodedText.split("|").pop()?.trim() : decodedText.trim();
    if (!orderId) return;
    const order = ownerOrders.find((item) => item.id === orderId);
    if (!order) {
      setNotice(`Order ${orderId} was not found for this store.`);
      window.setTimeout(() => setNotice(""), 3000);
      return;
    }
    if (order.status === "Completed") {
      setNotice(`${orderId} was already completed.`);
      setShowScanner(false);
      return;
    }
    updateOrder(orderId, "Completed");
    setShowScanner(false);
    setScannerInput("");
    setNotice(`Delivery successful — ${orderId} completed and inventory updated.`);
    window.setTimeout(() => setNotice(""), 4200);
  }
  function approveStore(id: string) {
    updateData((current) => ({ ...current, stores: current.stores.map((store) => store.id === id ? { ...store, approved: true } : store) }));
  }
  function approveAccount(email: string, assignedRole: Role) {
    const pending = pendingAccounts[email];
    if (!pending) return;
    let accounts: Record<string, { password: string; role: Role; name: string; status: "approved" }> = {};
    try {
      accounts = JSON.parse(localStorage.getItem("barangaylink-accounts") ?? "{}");
    } catch {}
    accounts[email] = {
      password: pending.password,
      role: assignedRole,
      name: pending.name,
      status: "approved",
    };
    localStorage.setItem("barangaylink-accounts", JSON.stringify(accounts));
    const nextPending = { ...pendingAccounts };
    delete nextPending[email];
    setPendingAccounts(nextPending);
    localStorage.setItem("barangaylink-pending-accounts", JSON.stringify(nextPending));
    setNotice(`${pending.name} was approved as ${assignedRole}.`);
  }
  function rejectAccount(email: string) {
    const nextPending = { ...pendingAccounts };
    delete nextPending[email];
    setPendingAccounts(nextPending);
    localStorage.setItem("barangaylink-pending-accounts", JSON.stringify(nextPending));
    setNotice("Registration was rejected.");
  }
  function readImage(event: React.ChangeEvent<HTMLInputElement>, target: "product" | "store") {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice("Please select a real image file.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setNotice("Image is too large. Use an image smaller than 4 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (target === "product") setProductImage(String(reader.result));
      else setStorePermitImage(String(reader.result));
    };
    reader.readAsDataURL(file);
  }
  function createProduct(event: React.FormEvent) {
    event.preventDefault();
    if (!productName.trim() || Number(productPrice) <= 0 || Number(productStock) < 0 || !productImage) {
      setNotice("Add a real item photo, name, price, and stock quantity.");
      return;
    }
    const product: Product = {
      id: editingProductId || `p${Date.now()}`,
      name: productName.trim(),
      category: productCategory,
      price: Number(productPrice),
      storeId: ownerStore.id,
      emoji: "📦",
      imageUrl: productImage,
      description: productDescription.trim() || "Fresh from our neighborhood store.",
      stock: Number(productStock),
    };
    updateData((current) => ({
      ...current,
      products: editingProductId
        ? current.products.map((item) => item.id === editingProductId ? product : item)
        : [product, ...current.products],
    }));
    setProductName("");
    setProductPrice("");
    setProductDescription("");
    setProductStock("10");
    setProductCategory("Meals");
    setProductImage("");
    setEditingProductId("");
    setShowAddProduct(false);
    setNotice("Your new product is live in the marketplace"); window.setTimeout(() => setNotice(""), 2400);
  }
  function registerStore(event: React.FormEvent) {
    event.preventDefault();
    if (!storeName.trim() || !storeCategory.trim() || !storeNeighborhood.trim() || !storeOwnerName.trim() || !storeIdNumber.trim() || !storePermitImage) {
      setNotice("Complete the owner, store, valid ID, and permit requirements.");
      return;
    }
    const store: Store = {
      id: `s${Date.now()}`,
      name: storeName.trim(),
      category: storeCategory.trim(),
      neighborhood: storeNeighborhood.trim(),
      emoji: "🏪",
      accent: "#e4eee4",
      rating: 5,
      approved: true,
      ownerName: storeOwnerName.trim(),
      idType: storeIdType,
      idNumber: storeIdNumber.trim(),
      permitUrl: storePermitImage,
      registeredByAdmin: true,
    };
    updateData((current) => ({ ...current, stores: [store, ...current.stores] }));
    setStoreName("");
    setStoreCategory("");
    setStoreNeighborhood("");
    setStoreOwnerName("");
    setStoreIdNumber("");
    setStorePermitImage("");
    setShowAddStore(false);
    setNotice(`${store.name} was registered and approved by the admin.`);
    window.setTimeout(() => setNotice(""), 4200);
  }

  const nav = role === "Customer"
    ? [{ label: "Discover", icon: "⌕" }, { label: "My orders", icon: "▤" }, { label: "Basket", icon: "🛍", badge: cartCount }]
    : role === "Store owner"
      ? [{ label: "Overview", icon: "▦" }, { label: "Products", icon: "◇" }, { label: "Orders", icon: "▤" }, { label: "Settings", icon: "⚙" }]
      : [{ label: "Overview", icon: "▦" }, { label: "Accounts", icon: "♙" }, { label: "Stores", icon: "⌂" }, { label: "Reports", icon: "▤" }];

  function setNavigation(item: string) {
    if (item === "My orders") setTab("Orders");
    else if (item === "Basket") setTab("Basket");
    else setTab(item);
  }

  function signIn(event: React.FormEvent) {
    event.preventDefault();
    const email = loginEmail.trim().toLowerCase();
    let accounts: Record<string, { password: string; role: Role; name: string; status?: "approved" }> = {};
    try {
      accounts = JSON.parse(localStorage.getItem("barangaylink-accounts") ?? "{}");
    } catch {
      accounts = {};
    }
    const account = accounts[email];
    if (!account) {
      setLoginError("Hindi natagpuan ang account.");
      return;
    }
    if (account.status !== "approved") {
      setLoginError("Naghihintay pa ang account sa pag-apruba ng barangay admin.");
      setPendingMessage("Naka-submit na ang iyong registration. Hintayin ang admin approval.");
      return;
    }
    if (account.password !== loginPassword) {
      setLoginError("Hindi tama ang email o password, o walang account sa device na ito.");
      return;
    }
    setLoginError("");
    setRole(account.role);
    setCustomerName(account.name);
    setTab(account.role === "Customer" ? "Discover" : "Overview");
    setAuthenticated(true);
    localStorage.setItem("barangaylink-session", JSON.stringify({ role: account.role, name: account.name }));
  }

  function signUp(event: React.FormEvent) {
    event.preventDefault();
    const email = signupEmail.trim().toLowerCase();
    if (!signupName.trim() || !email || signupPassword.length < 6) {
      setLoginError("Punan ang pangalan at gumamit ng password na may hindi bababa sa 6 characters.");
      return;
    }
    let accounts: Record<string, { password: string; role: Role; name: string; status?: "approved" }> = {};
    try {
      accounts = JSON.parse(localStorage.getItem("barangaylink-accounts") ?? "{}");
    } catch {
      accounts = {};
    }
    let pending: Record<string, { password: string; name: string }> = {};
    try {
      pending = JSON.parse(localStorage.getItem("barangaylink-pending-accounts") ?? "{}");
    } catch {}
    if (accounts[email] || pending[email]) {
      setLoginError("Mayroon nang account gamit ang email na ito.");
      return;
    }
    pending[email] = { password: signupPassword, name: signupName.trim() };
    localStorage.setItem("barangaylink-pending-accounts", JSON.stringify(pending));
    setPendingAccounts(pending);
    setPendingMessage("Naka-submit na ang iyong registration. Hindi ka maaaring mag-access ng dashboard hangga’t hindi ka inaaprubahan ng barangay admin.");
    setLoginError("");
    setSignupName("");
    setSignupEmail("");
    setSignupPassword("");
  }

  function signOut() {
    localStorage.removeItem("barangaylink-session");
    setAuthenticated(false);
    setRole("Customer");
    setTab("Discover");
    setLoginEmail("");
    setLoginPassword("");
    setLoginError("");
    setPendingMessage("");
    setAuthMode("signup");
  }

  if (!authenticated) {
    return (
      <main className="login-page">
        <section className="login-visual" aria-hidden="true">
          <a className="login-brand" href="#"><span className="brand-mark">b<span>.</span></span><span className="brand-name">barangay<span>link</span></span></a>
          <div className="login-visual-copy">
            <span className="eyebrow">LOCAL GOODS · LOCAL PEOPLE</span>
            <h1>Malapit sa buhay,<br /><em>malapit sa puso.</em></h1>
            <p>Shop, sell, and serve the San Isidro community in one place.</p>
          </div>
          <div className="login-neighborhood">🏡<span>Made for neighbors</span></div>
        </section>
        <section className="login-panel">
          <div className="login-card">
            <span className="login-icon">b.</span>
            <span className="eyebrow muted">{authMode === "signup" ? "CREATE AN ACCOUNT" : "WELCOME BACK"}</span>
            <h2>{authMode === "signup" ? "Join" : "Sign in"} <em>BarangayLink</em></h2>
            <p>{authMode === "signup" ? "Submit your registration for barangay admin approval." : "Use the approved account assigned to you by the barangay admin."}</p>
            {pendingMessage && <div className="pending-registration"><strong>Registration pending</strong><span>{pendingMessage}</span></div>}
            {authMode === "signup" ? (
              <form onSubmit={signUp}>
                <label className="login-label">Full name
                  <input value={signupName} onChange={(event) => setSignupName(event.target.value)} placeholder="Your name" autoComplete="name" required />
                </label>
                <label className="login-label">Email address
                  <input type="email" value={signupEmail} onChange={(event) => setSignupEmail(event.target.value)} placeholder="name@example.com" autoComplete="email" required />
                </label>
                <label className="login-label">Password
                  <input type="password" value={signupPassword} onChange={(event) => setSignupPassword(event.target.value)} placeholder="At least 6 characters" autoComplete="new-password" required />
                </label>
                {loginError && <div className="login-error" role="alert">{loginError}</div>}
                <button className="button button-dark login-button" type="submit">Create account <span>→</span></button>
              </form>
            ) : (
              <form onSubmit={signIn}>
                <label className="login-label">Email address
                  <input type="email" value={loginEmail} onChange={(event) => setLoginEmail(event.target.value)} placeholder="name@example.com" autoComplete="email" required />
                </label>
                <label className="login-label">Password
                  <input type="password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} placeholder="Enter your password" autoComplete="current-password" required />
                </label>
                {loginError && <div className="login-error" role="alert">{loginError}</div>}
                <button className="button button-dark login-button" type="submit">Sign in <span>→</span></button>
              </form>
            )}
            <button className="auth-mode-switch" type="button" onClick={() => { setLoginError(""); setAuthMode(authMode === "signup" ? "login" : "signup"); }}>
              {authMode === "signup" ? "Already have an account? Sign in" : "New to BarangayLink? Create account"}
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setTab(role === "Customer" ? "Discover" : "Overview"); }}>
          <span className="brand-mark">b<span>.</span></span><span className="brand-name">barangay<span>link</span></span>
        </a>
        <div className="location-pill"><span>⌖</span><span><small>YOUR NEIGHBORHOOD</small><strong>San Isidro, PH</strong></span><span className="chevron">⌄</span></div>
        <div className="side-label">MENU</div>
        <nav className="side-nav" aria-label="Main navigation">
          {nav.map((item) => {
            const selected = (item.label === "My orders" && tab === "Orders") || (item.label === "Basket" && tab === "Basket") || item.label === tab;
            return <button key={item.label} className={`nav-item ${selected ? "active" : ""}`} onClick={() => setNavigation(item.label)}>
              <Icon>{item.icon}</Icon>{item.label}{item.badge ? <span className="nav-badge">{item.badge}</span> : null}
            </button>;
          })}
        </nav>
        <div className="sidebar-spacer" />
        <div className="neighbor-card"><div className="neighbor-illustration">🏘️</div><strong>Every purchase<br />brings us closer.</strong><p>Support local. Grow together.</p><span>Made for San Isidro <b>♥</b></span></div>
        <button className="profile" onClick={signOut} title="Sign out">
          <span className="avatar">{role === "Admin" ? "A" : role === "Store owner" ? "N" : "M"}</span><span className="profile-copy"><strong>{role === "Admin" ? "Barangay Admin" : role === "Store owner" ? "Nena’s Kitchen" : customerName}</strong><small>{role === "Admin" ? "Community admin" : role === "Store owner" ? "Store owner" : "Neighbor account"}</small></span><span className="chevron">⌄</span>
        </button>
      </aside>

      <section className="main-column">
        <header className="topbar">
          <div className="breadcrumbs">San Isidro <span>/</span> <strong>{tab === "Discover" ? "Marketplace" : tab}</strong></div>
          <div className="top-actions">
            <span className="signed-role">{role}</span>
            <button className="logout-button" onClick={signOut}>Sign out</button>
            <button className="icon-button notification" aria-label="Notifications" onClick={() => setNotice("You’re all caught up — no new notifications.")}>♧<i /></button>
          </div>
        </header>

        <div className="content">
          {role === "Customer" && tab === "Discover" && <>
            <section className="hero">
              <div className="hero-copy"><span className="eyebrow"><span className="live-dot" /> YOUR NEIGHBORHOOD MARKETPLACE</span><h1>Good things grow<br />close to <em>home.</em></h1><p>Discover the best of San Isidro, made and shared by your neighbors.</p><button className="button button-dark" onClick={() => document.getElementById("marketplace")?.scrollIntoView({ behavior: "smooth" })}>Explore local finds <span>↘</span></button></div>
              <div className="hero-art" aria-hidden="true"><div className="sun" /><div className="house house-back">🏠</div><div className="house house-front">🏡</div><div className="hero-plant">🌿</div><div className="hero-tag">MADE HERE, WITH ♥</div></div>
              <div className="hero-count"><strong>{liveStores.length}+</strong><span>local stores<br />near you</span></div>
            </section>
            <section className="welcome-strip"><span className="welcome-icon">☀</span><span><strong>Magandang araw, {customerName.split(" ")[0]}!</strong><small>What can we help you find today?</small></span><span className="welcome-sparkle">✳</span></section>
            <div className="section-heading" id="marketplace"><div><span className="eyebrow muted">A LITTLE CLOSER TO HOME</span><h2>Find your neighborhood favorites</h2></div><button className="text-button" onClick={() => { setCategory("Everything"); setQuery(""); }}>See everything <span>→</span></button></div>
            <div className="search-row"><label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search meals, produce, handmade..." aria-label="Search products and stores" /><kbd>⌘ K</kbd></label><button className="filter-button" onClick={() => setCategory(category === "Everything" ? "Meals" : "Everything")}>☷ <span>Filter</span><i /></button></div>
            <div className="category-row" aria-label="Filter by category">{categories.map((item) => <button key={item} className={`category-chip ${category === item ? "selected" : ""}`} onClick={() => setCategory(item)}>{item === "Everything" ? "✳" : item === "Meals" ? "🍲" : item === "Produce" ? "🥬" : item === "Drinks" ? "☕" : "✦"}<span>{item}</span></button>)}</div>
            <div className="product-grid">
              {visibleProducts.map((product) => {
                const store = data.stores.find((item) => item.id === product.storeId)!;
                return <article className="product-card" key={product.id}>
                  <div className="product-image" style={{ backgroundColor: store.accent }}>
                    {product.imageUrl ? <img className="product-photo" src={product.imageUrl} alt={product.name} /> : <span className="product-emoji">{product.emoji}</span>}
                    <button className="heart-button" aria-label={`Save ${product.name}`} onClick={() => setNotice("Saved to your favorites")}>♡</button><span className="product-tag">LOCAL PICK</span>
                  </div>
                  <div className="product-info"><div className="product-store"><span>{store.emoji}</span>{store.name}<i>·</i>{store.neighborhood}</div><h3>{product.name}</h3><p>{product.description}</p><div className="product-bottom"><strong>{money(product.price)}</strong><button className="add-button" onClick={() => addToCart(product)} aria-label={`Add ${product.name} to basket`}>+</button></div></div>
                </article>;
              })}
            </div>
            {visibleProducts.length === 0 && <div className="empty-state"><span>⌕</span><h3>No local finds just yet</h3><p>Try a different search or category.</p></div>}
            <section className="store-section"><div className="section-heading"><div><span className="eyebrow muted">GOOD PEOPLE, GOOD PLACES</span><h2>Meet your local makers</h2></div><button className="text-button" onClick={() => setNotice("Showing all approved neighborhood stores")}>All stores →</button></div><div className="store-grid">{liveStores.slice(0, 4).map((store) => <button className="store-card" key={store.id} onClick={() => { setQuery(store.name); document.getElementById("marketplace")?.scrollIntoView({ behavior: "smooth" }); }}><span className="store-avatar" style={{ backgroundColor: store.accent }}>{store.emoji}</span><span className="store-text"><strong>{store.name}</strong><small>{store.category} · {store.neighborhood}</small></span><span className="store-rating">★ {store.rating.toFixed(1)}</span></button>)}</div></section>
          </>}

          {role === "Customer" && tab === "Basket" && <section className="page-section"><div className="eyebrow muted">YOUR NEIGHBORHOOD FINDS</div><h1 className="page-title">Your basket <span className="title-count">{cartCount}</span></h1><p className="page-intro">Each store prepares its own order, so your basket will be split at checkout.</p>
            {cartEntries.length === 0 ? <div className="empty-panel"><span>🛍️</span><h2>Your basket is taking a little break</h2><p>Find something lovely from a neighbor’s shop.</p><button className="button button-dark" onClick={() => setTab("Discover")}>Browse marketplace <span>→</span></button></div> : <>
              <div className="fulfillment-select"><div><strong>How would you like to collect?</strong><small>Choose once for all stores in this basket.</small></div><div className="segmented">{(data.fulfillmentOptions ?? seed.fulfillmentOptions).map((item) => <button key={item} className={data.fulfillment === item ? "selected" : ""} onClick={() => updateData((current) => ({ ...current, fulfillment: item }))}>{item === "Pickup" ? "↗" : item === "Delivery" ? "🛵" : "◷"} {item}</button>)}</div></div>
              <div className="checkout-layout"><div className="basket-stores">{Object.entries(cartByStore).map(([storeId, products]) => { const store = data.stores.find((item) => item.id === storeId)!; return <article className="basket-store" key={storeId}><div className="basket-store-head"><span className="store-avatar small" style={{ backgroundColor: store.accent }}>{store.emoji}</span><div><strong>{store.name}</strong><small>{data.fulfillment} at {store.neighborhood}</small></div><span className="split-label">SEPARATE ORDER</span></div>{products.map((product) => <div className="basket-line" key={product.id}><span className="basket-product-icon" style={{ backgroundColor: store.accent }}>{product.emoji}</span><div className="basket-product-copy"><strong>{product.name}</strong><small>{money(product.price)} each</small></div><div className="quantity-control"><button aria-label={`Remove one ${product.name}`} onClick={() => changeQuantity(product.id, -1)}>−</button><span>{data.cart[product.id]}</span><button aria-label={`Add one ${product.name}`} onClick={() => changeQuantity(product.id, 1)}>+</button></div><strong className="line-total">{money(product.price * data.cart[product.id])}</strong></div>)}</article>; })}</div>
                <aside className="order-summary"><span className="eyebrow muted">ORDER SUMMARY</span><h2>Almost yours.</h2><div className="summary-row"><span>Items ({cartCount})</span><strong>{money(cartTotal)}</strong></div><div className="summary-row"><span>Collection</span><strong>{data.fulfillment}</strong></div><div className="summary-row"><span>Payment</span><strong className="free">COD</strong></div><div className="summary-divider" /><div className="summary-row summary-total"><span>Total</span><strong>{money(cartTotal)}</strong></div><p className="split-note">Your basket becomes <strong>{Object.keys(cartByStore).length} separate {Object.keys(cartByStore).length === 1 ? "store order" : "store orders"}</strong>. Each shop will confirm independently.</p><button className="button button-dark full-button" onClick={() => setShowCheckout(true)}>Continue to checkout <span>→</span></button><button className="back-link" onClick={() => setTab("Discover")}>← Keep exploring</button></aside></div>
            </>}
          </section>}

          {role === "Customer" && tab === "Orders" && (
            <section className="page-section">
              <div className="eyebrow muted">YOUR LOCAL SHOPPING</div>
              <h1 className="page-title">My orders</h1>
              <p className="page-intro">A little update from your neighborhood stores.</p>
              <button className="button button-dark report-submit-button" onClick={() => setShowReport(true)}>⚑ Submit a report</button>
              {customerOrders.length === 0 ? (
                <div className="empty-panel">
                  <span>📦</span><h2>Nothing on the way yet</h2>
                  <p>Your orders from local stores will show up here.</p>
                  <button className="button button-dark" onClick={() => setTab("Discover")}>Discover local stores →</button>
                </div>
              ) : (
                <div className="orders-list">
                  {customerOrders.map((order) => {
                    const store = data.stores.find((item) => item.id === order.storeId)!;
                    return (
                      <article className="customer-order" key={order.id}>
                        <div className="order-store-head">
                          <span className="store-avatar small" style={{ backgroundColor: store.accent }}>{store.emoji}</span>
                          <div><strong>{store.name}</strong><small>{order.id} · {order.createdAt}</small></div>
                          <span className={`status-pill status-${order.status.toLowerCase().replaceAll(" ", "-")}`}>{order.status}</span>
                        </div>
                        <div className="order-item-list">
                          {order.items.map((item) => (
                            <div key={item.productId}>{item.quantity} × {item.name}<strong>{money(item.price * item.quantity)}</strong></div>
                          ))}
                        </div>
                        {qrUrls[order.id] && (
                          <div className="order-qr">
                            <img src={qrUrls[order.id]} alt={`QR code for order ${order.id}`} />
                            <div><strong>{order.id}</strong><span>Show this QR after COD is collected</span><small>Payment: Cash on Delivery</small></div>
                          </div>
                        )}
                        <div className="customer-order-bottom">
                          <span>{order.fulfillment === "Pickup" ? "↗ Pickup" : order.fulfillment === "Delivery" ? "🛵 Delivery" : "◷ Reservation"} · {store.neighborhood}</span>
                          <strong>Total {money(order.total)}</strong>
                        </div>
                        {(order.status === "New" || order.status === "Preparing") && (
                          <div className="order-cancel-row"><button className="cancel-order-button" onClick={() => rejectOrCancelOrder(order.id)}>Cancel order</button></div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {role === "Store owner" && tab === "Overview" && <section className="page-section"><div className="dashboard-welcome"><div><span className="eyebrow muted">YOUR NEIGHBORHOOD STORE</span><h1 className="page-title">Good morning, Nena <span>☀</span></h1><p className="page-intro">Here’s how your neighborhood shop is doing.</p></div><button className="button button-dark" onClick={() => { setTab("Products"); setShowAddProduct(true); }}>＋ Add a product</button></div><div className="metric-grid"><div className="metric-card"><span>Today’s sales <b>↗</b></span><strong>{money(ownerOrders.filter((order) => order.status !== "Cancelled").reduce((sum, order) => sum + order.total, 0))}</strong><small className="metric-good">↑ 12% <i>vs. last week</i></small></div><div className="metric-card"><span>New orders <b>◷</b></span><strong>{ownerOrders.filter((order) => order.status === "New").length.toString().padStart(2, "0")}</strong><small>Waiting for your confirmation</small></div><div className="metric-card"><span>Active products <b>◇</b></span><strong>{data.products.filter((product) => product.storeId === ownerStore.id).length.toString().padStart(2, "0")}</strong><small>Visible in the marketplace</small></div><div className="metric-card"><span>Store rating <b>★</b></span><strong>{ownerStore.rating.toFixed(1)}<small className="rating-out-of"> / 5</small></strong><small>From your happy neighbors</small></div></div><div className="dashboard-grid"><section className="panel"><div className="panel-heading"><div><span className="eyebrow muted">NEEDS YOUR ATTENTION</span><h2>Recent orders</h2></div><button className="text-button" onClick={() => setTab("Orders")}>All orders →</button></div>{ownerOrders.slice(0, 3).map((order) => <div className="compact-order" key={order.id}><span className="order-avatar">🧺</span><div><strong>{order.customer}</strong><small>{order.id} · {order.items.reduce((sum, item) => sum + item.quantity, 0)} items · {order.createdAt}</small></div><span className={`status-pill status-${order.status.toLowerCase().replaceAll(" ", "-")}`}>{order.status}</span><b>{money(order.total)}</b></div>)}{ownerOrders.length === 0 && <p className="quiet-note">New orders will appear here.</p>}</section><section className="panel fulfillment-panel"><span className="eyebrow muted">YOUR STORE</span><h2>Fulfillment</h2><p>Choose how neighbors can collect their orders.</p><button className={`setting-choice ${(data.fulfillmentOptions ?? seed.fulfillmentOptions).includes("Pickup") ? "selected" : ""}`} onClick={() => toggleFulfillmentOption("Pickup")}><span className="choice-icon">↗</span><span><strong>In-store pickup</strong><small>Customers collect at your store.</small></span><i>{(data.fulfillmentOptions ?? seed.fulfillmentOptions).includes("Pickup") ? "✓" : "○"}</i></button><button className={`setting-choice ${(data.fulfillmentOptions ?? seed.fulfillmentOptions).includes("Reservation") ? "selected" : ""}`} onClick={() => toggleFulfillmentOption("Reservation")}><span className="choice-icon">◷</span><span><strong>Reservations</strong><small>Let customers reserve for later.</small></span><i>{(data.fulfillmentOptions ?? seed.fulfillmentOptions).includes("Reservation") ? "✓" : "○"}</i></button></section></div></section>}

          {role === "Store owner" && tab === "Products" && (
            <section className="page-section">
              <div className="dashboard-welcome">
                <div><span className="eyebrow muted">YOUR NEIGHBORHOOD STORE</span><h1 className="page-title">Your products</h1><p className="page-intro">Manage the things you share with your community.</p></div>
                <button className="button button-dark" onClick={() => { setEditingProductId(""); setProductName(""); setProductPrice(""); setProductDescription(""); setProductStock("10"); setProductCategory("Meals"); setProductImage(""); setShowAddProduct(true); }}>＋ Add a product</button>
              </div>
              <div className="owner-products">
                {data.products.filter((product) => product.storeId === ownerStore.id).map((product) => (
                  <article className="owner-product" key={product.id}>
                    <span className="owner-product-icon" style={{ backgroundColor: ownerStore.accent }}>
                      {product.imageUrl ? <img src={product.imageUrl} alt={product.name} /> : product.emoji}
                    </span>
                    <div><strong>{product.name}</strong><small>{product.category} · {product.stock} in stock</small></div>
                    <strong>{money(product.price)}</strong>
                    <span className="inventory-status"><i /> In stock</span>
                    <button className="edit-button" onClick={() => {
                      setEditingProductId(product.id);
                      setProductName(product.name);
                      setProductPrice(String(product.price));
                      setProductDescription(product.description);
                      setProductStock(String(product.stock));
                      setProductCategory(product.category);
                      setProductImage(product.imageUrl ?? "");
                      setShowAddProduct(true);
                    }}>Edit</button>
                    <button className="delete-button" onClick={() => deleteProduct(product.id)}>Remove</button>
                  </article>
                ))}
              </div>
            </section>
          )}

          {role === "Store owner" && tab === "Orders" && (
            <section className="page-section">
              <div className="dashboard-welcome">
                <div>
                  <div className="eyebrow muted">YOUR SHOP, YOUR ORDERS</div>
                  <h1 className="page-title">Orders to fulfill</h1>
                  <p className="page-intro">Every order comes directly from a neighbor.</p>
                </div>
                <button className="button button-dark" onClick={() => { setScannerInput(""); setShowScanner(true); }}>▦ Scan order QR</button>
              </div>
              <div className="filter-tabs">
                <button className={ownerOrderFilter === "All" ? "selected" : ""} onClick={() => setOwnerOrderFilter("All")}>All orders <span>{ownerOrders.length}</span></button>
                <button className={ownerOrderFilter === "New" ? "selected" : ""} onClick={() => setOwnerOrderFilter("New")}>New</button>
                <button className={ownerOrderFilter === "Preparing" ? "selected" : ""} onClick={() => setOwnerOrderFilter("Preparing")}>Preparing</button>
                <button className={ownerOrderFilter === "Completed" ? "selected" : ""} onClick={() => setOwnerOrderFilter("Completed")}>Completed</button>
              </div>
              {ownerOrders.length === 0 ? (
                <div className="empty-panel"><span>📦</span><h2>No orders just yet</h2><p>Keep sharing what you make — your neighbors are nearby.</p></div>
              ) : (
                <div className="owner-order-list">
                  {ownerOrders.filter((order) => ownerOrderFilter === "All" || order.status === ownerOrderFilter).map((order) => (
                    <article className="owner-order-card" key={order.id}>
                      <div className="order-store-head">
                        <span className="order-avatar">🧺</span>
                        <div><strong>{order.customer}</strong><small>{order.id} · {order.createdAt}</small></div>
                        <span className={`status-pill status-${order.status.toLowerCase().replaceAll(" ", "-")}`}>{order.status}</span>
                      </div>
                      <div className="owner-order-details">
                        <div>{order.items.map((item) => <p key={item.productId}>{item.quantity} × {item.name} <strong>{money(item.price * item.quantity)}</strong></p>)}</div>
                        <div className="fulfillment-badge">
                          {order.fulfillment === "Pickup" ? "↗ In-store pickup" : order.fulfillment === "Delivery" ? "🛵 Delivery" : "◷ Reservation"}
                          <small>COD · Customer collection</small>
                        </div>
                        <strong className="owner-order-total">{money(order.total)}</strong>
                      </div>
                      <div className="owner-order-actions">
                        <span>✦ COD order · {order.createdAt}</span>
                        {order.status === "New" && (
                          <>
                            <button className="button button-dark small-button" onClick={() => updateOrder(order.id, "Preparing")}>Accept & prepare →</button>
                            <button className="cancel-order-button" onClick={() => rejectOrCancelOrder(order.id)}>Reject</button>
                          </>
                        )}
                        {order.status === "Preparing" && <button className="button button-dark small-button" onClick={() => updateOrder(order.id, "Ready for pickup")}>Mark ready for pickup →</button>}
                        {order.status === "Ready for pickup" && (
                          <>
                            <button className="button button-dark small-button" onClick={() => updateOrder(order.id, "Completed")}>Complete & deduct stock ✓</button>
                            <button className="edit-button" onClick={() => { setScannerInput(order.id); setShowScanner(true); }}>Scan QR</button>
                          </>
                        )}
                        {order.status === "Completed" && <span className="complete-label">✓ COD confirmed · Inventory deducted</span>}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {role === "Store owner" && tab === "Settings" && (
            <section className="page-section">
              <div className="eyebrow muted">YOUR BUSINESS, YOUR WAY</div>
              <h1 className="page-title">Store settings</h1>
              <p className="page-intro">Make it easy for neighbors to shop with you.</p>
              <div className="settings-card">
                <div className="settings-title"><span className="store-avatar" style={{ backgroundColor: ownerStore.accent }}>{ownerStore.emoji}</span><div><h2>{ownerStore.name}</h2><p>{ownerStore.category} · {ownerStore.neighborhood}</p></div><span className="verified">✓ Verified</span></div>
                <div className="setting-block">
                  <h3>Order fulfillment</h3>
                  <p>Choose the ways customers can collect orders from your store.</p>
                  {(["Pickup", "Reservation", "Delivery"] as Fulfillment[]).map((option) => (
                    <button key={option} className={`setting-choice ${(data.fulfillmentOptions ?? seed.fulfillmentOptions).includes(option) ? "selected" : ""}`} onClick={() => toggleFulfillmentOption(option)}>
                      <span className="choice-icon">{option === "Pickup" ? "↗" : option === "Reservation" ? "◷" : "🛵"}</span>
                      <span><strong>{option === "Pickup" ? "In-store pickup" : option === "Reservation" ? "Reservations" : "Store delivery"}</strong><small>{option === "Pickup" ? "Customers come to your store." : option === "Reservation" ? "Neighbors reserve for later." : "Your store handles the delivery."}</small></span>
                      <i>{(data.fulfillmentOptions ?? seed.fulfillmentOptions).includes(option) ? "✓" : "○"}</i>
                    </button>
                  ))}
                </div>
                <div className="setting-block">
                  <h3>Assistant access</h3>
                  <p>Control what your trusted helper can manage.</p>
                  <div className="assistant-row"><span className="avatar assistant-avatar">R</span><span><strong>Romy Dela Cruz</strong><small>{assistantActive ? "Active assistant" : "Assistant revoked"}</small></span><button className="edit-button" onClick={() => setAssistantActive((active) => !active)}>{assistantActive ? "Revoke" : "Reactivate"}</button></div>
                  {assistantActive && (
                    <div className="assistant-permissions">
                      <button className={`setting-choice ${assistantOrderAccess ? "selected" : ""}`} onClick={() => setAssistantOrderAccess((active) => !active)}><span><strong>Manage orders</strong></span><i>{assistantOrderAccess ? "✓" : "○"}</i></button>
                      <button className={`setting-choice ${assistantProductAccess ? "selected" : ""}`} onClick={() => setAssistantProductAccess((active) => !active)}><span><strong>Manage products</strong></span><i>{assistantProductAccess ? "✓" : "○"}</i></button>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {role === "Admin" && tab === "Overview" && <section className="page-section"><div className="dashboard-welcome"><div><span className="eyebrow muted">SAN ISIDRO COMMUNITY</span><h1 className="page-title">Barangay overview</h1><p className="page-intro">A healthy local marketplace starts with you.</p></div><span className="admin-date">Updated just now · Live</span></div><div className="metric-grid"><div className="metric-card"><span>Active stores <b>⌂</b></span><strong>{liveStores.length.toString().padStart(2, "0")}</strong><small>Approved neighborhood businesses</small></div><div className="metric-card"><span>Pending approval <b>◷</b></span><strong>{data.stores.filter((store) => !store.approved).length.toString().padStart(2, "0")}</strong><small>Ready for your review</small></div><div className="metric-card"><span>Orders this week <b>▤</b></span><strong>{data.orders.length.toString().padStart(2, "0")}</strong><small>Across all local stores</small></div><div className="metric-card"><span>Local sales <b>↗</b></span><strong>{money(data.orders.filter((order) => order.status !== "Cancelled").reduce((sum, order) => sum + order.total, 0))}</strong><small>Community marketplace total</small></div></div><div className="dashboard-grid"><section className="panel"><div className="panel-heading"><div><span className="eyebrow muted">REQUIRES REVIEW</span><h2>Pending stores</h2></div><button className="text-button" onClick={() => setTab("Stores")}>All applications →</button></div>{data.stores.filter((store) => !store.approved).map((store) => <div className="pending-store" key={store.id}><span className="store-avatar small" style={{ backgroundColor: store.accent }}>{store.emoji}</span><div><strong>{store.name}</strong><small>{store.category} · {store.neighborhood}</small></div><button className="approve-button" onClick={() => approveStore(store.id)}>Review & approve →</button></div>)}{!data.stores.some((store) => !store.approved) && <p className="quiet-note">You’re all caught up. No pending stores.</p>}</section><section className="panel"><div className="panel-heading"><div><span className="eyebrow muted">COMMUNITY HEALTH</span><h2>Recent activity</h2></div></div><div className="activity-item"><span>🧺</span><p><strong>{data.orders.length} orders</strong> placed across your neighborhood.<small>Updated moments ago</small></p></div><div className="activity-item"><span>🏪</span><p><strong>{liveStores.length} local stores</strong> are open for business.<small>Marketplace status</small></p></div><div className="activity-item"><span>🌱</span><p>Local shopping keeps San Isidro thriving.<small>Thanks for being here.</small></p></div></section></div></section>}

          {role === "Admin" && tab === "Accounts" && (
            <section className="page-section">
              <div className="eyebrow muted">ACCOUNT APPROVAL</div>
              <h1 className="page-title">Pending registrations</h1>
              <p className="page-intro">The barangay admin reviews each account and assigns its system role.</p>
              {Object.keys(pendingAccounts).length === 0 ? (
                <div className="empty-panel"><span>✓</span><h2>No pending accounts</h2><p>New registrations will appear here for approval.</p></div>
              ) : (
                <div className="admin-store-list">
                  {Object.entries(pendingAccounts).map(([email, account], index) => (
                    <article className="admin-store" key={email}>
                      <span className="store-avatar small">👤</span>
                      <div><strong>{account.name}</strong><small>{email}</small></div>
                      <select id={`account-role-${index}`} className="account-role-select" defaultValue="Customer" aria-label={`Role for ${account.name}`}>
                        <option value="Customer">Customer</option>
                        <option value="Store owner">Store Owner</option>
                        <option value="Admin">Admin</option>
                      </select>
                      <button className="approve-button" onClick={() => {
                        const select = document.getElementById(`account-role-${index}`) as HTMLSelectElement;
                        approveAccount(email, select.value as Role);
                      }}>Approve</button>
                      <button className="delete-button" onClick={() => rejectAccount(email)}>Reject</button>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {role === "Admin" && tab === "Stores" && (
            <section className="page-section">
              <div className="dashboard-welcome">
                <div>
                  <div className="eyebrow muted">COMMUNITY PARTNERS</div>
                  <h1 className="page-title">Manage stores</h1>
                  <p className="page-intro">Only barangay administrators can register and verify neighborhood stores.</p>
                </div>
                <button className="button button-dark" onClick={() => setShowAddStore(true)}>＋ Register a store</button>
              </div>
              <div className="admin-store-list">
                {data.stores.map((store) => (
                  <article className="admin-store" key={store.id}>
                    <span className="store-avatar" style={{ backgroundColor: store.accent }}>{store.emoji}</span>
                    <div><strong>{store.name}</strong><small>{store.category} · {store.neighborhood}{store.ownerName ? ` · Owner: ${store.ownerName}` : ""}</small></div>
                    {store.approved ? (
                      <>
                        <span className="verified">✓ Admin registered</span>
                        <button className="delete-button" onClick={() => updateData((current) => ({ ...current, stores: current.stores.map((item) => item.id === store.id ? { ...item, approved: false } : item) }))}>Suspend</button>
                      </>
                    ) : <><span className="pending-pill">Incomplete registration</span><button className="approve-button" onClick={() => approveStore(store.id)}>Complete registration →</button></>}
                  </article>
                ))}
              </div>
            </section>
          )}

          {role === "Admin" && tab === "Reports" && (
            <section className="page-section">
              <div className="eyebrow muted">TRANSPARENCY & TRUST</div>
              <h1 className="page-title">Community reports</h1>
              <p className="page-intro">Review concerns submitted by customers and stores.</p>
              <div className="report-summary"><div className="report-icon">✳</div><div><span className="eyebrow muted">REPORTS NEEDING ATTENTION</span><h2>{communityReports.length === 0 ? "All clear for now" : `${communityReports.length} report${communityReports.length === 1 ? "" : "s"} received`}</h2><p>{communityReports.length === 0 ? "There are no new community reports." : "Customer reports are waiting for barangay review."}</p></div><span className="clear-badge">{communityReports.length === 0 ? "✓ Clear" : "Review"}</span></div>
              {communityReports.length > 0 && <div className="report-categories">{communityReports.map((report, index) => <div className="report-row" key={`${report}-${index}`}><span className="report-row-icon">⚑</span><strong>{report}</strong><button className="edit-button" onClick={() => setCommunityReports((reports) => reports.filter((_, itemIndex) => itemIndex !== index))}>Resolve</button></div>)}</div>}
              <div className="report-footer">✦ <span>Thanks for helping make shopping local a good experience for everyone.</span></div>
            </section>
          )}
        </div>
        <footer className="main-footer"><span>© 2025 BarangayLink</span><span>Built for neighbors, with care <b>♥</b></span><button onClick={() => { localStorage.removeItem("barangaylink-demo"); setData(seed); setNotice("Demo data reset to its original seed."); }}>Reset demo data</button></footer>
      </section>

      <nav className="mobile-nav" aria-label="Mobile navigation">{nav.slice(0, 4).map((item) => <button key={item.label} className={(item.label === "My orders" && tab === "Orders") || item.label === tab || (item.label === "Overview" && tab === "Overview") ? "active" : ""} onClick={() => setNavigation(item.label)}><span>{item.icon}</span><small>{item.label === "My orders" ? "Orders" : item.label}</small>{item.badge ? <i>{item.badge}</i> : null}</button>)}</nav>
      {notice && <div className="toast" role="status"><span>✓</span>{notice}<button onClick={() => setNotice("")}>×</button></div>}
      {showCheckout && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowCheckout(false); }}>
          <section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
            <button className="modal-close" aria-label="Close checkout" onClick={() => setShowCheckout(false)}>×</button>
            <span className="eyebrow muted">A FEW MORE DETAILS</span>
            <h2 id="checkout-title">You’re shopping local. <em>Lovely.</em></h2>
            <p>Your order will be split into {Object.keys(cartByStore).length} store-specific {Object.keys(cartByStore).length === 1 ? "order" : "orders"}. Each store will confirm separately.</p>
            <label className="input-label">Your name<input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Enter your name" /></label>
            <div className="checkout-breakdown">
              {Object.entries(cartByStore).map(([storeId, products]) => {
                const store = data.stores.find((item) => item.id === storeId)!;
                return (
                  <div key={storeId}>
                    <span>{store.emoji} {store.name}<small>{products.reduce((sum, product) => sum + data.cart[product.id], 0)} items · {data.fulfillment}</small></span>
                    <strong>{money(products.reduce((sum, product) => sum + product.price * data.cart[product.id], 0))}</strong>
                  </div>
                );
              })}
              <div><span>Payment<small>Pay the store only after collection or delivery</small></span><strong>COD</strong></div>
            </div>
            <div className="summary-row summary-total"><span>Total today</span><strong>{money(cartTotal)}</strong></div>
            <button className="button button-dark full-button" disabled={!customerName.trim()} onClick={placeOrder}>
              Place COD {Object.keys(cartByStore).length} {Object.keys(cartByStore).length === 1 ? "store order" : "store orders"} <span>→</span>
            </button>
            <small className="demo-checkout-note">Cash on Delivery · No online payment required</small>
          </section>
        </div>
      )}
      {showScanner && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowScanner(false); }}>
          <section className="checkout-modal scanner-modal" role="dialog" aria-modal="true" aria-labelledby="scanner-title">
            <button className="modal-close" aria-label="Close scanner" onClick={() => setShowScanner(false)}>×</button>
            <span className="eyebrow muted">CONFIRM DELIVERY</span>
            <h2 id="scanner-title">Scan the <em>order QR.</em></h2>
            <p>Scanning verifies COD completion and automatically deducts the sold items from inventory.</p>
            <div id="barangaylink-scanner" className="scanner-box" />
            <label className="input-label">Or enter order ID
              <input value={scannerInput} onChange={(event) => setScannerInput(event.target.value)} placeholder="BL-XXXXX-1" />
            </label>
            <button className="button button-dark full-button" disabled={!scannerInput.trim()} onClick={() => completeScannedOrder(scannerInput)}>Verify & complete order <span>→</span></button>
          </section>
        </div>
      )}
      {showReport && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowReport(false); }}>
          <section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="report-title">
            <button className="modal-close" aria-label="Close report" onClick={() => setShowReport(false)}>×</button>
            <span className="eyebrow muted">COMMUNITY SUPPORT</span>
            <h2 id="report-title">Submit a <em>report.</em></h2>
            <p>Describe the store, listing, order, or other concern clearly.</p>
            <label className="input-label">Report details<textarea className="report-textarea" value={reportText} onChange={(event) => setReportText(event.target.value)} placeholder="What happened?" required /></label>
            <button className="button button-dark full-button" disabled={!reportText.trim()} onClick={() => {
              setCommunityReports((reports) => [`${customerName}: ${reportText.trim()}`, ...reports]);
              setReportText("");
              setShowReport(false);
              setNotice("Report submitted to the barangay admin.");
            }}>Submit report <span>→</span></button>
          </section>
        </div>
      )}
      {showAddProduct && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowAddProduct(false); }}>
          <section className="checkout-modal product-modal" role="dialog" aria-modal="true" aria-labelledby="add-product-title">
            <button className="modal-close" aria-label="Close" onClick={() => setShowAddProduct(false)}>×</button>
            <span className="eyebrow muted">YOUR NEIGHBORHOOD STORE</span>
            <h2 id="add-product-title">Share something <em>good.</em></h2>
            <p>Use a real, clear photo of the item. The item will not be listed without one.</p>
            <form onSubmit={createProduct}>
              <label className="photo-upload">
                {productImage ? <img src={productImage} alt="Selected product" /> : <span>📷<small>Choose real item photo</small></span>}
                <input type="file" accept="image/*" capture="environment" onChange={(event) => readImage(event, "product")} required={!productImage} />
              </label>
              <label className="input-label">Product name<input autoFocus value={productName} onChange={(event) => setProductName(event.target.value)} placeholder="e.g. Lola’s fresh lumpia" required /></label>
              <div className="form-row">
                <label className="input-label">Category<select value={productCategory} onChange={(event) => setProductCategory(event.target.value)}><option>Meals</option><option>Produce</option><option>Drinks</option><option>Bakery</option><option>Merienda</option><option>Handmade</option></select></label>
                <label className="input-label">Stock<input type="number" min="0" value={productStock} onChange={(event) => setProductStock(event.target.value)} required /></label>
              </div>
              <label className="input-label">Price in pesos<input type="number" min="1" step="1" value={productPrice} onChange={(event) => setProductPrice(event.target.value)} placeholder="e.g. 120" required /></label>
              <label className="input-label">Short description<input value={productDescription} onChange={(event) => setProductDescription(event.target.value)} placeholder="Ingredients, size, or freshness" /></label>
              <button className="button button-dark full-button" type="submit" disabled={!productImage}>Publish to marketplace <span>→</span></button>
            </form>
          </section>
        </div>
      )}
      {showAddStore && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowAddStore(false); }}>
          <section className="checkout-modal store-modal" role="dialog" aria-modal="true" aria-labelledby="add-store-title">
            <button className="modal-close" aria-label="Close" onClick={() => setShowAddStore(false)}>×</button>
            <span className="eyebrow muted">ADMIN REGISTRATION</span>
            <h2 id="add-store-title">Register a <em>store.</em></h2>
            <p>The barangay admin must verify the owner and supporting documents before the store goes live.</p>
            <form onSubmit={registerStore}>
              <label className="input-label">Store name<input value={storeName} onChange={(event) => setStoreName(event.target.value)} placeholder="Business name" required /></label>
              <div className="form-row">
                <label className="input-label">Business category<input value={storeCategory} onChange={(event) => setStoreCategory(event.target.value)} placeholder="Sari-sari store" required /></label>
                <label className="input-label">Neighborhood<input value={storeNeighborhood} onChange={(event) => setStoreNeighborhood(event.target.value)} placeholder="Purok or zone" required /></label>
              </div>
              <label className="input-label">Store owner / representative name<input value={storeOwnerName} onChange={(event) => setStoreOwnerName(event.target.value)} placeholder="Full legal name" required /></label>
              <div className="form-row">
                <label className="input-label">Accepted ID type<select value={storeIdType} onChange={(event) => setStoreIdType(event.target.value as typeof storeIdType)}><option>Barangay ID</option><option>PhilSys ID</option><option>Valid ID</option><option>Driver's License</option></select></label>
                <label className="input-label">ID number<input value={storeIdNumber} onChange={(event) => setStoreIdNumber(event.target.value)} placeholder="Reference number" required /></label>
              </div>
              <label className="photo-upload document-upload">
                {storePermitImage ? <img src={storePermitImage} alt="Selected permit or ID document" /> : <span>🪪<small>Upload valid ID or barangay permit</small></span>}
                <input type="file" accept="image/*" capture="environment" onChange={(event) => readImage(event, "store")} required={!storePermitImage} />
              </label>
              <button className="button button-dark full-button" type="submit" disabled={!storePermitImage}>Verify & register store <span>→</span></button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
