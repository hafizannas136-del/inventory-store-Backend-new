
"use client";

import { useEffect, useState } from "react";

const iconShapes = {
  laptop: (
    <>
      <rect x="5" y="4" width="14" height="12" rx="2" />
      <path d="m5 16-3 4h20l-3-4" />
    </>
  ),
  books: (
    <>
      <rect x="3" y="4" width="5" height="16" rx="1" />
      <rect x="9" y="4" width="5" height="16" rx="1" />
      <path d="m15 5 4-1 3 15-4 1zM3 8h5m1 0h5" />
    </>
  ),
  bricks: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <path d="M3 10h18M3 14h18M9 5v5m6 0v4m-6 0v5" />
    </>
  ),
  wrench: (
    <>
      <path d="M21 7a6 6 0 0 1-7.7 5.8l-7.9 7.9a2 2 0 0 1-2.8-2.8l7.9-7.9A6 6 0 0 1 17 2.5l-3.5 3.6L17 9.5l3.6-3.6c.2.4.4.7.4 1.1Z" />
    </>
  ),
  cart: (
    <>
      <path d="M2 3h3l3 12h11l3-8H6" />
      <circle cx="9" cy="20" r="1" />
      <circle cx="18" cy="20" r="1" />
    </>
  ),
  broom: (
    <>
      <path d="m13 11 7-8m-9 6 5 4-3 4-5-4zM8 13l-5 5 7 4 3-5m-6 3 3-4" />
    </>
  ),
  chair: (
    <>
      <path d="M6 13V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8M5 17v4m14-4v4" />
      <rect x="4" y="13" width="16" height="4" rx="1" />
    </>
  ),
  shirt: (
    <>
      <path d="m8 4-5 3-2 4 4 3 2-2v8h10v-8l2 2 4-3-2-4-5-3a4 4 0 0 1-8 0Z" />
    </>
  ),
  car: (
    <>
      <path d="m5 10 2-5h10l2 5M5 17v2m14-2v2M6 14h2m8 0h2" />
      <rect x="3" y="10" width="18" height="7" rx="2" />
    </>
  ),
  stethoscope: (
    <>
      <path d="M5 3H3v5a5 5 0 0 0 10 0V3h-2M8 13v3a5 5 0 0 0 10 0v-2" />
      <circle cx="18" cy="11" r="3" />
    </>
  ),
  package: (
    <>
      <path d="M3 7 12 2l9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5" />
    </>
  ),
  dashboard: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 12h18M12 3v18" />
    </>
  ),
  list: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 8h10M7 12h10M7 16h10" />
    </>
  ),
  warning: (
    <>
      <path d="M10.3 4.5a2 2 0 0 1 3.4 0l7.9 13.6a2 2 0 0 1-1.7 3H4.1a2 2 0 0 1-1.7-3ZM12 9v4m0 4h.01" />
    </>
  ),
  outOfStock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m6 18 12-12" />
    </>
  ),
  chart: (
    <>
      <path d="M4 3v17h16M9 16v-4m5 4V6m5 10V9" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  close: (
    <>
      <path d="m6 6 12 12M18 6 6 18" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  )
};

function Icon({ name }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="inline-block shrink-0 align-middle"
    >
      {iconShapes[name]}
    </svg>
  );
}

