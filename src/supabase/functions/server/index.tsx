import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-db0db957/health", (c) => {
  return c.json({ status: "ok" });
});

// Products endpoints
app.get("/make-server-db0db957/products", async (c) => {
  try {
    const { category, location, search, userId } = c.req.query();
    
    let products = await kv.getByPrefix("product:");
    
    // Filter by search query
    if (search) {
      const searchLower = search.toLowerCase();
      products = products.filter(product => 
        product.title?.toLowerCase().includes(searchLower) ||
        product.description?.toLowerCase().includes(searchLower) ||
        product.category?.toLowerCase().includes(searchLower)
      );
    }
    
    // Filter by category
    if (category && category !== 'all') {
      products = products.filter(product => product.category === category);
    }
    
    // Filter by location
    if (location) {
      products = products.filter(product => 
        product.location?.toLowerCase().includes(location.toLowerCase())
      );
    }
    
    // Filter by user if requested
    if (userId) {
      products = products.filter(product => product.userId === userId);
    }
    
    return c.json({ products: products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) });
  } catch (error) {
    console.log("Error fetching products:", error);
    return c.json({ error: "Failed to fetch products" }, 500);
  }
});

app.post("/make-server-db0db957/products", async (c) => {
  try {
    const body = await c.req.json();
    const { title, description, price, category, location, images, userId, userEmail } = body;
    
    if (!title || !price || !userId) {
      return c.json({ error: "Missing required fields: title, price, userId" }, 400);
    }
    
    const productId = `product:${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const product = {
      id: productId,
      title,
      description,
      price: parseFloat(price),
      category: category || 'other',
      location: location || '',
      images: images || [],
      userId,
      userEmail,
      createdAt: new Date().toISOString(),
      status: 'active'
    };
    
    await kv.set(productId, product);
    return c.json({ product });
  } catch (error) {
    console.log("Error creating product:", error);
    return c.json({ error: "Failed to create product" }, 500);
  }
});

app.get("/make-server-db0db957/products/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const product = await kv.get(`product:${id}`);
    
    if (!product) {
      return c.json({ error: "Product not found" }, 404);
    }
    
    return c.json({ product });
  } catch (error) {
    console.log("Error fetching product:", error);
    return c.json({ error: "Failed to fetch product" }, 500);
  }
});

app.put("/make-server-db0db957/products/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const productKey = `product:${id}`;
    
    const existingProduct = await kv.get(productKey);
    if (!existingProduct) {
      return c.json({ error: "Product not found" }, 404);
    }
    
    const updatedProduct = {
      ...existingProduct,
      ...body,
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(productKey, updatedProduct);
    return c.json({ product: updatedProduct });
  } catch (error) {
    console.log("Error updating product:", error);
    return c.json({ error: "Failed to update product" }, 500);
  }
});

app.delete("/make-server-db0db957/products/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const productKey = `product:${id}`;
    
    const product = await kv.get(productKey);
    if (!product) {
      return c.json({ error: "Product not found" }, 404);
    }
    
    await kv.del(productKey);
    return c.json({ success: true });
  } catch (error) {
    console.log("Error deleting product:", error);
    return c.json({ error: "Failed to delete product" }, 500);
  }
});

// Reviews endpoints
app.get("/make-server-db0db957/reviews/:productId", async (c) => {
  try {
    const productId = c.req.param('productId');
    const reviews = await kv.getByPrefix(`review:${productId}:`);
    
    return c.json({ reviews: reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) });
  } catch (error) {
    console.log("Error fetching reviews:", error);
    return c.json({ error: "Failed to fetch reviews" }, 500);
  }
});

app.post("/make-server-db0db957/reviews", async (c) => {
  try {
    const body = await c.req.json();
    const { productId, userId, userEmail, rating, comment } = body;
    
    if (!productId || !userId || !rating) {
      return c.json({ error: "Missing required fields: productId, userId, rating" }, 400);
    }
    
    const reviewId = `review:${productId}:${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const review = {
      id: reviewId,
      productId,
      userId,
      userEmail,
      rating: parseInt(rating),
      comment: comment || '',
      createdAt: new Date().toISOString()
    };
    
    await kv.set(reviewId, review);
    return c.json({ review });
  } catch (error) {
    console.log("Error creating review:", error);
    return c.json({ error: "Failed to create review" }, 500);
  }
});

// User profile endpoints
app.get("/make-server-db0db957/users/:userId/profile", async (c) => {
  try {
    const userId = c.req.param('userId');
    const profile = await kv.get(`user:${userId}`);
    
    if (!profile) {
      return c.json({ error: "User profile not found" }, 404);
    }
    
    return c.json({ profile });
  } catch (error) {
    console.log("Error fetching user profile:", error);
    return c.json({ error: "Failed to fetch user profile" }, 500);
  }
});

app.post("/make-server-db0db957/users/:userId/profile", async (c) => {
  try {
    const userId = c.req.param('userId');
    const body = await c.req.json();
    const { name, email, location, bio } = body;
    
    const profile = {
      id: `user:${userId}`,
      userId,
      name,
      email,
      location: location || '',
      bio: bio || '',
      joinedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`user:${userId}`, profile);
    return c.json({ profile });
  } catch (error) {
    console.log("Error creating/updating user profile:", error);
    return c.json({ error: "Failed to create/update user profile" }, 500);
  }
});

// Categories endpoint
app.get("/make-server-db0db957/categories", (c) => {
  const categories = [
    { id: 'electronics', name: 'Electronics', icon: 'Smartphone' },
    { id: 'furniture', name: 'Furniture', icon: 'Home' },
    { id: 'vehicles', name: 'Vehicles', icon: 'Car' },
    { id: 'clothing', name: 'Clothing', icon: 'Shirt' },
    { id: 'books', name: 'Books', icon: 'Book' },
    { id: 'sports', name: 'Sports', icon: 'Dumbbell' },
    { id: 'home', name: 'Home & Garden', icon: 'House' },
    { id: 'toys', name: 'Toys & Games', icon: 'Gamepad2' },
    { id: 'other', name: 'Other', icon: 'Package' }
  ];
  
  return c.json({ categories });
});

// Locations endpoint
app.get("/make-server-db0db957/locations", async (c) => {
  try {
    const products = await kv.getByPrefix("product:");
    const locations = [...new Set(products.map(p => p.location).filter(Boolean))];
    return c.json({ locations: locations.sort() });
  } catch (error) {
    console.log("Error fetching locations:", error);
    return c.json({ error: "Failed to fetch locations" }, 500);
  }
});

// Chat with Gemini API
app.post("/make-server-db0db957/chat", async (c) => {
  try {
    const { message } = await c.req.json();
    const apiKey = Deno.env.get('GEMINI_API_KEY');
    
    if (!apiKey) {
      return c.json({ error: "Gemini API key not configured" }, 500);
    }
    
    // Get all products for context
    const products = await kv.getByPrefix("product:");
    const productContext = products.map(p => 
      `${p.title} - ₹${p.price} in ${p.location} (Category: ${p.category}) - ${p.description}`
    ).join('\n');
    
    const systemPrompt = `You are a helpful assistant for LocalMarket, an Indian marketplace platform for buying and selling used goods. 
    You have access to the following products currently listed on the platform:
    
    ${productContext}
    
    Help users find products, answer questions about listings, and provide general marketplace assistance. 
    Always mention prices in INR (₹) and be helpful in connecting buyers with the right products.
    Keep responses concise and friendly.`;
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `${systemPrompt}\n\nUser: ${message}`
          }]
        }]
      })
    });
    
    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }
    
    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't process your request.";
    
    return c.json({ reply });
  } catch (error) {
    console.log("Error in chat endpoint:", error);
    return c.json({ error: "Failed to process chat message" }, 500);
  }
});

Deno.serve(app.fetch);