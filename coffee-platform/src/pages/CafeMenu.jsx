import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "./CafeMenu.css";
import { getCurrentUser } from "../utils/session";

const defaultMenuImage =
  "https://images.unsplash.com/photo-1511920170033-f8396924c348?q=80&w=900&auto=format&fit=crop";
const defaultTableImage =
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=900&auto=format&fit=crop";

const menuSections = [
  { key: "all", label: "All Menu", matcher: () => true },
  {
    key: "coffee",
    label: "Coffee",
    matcher: (item) => {
      const text = `${item.itemName || ""} ${item.description || ""}`.toLowerCase();
      return /coffee|espresso|latte|cappuccino|americano|mocha/.test(text);
    },
  },
  {
    key: "tea",
    label: "Tea",
    matcher: (item) => {
      const text = `${item.itemName || ""} ${item.description || ""}`.toLowerCase();
      return /tea|chai|green tea|lemon tea|iced tea/.test(text);
    },
  },
  {
    key: "milkshakes",
    label: "Milkshakes",
    matcher: (item) => {
      const text = `${item.itemName || ""} ${item.description || ""}`.toLowerCase();
      return /shake|milkshake|smoothie/.test(text);
    },
  },
  {
    key: "cold-drinks",
    label: "Cold Drinks",
    matcher: (item) => {
      const text = `${item.itemName || ""} ${item.description || ""}`.toLowerCase();
      return /cold|soda|juice|mocktail|cooler|fizz/.test(text);
    },
  },
  {
    key: "snacks",
    label: "Snacks",
    matcher: (item) => {
      const text = `${item.itemName || ""} ${item.description || ""}`.toLowerCase();
      return /sandwich|burger|toast|snack|biscuit|fries|puff|wrap|cake|cookie/.test(text);
    },
  },
  { key: "tables", label: "Tables", matcher: () => false },
];

const resolveImage = (imageUrl, fallbackImage) => {
  if (!imageUrl) return fallbackImage;
  if (
    imageUrl.startsWith("data:") ||
    imageUrl.startsWith("http://") ||
    imageUrl.startsWith("https://")
  ) {
    return imageUrl;
  }
  if (imageUrl.startsWith("/")) {
    return `http://localhost:8080${imageUrl}`;
  }
  return fallbackImage;
};

const formatPrice = (value) => {
  const numericValue = Number(value || 0);
  return `₹${numericValue.toFixed(2)}`;
};

