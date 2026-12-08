import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

const categoryData = [
  {
    name: "Electronics & Electrical Items",
    icon: "laptop",
    color: "blue",
    items: [
      "Laptop", "Desktop Computer", "Monitor", "Keyboard", "Mouse",
      "Printer", "Scanner", "USB Flash Drive", "External Hard Drive",
      "SSD", "RAM", "Motherboard", "Processor", "Graphics Card",
      "HDMI Cable", "USB Cable", "Ethernet Cable", "Power Cable",
      "Mobile Charger", "Power Bank", "Headphones", "Earphones",
      "Speakers", "Microphone", "Webcam", "Router", "Network Switch",
      "Wi-Fi Adapter", "Extension Board", "Electrical Switch",
      "Electrical Socket", "LED Bulb", "Tube Light", "Ceiling Fan",
      "Circuit Breaker", "Fuse", "Battery", "Solar Panel", "Inverter", "UPS"
    ]
  },
  {
    name: "Office & Stationery Items",
    icon: "books",
    color: "purple",
    items: [
      "A4 Paper", "Register", "Notebook", "Diary", "Pen", "Pencil",
      "Marker", "Highlighter", "Eraser", "Sharpener", "Stapler",
      "Staples", "Paper Clips", "Binder Clips", "Scissors", "Glue Stick",
      "Glue Bottle", "Calculator", "File Folder", "Document Folder",
      "Envelope", "Whiteboard", "Whiteboard Marker", "Tape",
      "Paper Cutter", "Ruler", "Printer Ink", "Toner Cartridge",
      "Sticky Notes", "Punch Machine"
    ]
  },
  {
    name: "Hardware & Construction Materials",
    icon: "bricks",
    color: "orange",
    items: [
      "Cement Bags", "Bricks", "Sand", "Gravel", "Steel Rods",
      "Iron Sheets", "Nails", "Screws", "Bolts", "Nuts", "Washers",
      "Hinges", "Door Locks", "Handles", "Pipes", "PVC Pipes",
      "Elbows", "T-Joints", "Water Taps", "Valves", "Paint Buckets",
      "Paint Brushes", "Rollers", "Thinner", "Tile Adhesive", "Tiles",
      "Glass Sheets", "Wooden Boards", "Plywood", "Aluminium Sheets",
      "Silicone Sealant", "Insulation Material"
    ]
  },
  {
    name: "Tools & Machinery",
    icon: "wrench",
    color: "amber",
    items: [
      "Hammer", "Screwdriver", "Spanner", "Wrench", "Pliers",
      "Drill Machine", "Grinding Machine", "Welding Machine",
      "Measuring Tape", "Spirit Level", "Hacksaw", "Hand Saw",
      "Cutter", "Chisel", "Allen Key Set", "Socket Set",
      "Air Compressor", "Generator", "Water Pump", "Electric Motor",
      "Ladder", "Tool Box", "Safety Helmet", "Work Gloves",
      "Safety Shoes"
    ]
  },
  {
    name: "Grocery & Food Items",
    icon: "cart",
    color: "green",
    items: [
      "Rice", "Wheat Flour", "Sugar", "Salt", "Cooking Oil", "Ghee",
      "Tea", "Coffee", "Milk Powder", "Milk", "Biscuits", "Bread",
      "Pasta", "Noodles", "Lentils", "Chickpeas", "Kidney Beans",
      "Spices", "Red Chilli Powder", "Turmeric Powder", "Black Pepper",
      "Canned Food", "Jam", "Honey", "Tomato Ketchup", "Mineral Water",
      "Juice", "Soft Drinks", "Cooking Sauces"
    ]
  },
  {
    name: "Cleaning & Household Items",
    icon: "broom",
    color: "cyan",
    items: [
      "Washing Powder", "Dishwashing Liquid", "Hand Wash",
      "Floor Cleaner", "Toilet Cleaner", "Bleach", "Glass Cleaner",
      "Disinfectant", "Tissue Paper", "Toilet Rolls", "Paper Towels",
      "Garbage Bags", "Broom", "Mop", "Bucket", "Dustpan",
      "Scrub Brush", "Sponge", "Air Freshener", "Laundry Soap"
    ]
  },
  {
    name: "Furniture & Fixtures",
    icon: "chair",
    color: "pink",
    items: [
      "Office Chair", "Executive Chair", "Office Table", "Computer Desk",
      "Conference Table", "Sofa", "Bed", "Mattress", "Cupboard",
      "Cabinet", "Bookshelf", "Storage Rack", "Filing Cabinet",
      "Drawer Unit", "Plastic Chair", "Dining Table", "Reception Desk"
    ]
  },
  {
    name: "Clothing & Safety Equipment",
    icon: "shirt",
    color: "indigo",
    items: [
      "T-Shirts", "Shirts", "Trousers", "Jeans", "Jackets", "Uniforms",
      "Safety Vests", "Safety Helmets", "Safety Gloves", "Safety Goggles",
      "Face Masks", "Safety Shoes", "Raincoats", "Aprons", "Work Boots"
    ]
  },
  {
    name: "Automobile & Spare Parts",
    icon: "car",
    color: "red",
    items: [
      "Car Battery", "Engine Oil", "Air Filter", "Oil Filter",
      "Fuel Filter", "Brake Pads", "Brake Discs", "Spark Plugs",
      "Tyres", "Rims", "Radiator", "Headlights", "Tail Lights",
      "Side Mirrors", "Wiper Blades", "Car Jack", "Wheel Spanner",
      "Belts", "Bearings", "Clutch Plate"
    ]
  },
  {
    name: "Medical & First Aid Supplies",
    icon: "stethoscope",
    color: "teal",
    items: [
      "First Aid Box", "Bandages", "Cotton Rolls", "Gauze",
      "Surgical Gloves", "Face Masks", "Thermometer",
      "Blood Pressure Monitor", "Syringes", "IV Sets",
      "Medical Tape", "Wheelchair", "Crutches", "Sanitizer",
      "Medical Scissors"
    ]
  }
];

