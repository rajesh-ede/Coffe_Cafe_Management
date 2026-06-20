import React, { useState, useEffect } from "react";
import { FaEdit, FaTrash } from "react-icons/fa";
import "./MenuManagement.css";

const MenuManagement = ({ cafeId, onSuccess }) => {

  const [menuItems, setMenuItems] = useState([]);

  const [newItem, setNewItem] = useState({
    name: "",
    price: "",
    description: "",
    image: null
  });

  const [showMenuPopup, setShowMenuPopup] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  // ⭐ Fetch menu based on selected cafe
  const fetchMenu = async () => {

    // const cafeId = localStorage.getItem("cafeId");

    // if (!cafeId) return;
    if (!cafeId) return;


    const response = await fetch(`http://localhost:8080/api/menu/cafe/${cafeId}`);
    const data = await response.json();

    if (Array.isArray(data)) {
      setMenuItems(data.reverse()); // newest first
    } else {
      console.error("Menu API returned error:", data);
    }

  };

  // ⭐ Load menu on component mount
  // useEffect(() => {
  //   fetchMenu();
  // }, []);

  useEffect(() => {
  fetchMenu();
}, [cafeId]);



  // ⭐ Listen when cafe changes
  // useEffect(() => {

  //   const handleCafeChange = () => {
  //     fetchMenu();
  //   };

  //   window.addEventListener("cafeChanged", handleCafeChange);

  //   return () => {
  //     window.removeEventListener("cafeChanged", handleCafeChange);
  //   };

  // }, []);

  const handleAddItem = async (e) => {

    e.preventDefault();

    // const cafeId = localStorage.getItem("cafeId");

    const formData = new FormData();

    formData.append("itemName", newItem.name);
    formData.append("price", newItem.price);
    formData.append("description", newItem.description);

    if (newItem.image) {
      formData.append("image", newItem.image);
    }

    if (isEditing) {

      await fetch(`http://localhost:8080/api/menu/${editId}`, {
        method: "PUT",
        body: formData
      });

    } else {

      await fetch(`http://localhost:8080/api/menu/cafe/${cafeId}`, {
        method: "POST",
        body: formData
      });

    }

    fetchMenu();
    onSuccess?.(isEditing ? "Menu item updated successfully." : "Menu item added successfully.");

    setNewItem({
      name: "",
      price: "",
      description: "",
      image: null
    });

    setIsEditing(false);
    setEditId(null);
    setShowMenuPopup(false);
  };

  const handleEditItem = (item) => {

    setNewItem({
      name: item.itemName,
      price: item.price,
      description: item.description,
      image: null
    });

    setEditId(item.id);
    setIsEditing(true);
    setShowMenuPopup(true);
  };

  const handleDeleteItem = async (id) => {

    const confirmDelete = window.confirm("Are you sure you want to delete this item ?");
    if (!confirmDelete) return;

    await fetch(`http://localhost:8080/api/menu/${id}`, {
      method: "DELETE"
    });

    fetchMenu();
    onSuccess?.("Menu item deleted successfully.");
  };

  const handleInputChange = (e) => {

    const { name, value, files } = e.target;

    if (name === "image") {

      setNewItem({
        ...newItem,
        image: files[0]
      });

    } else {

      setNewItem({
        ...newItem,
        [name]: value
      });

    }

  };

  return (

    <div className="menu-management-section">

      <div className="menu-header">

        <h3 className="menu-title">Menu Items</h3>

        <button
          className="menu-add-btn"
          onClick={() => setShowMenuPopup(true)}
        >
          Add Menu
        </button>

      </div>

      {showMenuPopup && (

        <div className="modal-overlay">

          <div className="modal">

            <h3>{isEditing ? "Edit Menu Item" : "Add Menu Item"}</h3>

            <form onSubmit={handleAddItem} className="menu-popup-form">

              <input
                className="menu-input"
                name="name"
                placeholder="Item Name"
                value={newItem.name}
                onChange={handleInputChange}
              />

              <input
                className="menu-input"
                name="price"
                placeholder="Price"
                value={newItem.price}
                onChange={handleInputChange}
              />

              <textarea
                className="menu-input"
                name="description"
                placeholder="Description"
                value={newItem.description}
                onChange={handleInputChange}
              />

              <input
                type="file"
                name="image"
                className="menu-input"
                onChange={handleInputChange}
              />

              <div className="modal-actions">

                <button type="submit" className="menu-add-btn">
                  {isEditing ? "Update Item" : "Add Item"}
                </button>

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setShowMenuPopup(false);
                    setNewItem({
                      name: "",
                      price: "",
                      description: "",
                      image: null
                    });
                  }}
                >
                  Cancel
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      <div className="menu-grid">

        {menuItems.map((item) => (

          <div key={item.id} className="menu-card">

            <img
              src={item.imageUrl?.startsWith("http")
                ? item.imageUrl
                : `http://localhost:8080${item.imageUrl}`}
              alt={item.itemName}
              className="menu-image"
            />



            <div className="menu-card-info">

              <span className="menu-card-name">
                {item.itemName}
              </span>

              <span className="menu-card-price">
                ₹{item.price}
              </span>

            </div>

            <div className="menu-card-actions">

              <FaEdit onClick={() => handleEditItem(item)} />

              <FaTrash onClick={() => handleDeleteItem(item.id)} />

            </div>

          </div>

        ))}

      </div>

    </div>

  );

};

export default MenuManagement;
