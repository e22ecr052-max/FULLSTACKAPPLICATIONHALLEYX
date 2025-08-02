const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Setting up database...');

// Create tables
const createTables = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Users table (customers and admins)
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          first_name TEXT NOT NULL,
          last_name TEXT NOT NULL,
          role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
          is_active BOOLEAN DEFAULT 1,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Products table
      db.run(`
        CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          description TEXT,
          price DECIMAL(10,2) NOT NULL CHECK (price > 0),
          stock_quantity INTEGER DEFAULT 0 CHECK (stock_quantity >= 0),
          image_url TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Orders table
      db.run(`
        CREATE TABLE IF NOT EXISTS orders (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_number TEXT UNIQUE NOT NULL,
          customer_id INTEGER NOT NULL,
          status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
          total_amount DECIMAL(10,2) NOT NULL,
          shipping_address TEXT,
          billing_address TEXT,
          phone TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (customer_id) REFERENCES users (id)
        )
      `);

      // Order items table
      db.run(`
        CREATE TABLE IF NOT EXISTS order_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_id INTEGER NOT NULL,
          product_id INTEGER NOT NULL,
          quantity INTEGER NOT NULL CHECK (quantity > 0),
          unit_price DECIMAL(10,2) NOT NULL,
          FOREIGN KEY (order_id) REFERENCES orders (id),
          FOREIGN KEY (product_id) REFERENCES products (id)
        )
      `);

      // Settings table
      db.run(`
        CREATE TABLE IF NOT EXISTS settings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          key TEXT UNIQUE NOT NULL,
          value TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      db.run('PRAGMA foreign_keys = ON', (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  });
};

// Seed admin user
const seedAdminUser = async () => {
  const adminEmail = 'admin@example.com';
  const adminPassword = 'admin123';
  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  return new Promise((resolve, reject) => {
    db.get('SELECT id FROM users WHERE email = ?', [adminEmail], (err, row) => {
      if (err) {
        reject(err);
        return;
      }

      if (!row) {
        db.run(
          'INSERT INTO users (email, password, first_name, last_name, role) VALUES (?, ?, ?, ?, ?)',
          [adminEmail, hashedPassword, 'Admin', 'User', 'admin'],
          function(err) {
            if (err) {
              reject(err);
            } else {
              console.log('Admin user created successfully');
              console.log('Email: admin@example.com');
              console.log('Password: admin123');
              resolve();
            }
          }
        );
      } else {
        console.log('Admin user already exists');
        resolve();
      }
    });
  });
};

// Seed sample products
const seedSampleProducts = () => {
  const products = [
    {
      name: 'Premium Widget A',
      description: 'High-quality widget with advanced features and durable construction.',
      price: 29.99,
      stock_quantity: 50
    },
    {
      name: 'Standard Widget B',
      description: 'Reliable widget for everyday use with good performance.',
      price: 15.99,
      stock_quantity: 100
    },
    {
      name: 'Deluxe Widget C',
      description: 'Premium widget with luxury features and exceptional quality.',
      price: 49.99,
      stock_quantity: 25
    },
    {
      name: 'Basic Widget D',
      description: 'Simple and affordable widget for basic needs.',
      price: 9.99,
      stock_quantity: 200
    },
    {
      name: 'Professional Widget E',
      description: 'Professional-grade widget designed for commercial use.',
      price: 79.99,
      stock_quantity: 30
    }
  ];

  return new Promise((resolve, reject) => {
    const stmt = db.prepare('INSERT INTO products (name, description, price, stock_quantity) VALUES (?, ?, ?, ?)');
    
    products.forEach(product => {
      stmt.run([product.name, product.description, product.price, product.stock_quantity]);
    });
    
    stmt.finalize((err) => {
      if (err) {
        reject(err);
      } else {
        console.log('Sample products created successfully');
        resolve();
      }
    });
  });
};

// Seed default settings
const seedDefaultSettings = () => {
  const settings = [
    { key: 'portal_logo', value: '' },
    { key: 'primary_color', value: '#3B82F6' },
    { key: 'secondary_color', value: '#10B981' },
    { key: 'font_family', value: 'Inter' },
    { key: 'dashboard_html', value: '<h2>Welcome to our store!</h2><p>Browse our products and place your orders.</p>' }
  ];

  return new Promise((resolve, reject) => {
    const stmt = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
    
    settings.forEach(setting => {
      stmt.run([setting.key, setting.value]);
    });
    
    stmt.finalize((err) => {
      if (err) {
        reject(err);
      } else {
        console.log('Default settings created successfully');
        resolve();
      }
    });
  });
};

// Main setup function
const setupDatabase = async () => {
  try {
    await createTables();
    await seedAdminUser();
    await seedSampleProducts();
    await seedDefaultSettings();
    
    console.log('Database setup completed successfully!');
    console.log('Database file:', dbPath);
  } catch (error) {
    console.error('Error setting up database:', error);
  } finally {
    db.close();
  }
};

setupDatabase(); 