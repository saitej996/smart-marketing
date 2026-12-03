
import { useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
  RefreshCw,
  Search,
  MapPin,
  TrendingUp,
  IndianRupee,
  Package,
  CalendarDays,
  AlertCircle,
  BarChart3
} from "lucide-react";

import "../styles/MarketRates.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

// Currency format
const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(value) || 0);

// Date format
const formatDate = (value) => {
  if (!value) return "N/A";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

export default function MarketRates() {

  // States
  const [rates, setRates] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All");

  const [lastUpdated, setLastUpdated] = useState(null);

  // Fetch Market Rates and Products
  const fetchRates = async () => {
    try {
      setLoading(true);
      setError("");

      const [ratesResponse, productsResponse] =
        await Promise.all([
          axios.get(`${API_URL}/api/market-rates`),
          axios.get(`${API_URL}/api/products`)
        ]);

      const marketData = ratesResponse.data.data || [];

      const productData =
        productsResponse.data.data ||
        productsResponse.data;

      setRates(Array.isArray(marketData) ? marketData : []);

      setProducts(
        Array.isArray(productData) ? productData : []
      );

      setLastUpdated(new Date());

    } catch (err) {
      console.error("Market Rates Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to fetch data. Check your backend server."
      );

    } finally {
      setLoading(false);
    }
  };

  // Load data when page opens
  useEffect(() => {
    fetchRates();
  }, []);

  // Location Filter Options
  const locations = useMemo(() => {
    return [
      "All",
      ...new Set(
        rates.map((rate) => rate.location).filter(Boolean)
      )
    ];
  }, [rates]);

  // Product ID to Product Name
  const productNames = useMemo(() => {
    return Object.fromEntries(
      products.map((product) => [
        Number(product.product_id),
        product.product_name
      ])
    );
  }, [products]);

  // Search and Location Filter
  const filteredRates = useMemo(() => {

    return rates.filter((rate) => {

      const text = search.toLowerCase();

      const productName =
        productNames[Number(rate.product_id)] || "";

      const matchesSearch =
        productName.toLowerCase().includes(text) ||
        String(rate.product_id).includes(text) ||
        String(rate.location || "").toLowerCase().includes(text) ||
        String(rate.source || "").toLowerCase().includes(text);

      const matchesLocation =
        location === "All" || rate.location === location;

      return matchesSearch && matchesLocation;
    });

  }, [rates, search, location, productNames]);

  // Statistics
  const stats = useMemo(() => {

    if (!rates.length) {
      return {
        total: 0,
        average: 0,
        minimum: 0,
        maximum: 0
      };
    }

    const prices = rates.map(
      (rate) => Number(rate.market_price) || 0
    );

    return {
      total: rates.length,

      average:
        prices.reduce((sum, price) => sum + price, 0) /
        prices.length,

      minimum: Math.min(...prices),

      maximum: Math.max(...prices)
    };

  }, [rates]);

  return (
    <div className="market-page">

      {/* Header */}
      <div className="market-header">

        <div>
          <span className="market-eyebrow">
            SMART MARKETING / MANAGEMENT
          </span>

          <h1>Market Rates</h1>

          <p>
            Monitor agricultural product prices and
            location-wise market trends.
          </p>
        </div>

        <button
          className="refresh-btn"
          onClick={fetchRates}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "spinning" : ""}
          />

          {loading ? "Loading..." : "Refresh Rates"}
        </button>

      </div>

      {/* Statistics */}
      <div className="market-stats">

        <div className="market-stat-card">
          <div className="stat-icon green">
            <Package size={23} />
          </div>

          <div>
            <span>Total Records</span>
            <h2>{stats.total}</h2>
            <small>Available market entries</small>
          </div>
        </div>

        <div className="market-stat-card">
          <div className="stat-icon blue">
            <IndianRupee size={23} />
          </div>

          <div>
            <span>Average Price</span>
            <h2>{currency(stats.average)}</h2>
            <small>Across all records</small>
          </div>
        </div>

        <div className="market-stat-card">
          <div className="stat-icon orange">
            <TrendingUp size={23} />
          </div>

          <div>
            <span>Minimum Price</span>
            <h2>{currency(stats.minimum)}</h2>
            <small>Lowest market price</small>
          </div>
        </div>

        <div className="market-stat-card">
          <div className="stat-icon purple">
            <BarChart3 size={23} />
          </div>

          <div>
            <span>Maximum Price</span>
            <h2>{currency(stats.maximum)}</h2>
            <small>Highest market price</small>
          </div>
        </div>

      </div>

      {/* Error Message */}
      {error && (
        <div className="market-error">
          <AlertCircle size={20} />

          <span>{error}</span>

          <button onClick={fetchRates}>
            Retry
          </button>
        </div>
      )}

      {/* Market Table */}
      <div className="market-table-card">

        <div className="table-heading">

          <div>
            <h2>Latest Market Prices</h2>
            <p>Information fetched from your database</p>
          </div>

          <span className="live-indicator">
            <span></span> API Connected
          </span>

        </div>

        {/* Filters */}
        <div className="market-filters">

          <div className="search-box">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search product, location or source..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          >
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc === "All" ? "All Locations" : loc}
              </option>
            ))}
          </select>

        </div>

        {/* Loading */}
        {loading && (
          <div className="market-loading">
            <RefreshCw className="spinning" size={28} />
            <p>Fetching market rates...</p>
          </div>
        )}

        {/* Data Table */}
        {!loading && !error && (
          <div className="table-responsive">

            <table className="market-table">

              <thead>
                <tr>
                  <th>RATE ID</th>
                  <th>PRODUCT</th>
                  <th>LOCATION</th>
                  <th>MIN PRICE</th>
                  <th>MAX PRICE</th>
                  <th>MARKET PRICE</th>
                  <th>DATE</th>
                  <th>SOURCE</th>
                </tr>
              </thead>

              <tbody>

                {filteredRates.map((rate) => (

                  <tr key={rate.rate_id}>

                    <td>
                      <span className="rate-id">
                        #{rate.rate_id}
                      </span>
                    </td>

                    <td>
                      <strong>
                        {productNames[Number(rate.product_id)] ||
                          `Product #${rate.product_id}`}
                      </strong>
                    </td>

                    <td>
                      <span className="location-cell">
                        <MapPin size={15} />
                        {rate.location}
                      </span>
                    </td>

                    <td>{currency(rate.min_price)}</td>

                    <td>{currency(rate.max_price)}</td>

                    <td>
                      <strong className="price-highlight">
                        {currency(rate.market_price)}
                      </strong>
                    </td>

                    <td>
                      <span className="date-cell">
                        <CalendarDays size={14} />
                        {formatDate(rate.rate_date)}
                      </span>
                    </td>

                    <td>
                      <span className="source-badge">
                        {rate.source || "N/A"}
                      </span>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

            {filteredRates.length === 0 && (
              <div className="empty-market">
                <Package size={40} />

                <h3>No Market Rates Found</h3>

                <p>
                  Try changing your search or location filter.
                </p>
              </div>
            )}

          </div>
        )}

        {/* Footer */}
        <div className="market-footer">

          <span>
            Showing {filteredRates.length} of {rates.length} records
          </span>

          <span>
            Last updated:{" "}
            {lastUpdated
              ? lastUpdated.toLocaleTimeString("en-IN")
              : "Not available"}
          </span>

        </div>

      </div>

    </div>
  );
}