const CafeMenu = () => {
  const { cafeId } = useParams();
  const navigate = useNavigate();
  const user = getCurrentUser();

  const [menuItems, setMenuItems] = useState([]);
  const [tables, setTables] = useState([]);
  const [cafe, setCafe] = useState(null);
  const [activeSection, setActiveSection] = useState("all");
  const [cartCount, setCartCount] = useState(0);
  const [favoriteItemIds, setFavoriteItemIds] = useState([]);
  const [cartToast, setCartToast] = useState("");

  useEffect(() => {
    if (!user?.id) {
      setCartCount(0);
      return;
    }

    axios
      .get(`http://localhost:8080/api/cart/user/${user.id}`)
      .then((res) => {
        const count = Array.isArray(res.data)
          ? res.data.reduce((sum, item) => sum + (item.quantity || 0), 0)
          : 0;
        setCartCount(count);
      })
      .catch((err) => console.error("Failed to fetch cart count", err));
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) {
      setFavoriteItemIds([]);
      return;
    }

    axios
      .get(`http://localhost:8080/api/favorites/user/${user.id}`)
      .then((res) => {
        const ids = Array.isArray(res.data)
          ? res.data.map((item) => item.itemId).filter((itemId) => itemId != null)
          : [];
        setFavoriteItemIds(ids);
      })
      .catch((err) => console.error("Failed to fetch favourites", err));
  }, [user?.id]);

  useEffect(() => {
    if (!cartToast) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setCartToast("");
    }, 2000);

    return () => window.clearTimeout(timeoutId);
  }, [cartToast]);

  useEffect(() => {
    axios
      .get(`http://localhost:8080/api/cafe/${cafeId}`)
      .then((res) => setCafe(res.data))
      .catch((err) => console.error("Failed to fetch cafe info", err));

    axios
      .get(`http://localhost:8080/api/cafe/${cafeId}/menu`)
      .then((res) => setMenuItems(Array.isArray(res.data) ? res.data : []))
      .catch((err) => console.error("Failed to fetch menu items", err));

    axios
      .get(`http://localhost:8080/api/tables/cafe/${cafeId}`)
      .then((res) => setTables(Array.isArray(res.data) ? res.data : []))
      .catch((err) => {
        console.error("Failed to fetch cafe tables", err);
        setTables([]);
      });
  }, [cafeId]);

  const sectionCounts = useMemo(() => {
    return menuSections.reduce((acc, section) => {
      if (section.key === "tables") {
        acc[section.key] = tables.length;
      } else {
        acc[section.key] = menuItems.filter(section.matcher).length;
      }
      return acc;
    }, {});
  }, [menuItems, tables]);

  const visibleMenuItems = useMemo(() => {
    if (activeSection === "tables") {
      return [];
    }

    const currentSection = menuSections.find((section) => section.key === activeSection);
    if (!currentSection) {
      return menuItems;
    }

    return menuItems.filter(currentSection.matcher);
  }, [activeSection, menuItems]);

  const addToCart = async (item) => {
    if (!user?.id) {
      alert("Please log in first.");
      return;
    }

    const itemName = item.itemName || item.name || "Menu Item";

    try {
      const response = await axios.post("http://localhost:8080/api/cart/add", {
        userId: user.id,
        cafeId: Number(cafeId),
        cafeName: cafe?.cafeName || "",
        itemId: item.id,
        itemName,
        price: item.price,
        imageUrl: item.imageUrl,
      });

      if (response.data?.quantity) {
        setCartCount((prev) => prev + 1);
      }

      window.dispatchEvent(new Event("cart-updated"));

      setCartToast(`${itemName} added to cart`);
    } catch (error) {
      console.error("Failed to add item to cart", error);
      alert("Could not add item to cart");
    }
  };

  const handleBookTable = () => {
    navigate(`/booking/${cafeId}`, { state: { cafe } });
  };

  const toggleFavorite = async (item) => {
    if (!user?.id) {
      alert("Please log in first.");
      return;
    }

    const itemName = item.itemName || item.name || "Menu Item";

    try {
      const response = await axios.post("http://localhost:8080/api/favorites/toggle", {
        userId: user.id,
        cafeId: Number(cafeId),
        cafeName: cafe?.cafeName || "",
        itemId: item.id,
        itemName,
        price: item.price,
        imageUrl: item.imageUrl,
      });

      const isFavorited = Boolean(response.data?.favorited);
      setFavoriteItemIds((prev) => {
        if (isFavorited) {
          return prev.includes(item.id) ? prev : [...prev, item.id];
        }
        return prev.filter((savedId) => savedId !== item.id);
      });
    } catch (error) {
      console.error("Failed to update favourite", error);
      alert("Could not update favourites");
    }
  };

  return (
    <div className="menu-page">
      {cartToast && <div className="cart-toast">{cartToast}</div>}
      <aside className="menu-sidebar">
        <div className="menu-sidebar-brand">
          <span className="menu-sidebar-label">Cafe Menu</span>
          <h1>{cafe?.cafeName || "Cafe"}</h1>
          <p>
            Browse the menu, explore table options, and place your order in the
            same warm coffee-house theme.
          </p>
        </div>

        <nav className="menu-sidebar-nav">
          {menuSections.map((section) => (
            <button
              key={section.key}
              type="button"
              className={`menu-nav-item ${activeSection === section.key ? "active" : ""}`}
              onClick={() => setActiveSection(section.key)}
            >
              <span>{section.label}</span>
              <span className="menu-nav-count">{sectionCounts[section.key] || 0}</span>
            </button>
          ))}
        </nav>

        <div className="menu-sidebar-note">
          <strong>Quick tip</strong>
          <p>
            Use the sidebar to jump between drinks, bites, and tables without
            losing your cart.
          </p>
        </div>
      </aside>

      <main className="menu-main">
        <div className="menu-topbar">
          <div className="menu-topbar-copy">
            <span className="menu-topbar-tag">
              {activeSection === "tables" ? "Table Selection" : "Fresh Picks"}
            </span>
            <h2>
              {activeSection === "tables"
                ? `Tables at ${cafe?.cafeName || "this cafe"}`
                : `${cafe?.cafeName || "Cafe"} Menu`}
            </h2>
          </div>

          <button className="cart-icon" type="button" onClick={() => navigate("/cart")}>
            Cart <span>{cartCount}</span>
          </button>
        </div>

        {activeSection === "tables" ? (
          <section className="tables-section">
            <div className="tables-section-header">
              <div>
                <h3>Available Tables</h3>
                <p>
                  Every table shown here belongs only to this cafe. Pick a spot
                  that fits your group and continue to booking when you are
                  ready.
                </p>
              </div>
              <button type="button" className="book-table-btn" onClick={handleBookTable}>
                Book a Table
              </button>
            </div>

            <div className="tables-grid">
              {tables.length > 0 ? (
                tables.map((table) => (
                  <article key={table.id} className="table-card">
                    <img
                      src={resolveImage(table.imageUrl, defaultTableImage)}
                      alt={`Table ${table.tableNumber || table.id}`}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = defaultTableImage;
                      }}
                    />
                    <div className="table-card-body">
                      <div className="table-card-top">
                        <h4>Table {table.tableNumber || table.id}</h4>
                        <span className="table-type-pill">
                          {table.tableType || "Standard"}
                        </span>
                      </div>
                      <div className="table-meta-row">
                        <span>Seats</span>
                        <strong>{table.seats || 0}</strong>
                      </div>
                      <div className="table-meta-row">
                        <span>Reservation Fee</span>
                        <strong>{formatPrice(table.price)}</strong>
                      </div>
                      <button
                        type="button"
                        className="table-book-inline-btn"
                        onClick={handleBookTable}
                      >
                        Continue to Booking
                      </button>
                    </div>
                  </article>
                ))
              ) : (
                <div className="menu-empty-state">
                  <h4>No tables added yet</h4>
                  <p>
                    This cafe has not published any tables yet. Please check
                    back later.
                  </p>
                </div>
              )}
            </div>
          </section>
        ) : (
          <section className="menu-section">
            <div className="menu-section-header">
              <div>
                <h3>{menuSections.find((section) => section.key === activeSection)?.label || "Menu"}</h3>
                <p>
                  {visibleMenuItems.length} item{visibleMenuItems.length === 1 ? "" : "s"} available in
                  this section.
                </p>
              </div>
            </div>

            <div className="menu-grid">
              {visibleMenuItems.length > 0 ? (
                visibleMenuItems.map((item) => (
                  <article key={item.id} className="menu-card">
                    <button
                      type="button"
                      className={`favorite-btn ${favoriteItemIds.includes(item.id) ? "active" : ""}`}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleFavorite(item);
                      }}
                      aria-label={
                        favoriteItemIds.includes(item.id)
                          ? "Remove from favourites"
                          : "Add to favourites"
                      }
                    >
                      {favoriteItemIds.includes(item.id) ? "\u2665" : "\u2661"}
                    </button>
                    <img
                      src={resolveImage(item.imageUrl, defaultMenuImage)}
                      alt={item.itemName || item.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = defaultMenuImage;
                      }}
                    />

                    <div className="menu-card-body">
                      <div className="menu-card-copy">
                        <h3>{item.itemName || item.name}</h3>
                        <p className="menu-description">{item.description}</p>
                      </div>

                      <div className="menu-footer">
                        <span className="price">{formatPrice(item.price)}</span>
                        <button
                          className="add-btn"
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            addToCart(item);
                          }}
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="menu-empty-state">
                  <h4>No items in this section yet</h4>
                  <p>Try another category from the sidebar to keep browsing.</p>
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default CafeMenu;
