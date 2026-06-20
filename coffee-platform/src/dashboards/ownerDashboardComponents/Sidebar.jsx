import React from "react";
import "./Sidebar.css";
import { useNavigate } from "react-router-dom";
import {
  FaBookOpen,
  FaCalendarAlt,
  FaChair,
  FaChartPie,
  FaCoffee,
  FaSignOutAlt,
  FaStore,
  FaUsers,
  FaUserTie,
} from "react-icons/fa";
import { clearActiveSession } from "../../utils/session";

const Sidebar = ({ activeTab, setActiveTab, user }) => {
  const navigate = useNavigate();

  const menuItem = (tab, label, icon) => (
    <button
      className={`sidebar-item ${activeTab === tab ? "active" : ""}`}
      onClick={() => setActiveTab(tab)}
    >
      <span className="sidebar-item-icon" aria-hidden="true">{icon}</span>
      {label}
    </button>
  );

  const handleLogout = () => {
    clearActiveSession();
    navigate("/login");
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <span className="sidebar-logo">Owner Panel</span>
      </div>

      <div className="sidebar-user">
        <p>Welcome back!</p>
        <h4>{user?.firstName || "Owner"}</h4>
      </div>

      <div className="sidebar-nav">
        {menuItem("dashboard", "Dashboard", <FaChartPie />)}
        {menuItem("mycafes", "My Cafes", <FaStore />)}
        {menuItem("staff", "Staff", <FaUserTie />)}
        {menuItem("menu", "Menu", <FaBookOpen />)}
        {menuItem("orders", "Orders", <FaCoffee />)}
        {menuItem("reservations", "Reservations", <FaCalendarAlt />)}
        {menuItem("booking", "Tables", <FaChair />)}
        {menuItem("customer_profile", "Customers", <FaUsers />)}
        <button onClick={handleLogout} className="sidebar-item sidebar-item-logout">
          <span className="sidebar-item-icon" aria-hidden="true"><FaSignOutAlt /></span>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