// Generate initial inventory using arrays and loops
const initialInventory = [];

for (let c = 0; c < categoryData.length; c++) {
  const category = categoryData[c];

  for (let i = 0; i < category.items.length; i++) {
    initialInventory.push({
      id: `default-${c}-${i}`,
      name: category.items[i],
      category: category.name,
      quantity: 0,
      unit: "Pieces",
      location: "Not Assigned",
      shelf: "-",
      row: "-",
      minStock: 5
    });
  }
}

const categories = categoryData.map(({ name, icon, color }) => ({ name, icon, color }));
const textFields = ["name", "category", "unit", "location", "shelf", "row"];
let database;

export class InventoryError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function openDatabase() {
  if (!database) {
    const filename = resolve(process.env.STOREFLOW_DB_PATH || "data/storeflow.sqlite");
    mkdirSync(dirname(filename), { recursive: true });
    const connection = new DatabaseSync(filename);
    try {
      connection.exec(`
        PRAGMA busy_timeout = 5000;
        CREATE TABLE IF NOT EXISTS inventory (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          revision INTEGER NOT NULL,
          items TEXT NOT NULL
        );
      `);
      database = connection;
    } catch (error) {
      connection.close();
      throw error;
    }
  }
  return database;
}

function readInventory(db) {
  const row = db.prepare("SELECT revision, items FROM inventory WHERE id = 1").get();
  return {
    categories,
    revision: row?.revision ?? 0,
    inventory: row ? JSON.parse(row.items) : initialInventory
  };
}

export function getInventory() {
  return readInventory(openDatabase());
}

function validateItem(item) {
  if (!item || textFields.some(field => typeof item[field] !== "string" || !item[field].trim())) {
    throw new InventoryError("Fill in all item and storage fields.");
  }
  if (!categories.some(category => category.name === item.category)) {
    throw new InventoryError("Select a valid category.");
  }
  const { quantity, minStock } = item;
  if (![quantity, minStock].every(value => Number.isFinite(value) && value >= 0 && value <= Number.MAX_SAFE_INTEGER)) {
    throw new InventoryError("Enter valid non-negative stock values.");
  }
  const fields = Object.fromEntries(textFields.map(field => [field, item[field].trim()]));
  return { ...fields, quantity, minStock };
}

function importItems(items) {
  if (!Array.isArray(items)) throw new InventoryError("Invalid browser inventory.");
  const keys = new Set();
  const itemKey = item => JSON.stringify([item.category, item.name.toLowerCase()]);
  const imported = items.map(item => {
    const record = { ...validateItem(item), id: randomUUID() };
    keys.add(itemKey(record));
    return record;
  });
  return [...imported, ...initialInventory.filter(item => !keys.has(itemKey(item)))];
}

function applyChange(current, change) {
  if (!change || typeof change !== "object") throw new InventoryError("Invalid inventory request.");
  const { operation, id } = change;
  const items = [...current.inventory];
  if (operation === "import") {
    if (current.revision !== 0) throw new InventoryError("The backend already has inventory changes.", 409);
    return importItems(change.items);
  }
  if (operation === "create") {
    return [{ ...validateItem(change.item), id: randomUUID() }, ...items];
  }

  const index = items.findIndex(item => item.id === id);
  if (index < 0) throw new InventoryError("This item no longer exists. Reload the page.", 404);
  const item = items[index];

  switch (operation) {
    case "edit":
      if (change.revision !== current.revision) {
        throw new InventoryError("Inventory changed since you opened this form. Reload and try again.", 409);
      }
      items[index] = { ...validateItem(change.item), id };
      break;
    case "delete":
      items.splice(index, 1);
      break;
    case "stock": {
      const { action, amount } = change;
      if (!["in", "out"].includes(action) || !Number.isSafeInteger(amount) || amount <= 0) {
        throw new InventoryError("Enter a positive whole stock quantity.");
      }
      const quantity = item.quantity + (action === "in" ? amount : -amount);
      if (quantity < 0) throw new InventoryError("Not enough stock available!", 409);
      if (quantity > Number.MAX_SAFE_INTEGER) throw new InventoryError("Stock quantity is too large.");
      items[index] = { ...item, quantity };
      break;
    }
    default:
      throw new InventoryError("Unknown inventory operation.");
  }
  return items;
}

export function changeInventory(change) {
  const db = openDatabase();
  db.exec("BEGIN IMMEDIATE");
  try {
    const current = readInventory(db);
    const inventory = applyChange(current, change);
    const revision = current.revision + 1;
    db.prepare(`
      INSERT INTO inventory (id, revision, items) VALUES (1, ?, ?)
      ON CONFLICT (id) DO UPDATE SET revision = excluded.revision, items = excluded.items
    `).run(revision, JSON.stringify(inventory));
    db.exec("COMMIT");
    return { categories, inventory, revision };
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
