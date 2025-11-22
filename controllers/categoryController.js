const supabase = require('../config/supabase');

const categoryController = {
  // Get All Categories
  getAllCategories: async (req, res) => {
    try {
      const { active } = req.query;

      let query = supabase
        .from('categories')
        .select('*')
        .order('name');

      if (active !== undefined) {
        query = query.eq('is_active', active === 'true');
      }

      const { data: categories, error } = await query;

      if (error) throw error;

      res.json({ categories });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Create Category (Admin only)
  createCategory: async (req, res) => {
    try {
      const { name, description, image_url } = req.body;

      const { data: category, error } = await supabase
        .from('categories')
        .insert([{ name, description, image_url }])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        message: 'Category created successfully',
        category
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = categoryController;