async function inventoryRequest(change) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_STOREFLOW_API_URL || "http://localhost:4000"}/api/inventory`, change ? {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(change)
  } : { cache: "no-store" });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Could not reach the inventory backend.");
  return data;
}

const emptyForm = {
  name: "",
  category: "",
  quantity: "0",
  unit: "Pieces",
  location: "",
  shelf: "",
  row: "",
  minStock: "5"
};

export default function Home() {
  const [inventory, setInventory] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [categoryData, setCategoryData] = useState([]);
  const [revision, setRevision] = useState(0);
  const [editingRevision, setEditingRevision] = useState(0);
  const [canImport, setCanImport] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activePage, setActivePage] = useState("Dashboard");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [stockAmounts, setStockAmounts] = useState({});
  const [stockActions, setStockActions] = useState({});

  function applyInventory(data) {
    setInventory(data.inventory);
    setCategoryData(data.categories);
    setRevision(data.revision);
    try {
      setCanImport(data.revision === 0 && localStorage.getItem("myInventory") !== null);
    } catch {
      setCanImport(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    inventoryRequest().then(data => {
      if (!cancelled) {
        applyInventory(data);
        setLoaded(true);
      }
    }).catch(err => {
      if (!cancelled) setError(err.message);
    });
    return () => { cancelled = true; };
  }, []);

  async function changeInventory(change) {
    if (pending) return false;
    setPending(true);
    setError("");
    try {
      applyInventory(await inventoryRequest(change));
      return true;
    } catch (err) {
      alert(err.message);
      return false;
    } finally {
      setPending(false);
    }
  }

  async function importBrowserInventory() {
    try {
      const items = JSON.parse(localStorage.getItem("myInventory"));
      await changeInventory({ operation: "import", items });
    } catch {
      alert("Could not read the inventory saved in this browser.");
    }
  }

  // Dashboard calculations
  let totalQuantity = 0;
  let lowStock = 0;
  let outOfStock = 0;
  let available = 0;

  for (const item of inventory) {
    totalQuantity += Number(item.quantity);

    if (item.quantity === 0) {
      outOfStock++;
    } else if (item.quantity <= item.minStock) {
      lowStock++;
    } else {
      available++;
    }
  }

  // Search with for loop
  const filteredInventory = [];

  for (const item of inventory) {
    const text = search.toLowerCase();

    const matchesSearch =
      item.name.toLowerCase().includes(text) ||
      item.category.toLowerCase().includes(text) ||
      item.location.toLowerCase().includes(text) ||
      item.shelf.toLowerCase().includes(text) ||
      item.row.toLowerCase().includes(text);

    const matchesCategory =
      activeCategory === "All" ||
      item.category === activeCategory;

    const matchesPage =
      activePage === "Dashboard" ||
      (activePage === "Low Stock" && item.quantity <= item.minStock && item.quantity > 0) ||
      (activePage === "Out of Stock" && item.quantity === 0) ||
      activePage === "All Items";

    if (matchesSearch && matchesCategory && matchesPage) {
      filteredInventory.push(item);
    }
  }

  function openAddModal() {
    setEditingId(null);
    setForm({ ...emptyForm, category: categoryData[0]?.name || "" });
    setShowModal(true);
  }

  function editItem(item) {
    setEditingId(item.id);
    setEditingRevision(revision);

    setForm({
      name: item.name,
      category: item.category,
      quantity: String(item.quantity),
      unit: item.unit,
      location: item.location,
      shelf: item.shelf,
      row: item.row,
      minStock: String(item.minStock)
    });

    setShowModal(true);
  }

  async function saveItem(e) {
    e.preventDefault();
    const saved = await changeInventory({
      operation: editingId === null ? "create" : "edit",
      id: editingId,
      revision: editingRevision,
      item: { ...form, quantity: Number(form.quantity), minStock: Number(form.minStock) }
    });

    if (saved) {
      setShowModal(false);
      setEditingId(null);
    }
  }

  async function deleteItem(id) {
    if (confirm("Are you sure you want to delete this item?")) {
      await changeInventory({ operation: "delete", id });
    }
  }

  async function updateStock(id) {
    const saved = await changeInventory({
      operation: "stock",
      id,
      amount: Number(stockAmounts[id]),
      action: stockActions[id] || "in"
    });
    if (saved) setStockAmounts(prev => ({ ...prev, [id]: "" }));
  }

  if (!loaded) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        {error ? (
          <div role="alert" className="p-5 text-center">
            <p>{error}</p>
            <button className="mt-3 underline" onClick={() => window.location.reload()}>Retry</button>
          </div>
        ) : "Loading Inventory..."}
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f7f8] text-slate-800">

      {/* Sidebar */}
      <aside className="fixed hidden lg:flex flex-col w-64 h-screen bg-[#102d2a] text-white p-6 z-20">

        <div className="flex items-center gap-3 mb-10">
          <div className="bg-emerald-500 w-11 h-11 rounded-xl flex items-center justify-center text-2xl">
            <Icon name="package" />
          </div>

          <div>
            <h1 className="font-bold text-lg">StoreFlow</h1>
            <p className="text-xs text-emerald-200">Inventory System</p>
          </div>
        </div>

        <p className="text-xs text-emerald-300 uppercase tracking-widest mb-4">
          Main Menu
        </p>

        {[
          ["Dashboard", "dashboard"],
          ["All Items", "list"],
          ["Low Stock", "warning"],
          ["Out of Stock", "outOfStock"]
        ].map(([page, icon]) => (
          <button
            key={page}
            onClick={() => {
              setActivePage(page);
              setActiveCategory("All");
            }}
            className={`flex items-center gap-3 p-3 rounded-xl mb-2 text-sm text-left transition ${
              activePage === page
                ? "bg-emerald-500 text-white"
                : "text-slate-300 hover:bg-white/10"
            }`}
          >
            <span className="text-lg"><Icon name={icon} /></span>
            {page}
          </button>
        ))}

        <div className="mt-auto bg-white/10 p-4 rounded-xl">
          <p className="font-semibold text-sm">Store Inventory</p>
          <p className="text-xs text-emerald-200 mt-1">
            {inventory.length} registered items
          </p>
          <div className="h-1.5 bg-white/20 rounded-full mt-3 overflow-hidden">
            <div className="bg-emerald-400 h-full w-full rounded-full" />
          </div>
        </div>

      </aside>

      {/* Main Area */}
      <section className="lg:ml-64 min-h-screen">

        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-5 md:px-8 py-5 flex flex-wrap justify-between items-center gap-4">

          <div>
            <p className="text-xs text-slate-400 mb-1">
              STORE MANAGEMENT / {activePage.toUpperCase()}
            </p>
            <h2 className="text-2xl font-bold text-[#163d37]">
              {activePage}
            </h2>
          </div>

          <button
            onClick={openAddModal}
            disabled={pending}
            className="bg-[#167b61] hover:bg-[#11654f] text-white px-5 py-3 rounded-xl font-semibold text-sm shadow-lg shadow-emerald-900/10 transition"
          >
            <Icon name="plus" /> Add New Item
          </button>

        </header>

        <div className="p-5 md:p-8 max-w-[1600px] mx-auto">

          {canImport && (
            <button
              onClick={importBrowserInventory}
              disabled={pending}
              className="mb-4 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-emerald-700"
            >
              Import inventory saved in this browser
            </button>
          )}

          {/* Welcome */}
          <div className="bg-gradient-to-r from-[#123e35] to-[#19775c] rounded-2xl p-6 md:p-8 text-white mb-7 relative overflow-hidden">
            <div className="relative z-10">
              <p className="text-emerald-200 text-sm mb-2">
                INVENTORY OVERVIEW
              </p>
              <h2 className="text-2xl md:text-3xl font-bold">
                Everything in one place.
              </h2>
              <p className="text-emerald-100 text-sm mt-2 max-w-xl">
                Search, manage and locate any item in your store without
                physically searching through racks.
              </p>
            </div>

            <div className="absolute right-5 top-0 text-[130px] opacity-10">
              <Icon name="package" />
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-7">

            {[
              {
                title: "Total Items",
                value: inventory.length,
                icon: "package",
                color: "blue"
              },
              {
                title: "Total Quantity",
                value: totalQuantity.toLocaleString(),
                icon: "chart",
                color: "green"
              },
              {
                title: "Low Stock",
                value: lowStock,
                icon: "warning",
                color: "orange"
              },
              {
                title: "Out of Stock",
                value: outOfStock,
                icon: "outOfStock",
                color: "red"
              }
            ].map((stat, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition"
              >
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm text-slate-500 font-medium">
                    {stat.title}
                  </span>
                  <span className="text-2xl"><Icon name={stat.icon} /></span>
                </div>
                <h3 className="text-3xl font-bold text-slate-800">
                  {stat.value}
                </h3>
              </div>
            ))}

          </div>

          {/* Search */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm mb-7">

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="font-bold text-lg">Find Store Items</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Search by item, category, rack, shelf or row
                </p>
              </div>
              <span className="text-xs bg-emerald-50 text-emerald-700 px-3 py-2 rounded-lg">
                {filteredInventory.length} Results Found
              </span>
            </div>

            <div className="relative">
              <span className="absolute left-4 top-3.5 text-slate-400">
                <Icon name="search" />
              </span>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="What are you looking for? e.g. Laptop, Rack A, Shelf 02..."
                className="w-full border border-slate-200 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

          </div>

          {/* Categories */}
          <div className="mb-7">

            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Browse Categories</h3>
              <button
                onClick={() => setActiveCategory("All")}
                className="text-sm text-emerald-700 font-semibold"
              >
                View All
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">

              {categoryData.map((category, index) => {
                const count = inventory.filter(
                  item => item.category === category.name
                ).length;

                const quantity = inventory
                  .filter(item => item.category === category.name)
                  .reduce((sum, item) => sum + item.quantity, 0);

                const selected = activeCategory === category.name;

                return (
                  <button
                    key={index}
                    onClick={() => {
                      setActiveCategory(
                        selected ? "All" : category.name
                      );
                      setActivePage("All Items");
                    }}
                    className={`text-left p-4 rounded-2xl border transition hover:-translate-y-1 hover:shadow-md ${
                      selected
                        ? "bg-emerald-50 border-emerald-500 ring-2 ring-emerald-100"
                        : "bg-white border-slate-100"
                    }`}
                  >
                    <span className="text-3xl"><Icon name={category.icon} /></span>
                    <h4 className="font-semibold text-sm mt-3 leading-5">
                      {category.name}
                    </h4>
                    <p className="text-xs text-slate-400 mt-2">
                      {count} Items
                    </p>
                    <p className="text-xs text-emerald-700 font-semibold mt-1">
                      {quantity} Units in stock
                    </p>
                  </button>
                );
              })}

            </div>
          </div>

          {/* Inventory Table */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">

            <div className="p-5 flex flex-wrap justify-between items-center gap-3 border-b">
              <div>
                <h3 className="font-bold text-lg">Inventory Records</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Complete item and storage location details
                </p>
              </div>

              <button
                onClick={() => {
                  setActiveCategory("All");
                  setActivePage("All Items");
                  setSearch("");
                }}
                className="text-sm text-emerald-700 font-semibold"
              >
                Clear Filters
              </button>
            </div>

            <div className="overflow-x-auto">

              <table className="w-full text-sm text-left min-w-[950px]">

                <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                  <tr>
                    <th className="p-4">Item Name</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Quantity</th>
                    <th className="p-4">Availability</th>
                    <th className="p-4">Storage Location</th>
                    <th className="p-4">Stock Management</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredInventory.map(item => (

                    <tr key={item.id} className="border-t hover:bg-slate-50/70">

                      <td className="p-4">
                        <p className="font-semibold text-slate-800">
                          {item.name}
                        </p>
                      </td>

                      <td className="p-4 text-slate-500 text-xs">
                        {item.category}
                      </td>

                      <td className="p-4">
                        <span className="font-bold text-base">
                          {item.quantity}
                        </span>
                        <span className="text-xs text-slate-400 ml-1">
                          {item.unit}
                        </span>
                      </td>

                      <td className="p-4">
                        {item.quantity === 0 ? (
                          <span className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-xs font-semibold">
                            Out of Stock
                          </span>
                        ) : item.quantity <= item.minStock ? (
                          <span className="bg-amber-50 text-amber-700 px-3 py-1.5 rounded-lg text-xs font-semibold">
                            Low Stock
                          </span>
                        ) : (
                          <span className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg text-xs font-semibold">
                            Available
                          </span>
                        )}
                      </td>

                      <td className="p-4">
                        <p className="font-semibold text-slate-700">
                          {item.location}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          {item.shelf} / {item.row}
                        </p>
                      </td>

                      <td className="p-4">
                        <div className="flex gap-2 mb-2">

                          <select
                            value={stockActions[item.id] || "in"}
                            onChange={e =>
                              setStockActions(prev => ({
                                ...prev,
                                [item.id]: e.target.value
                              }))
                            }
                            className="border rounded-lg p-2 text-xs"
                          >
                            <option value="in">Stock In</option>
                            <option value="out">Stock Out</option>
                          </select>

                          <input
                            type="number"
                            min="1"
                            placeholder="Qty"
                            value={stockAmounts[item.id] || ""}
                            onChange={e =>
                              setStockAmounts(prev => ({
                                ...prev,
                                [item.id]: e.target.value
                              }))
                            }
                            className="border rounded-lg p-2 w-16 text-xs"
                          />

                        </div>

                        <button
                          onClick={() => updateStock(item.id)}
                          disabled={pending}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg text-xs font-semibold"
                        >
                          Update Stock
                        </button>
                      </td>

                      <td className="p-4">
                        <div className="flex gap-3">
                          <button
                            onClick={() => editItem(item)}
                            disabled={pending}
                            className="text-blue-600 font-semibold hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteItem(item.id)}
                            disabled={pending}
                            className="text-red-500 font-semibold hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      </td>

                    </tr>
                  ))}

                  {filteredInventory.length === 0 && (
                    <tr>
                      <td colSpan="7" className="p-12 text-center">
                        <div className="text-4xl mb-3"><Icon name="search" /></div>
                        <p className="font-semibold text-slate-700">
                          No Items Found
                        </p>
                        <p className="text-slate-400 text-sm mt-1">
                          Try another search or category.
                        </p>
                      </td>
                    </tr>
                  )}

                </tbody>
              </table>

            </div>
          </div>

          <p className="text-center text-xs text-slate-400 mt-8">
            StoreFlow Inventory Management System
          </p>

        </div>
      </section>

      {/* Add / Edit Modal */}
      {showModal && (

        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

            <div className="bg-[#123e35] text-white p-6 rounded-t-2xl flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold">
                  {editingId !== null ? "Edit Inventory Item" : "Add New Item"}
                </h3>
                <p className="text-emerald-200 text-xs mt-1">
                  Enter item and storage details
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                aria-label="Close"
                className="text-2xl hover:text-emerald-300"
              >
                <Icon name="close" />
              </button>
            </div>

            <form onSubmit={saveItem} className="p-6">

              <div className="grid sm:grid-cols-2 gap-4">

                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold mb-2">
                    Item Name
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={e => setForm({...form, name: e.target.value})}
                    placeholder="Enter item name"
                    className="w-full border rounded-xl p-3 outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold mb-2">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={e => setForm({...form, category: e.target.value})}
                    className="w-full border rounded-xl p-3 bg-white"
                  >
                    {categoryData.map(category => (
                      <option key={category.name} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.quantity}
                    onChange={e => setForm({...form, quantity: e.target.value})}
                    className="w-full border rounded-xl p-3"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Unit
                  </label>
                  <select
                    value={form.unit}
                    onChange={e => setForm({...form, unit: e.target.value})}
                    className="w-full border rounded-xl p-3 bg-white"
                  >
                    {[
                      "Pieces", "Boxes", "Packets", "Kg", "Grams",
                      "Litres", "Metres", "Bags", "Cartons",
                      "Sets", "Pairs", "Reams", "Rolls", "Bottles"
                    ].map(unit => (
                      <option key={unit}>{unit}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Rack / Location
                  </label>
                  <input
                    required
                    value={form.location}
                    onChange={e => setForm({...form, location: e.target.value})}
                    placeholder="e.g. Rack A"
                    className="w-full border rounded-xl p-3"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Shelf
                  </label>
                  <input
                    required
                    value={form.shelf}
                    onChange={e => setForm({...form, shelf: e.target.value})}
                    placeholder="e.g. Shelf 02"
                    className="w-full border rounded-xl p-3"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Row
                  </label>
                  <input
                    required
                    value={form.row}
                    onChange={e => setForm({...form, row: e.target.value})}
                    placeholder="e.g. Row 01"
                    className="w-full border rounded-xl p-3"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Minimum Stock Alert
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.minStock}
                    onChange={e => setForm({...form, minStock: e.target.value})}
                    className="w-full border rounded-xl p-3"
                  />
                </div>

              </div>

              <div className="flex gap-3 mt-7">

                <button
                  type="submit"
                  disabled={pending}
                  className="flex-1 bg-[#167b61] hover:bg-[#11654f] text-white p-3 rounded-xl font-semibold"
                >
                  {editingId !== null ? "Save Changes" : "Add Item"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  Cancel
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </main>
  );
}
