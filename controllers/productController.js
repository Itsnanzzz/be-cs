const supabase = require('../config/supabase');

const productController = {
  // Get All Products
  getAllProducts: async (req, res) => {
    try {
      const { category_id, available } = req.query;

      let query = supabase
        .from('products')
        .select(`
          *,
          categories:category_id (
            id,
            name,
            description
          )
        `)
        .order('created_at', { ascending: false });

      // Apply filters
      if (category_id) {
        query = query.eq('category_id', category_id);
      }

      if (available !== undefined) {
        query = query.eq('is_available', available === 'true');
      }

      const { data: products, error } = await query;

      if (error) throw error;

      res.json({ products });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Get Product by ID
  getProductById: async (req, res) => {
    try {
      const { id } = req.params;

      const { data: product, error } = await supabase
        .from('products')
        .select(`
          *,
          categories:category_id (
            id,
            name,
            description
          )
        `)
        .eq('id', id)
        .single();

      if (error) throw error;

      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      res.json({ product });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Create Product (Admin/Staff only)
  createProduct: async (req, res) => {
    try {
      const {
        category_id,
        name,
        description,
        price,
        cost_price,
        stock,
        image_url,
        preparation_time
      } = req.body;

      const { data: product, error } = await supabase
        .from('products')
        .insert([
          {
            category_id,
            name,
            description,
            price: parseFloat(price),
            cost_price: cost_price ? parseFloat(cost_price) : null,
            stock: parseInt(stock),
            image_url,
            preparation_time: preparation_time ? parseInt(preparation_time) : null
          }
        ])
        .select(`
          *,
          categories:category_id (
            id,
            name
          )
        `)
        .single();

      if (error) throw error;

      res.status(201).json({
        message: 'Product created successfully',
        product
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Update Product (Admin/Staff only)
  updateProduct: async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Convert numeric fields
      if (updateData.price) updateData.price = parseFloat(updateData.price);
      if (updateData.cost_price) updateData.cost_price = parseFloat(updateData.cost_price);
      if (updateData.stock) updateData.stock = parseInt(updateData.stock);
      if (updateData.preparation_time) updateData.preparation_time = parseInt(updateData.preparation_time);

      const { data: product, error } = await supabase
        .from('products')
        .update(updateData)
        .eq('id', id)
        .select(`
          *,
          categories:category_id (
            id,
            name
          )
        `)
        .single();

      if (error) throw error;

      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      res.json({
        message: 'Product updated successfully',
        product
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = productController;