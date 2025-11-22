const supabase = require('../config/supabase');

const orderController = {
  // Create New Order
  createOrder: async (req, res) => {
    try {
      const {
        items,
        payment_method = 'cash',
        notes,
        order_type = 'dine_in',
        table_number
      } = req.body;

      const userId = req.user.id;

      // Validate items
      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Items are required and must be a non-empty array' });
      }

      // Calculate total amount and validate products
      let totalAmount = 0;
      for (const item of items) {
        if (!item.product_id || !item.quantity) {
          return res.status(400).json({ error: 'Each item must have product_id and quantity' });
        }

        // Get product price
        const { data: product, error: productError } = await supabase
          .from('products')
          .select('price, stock, name, is_available')
          .eq('id', item.product_id)
          .single();

        if (productError || !product) {
          return res.status(400).json({ error: `Product ${item.product_id} not found` });
        }

        if (!product.is_available) {
          return res.status(400).json({ error: `Product ${product.name} is not available` });
        }

        if (product.stock < item.quantity) {
          return res.status(400).json({ 
            error: `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}` 
          });
        }

        totalAmount += product.price * item.quantity;
        item.unit_price = product.price;
        item.subtotal = product.price * item.quantity;
      }

      // Create order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert([
          {
            user_id: userId,
            total_amount: totalAmount,
            payment_method,
            notes,
            order_type,
            table_number,
            status: 'pending'
          }
        ])
        .select()
        .single();

      if (orderError) throw orderError;

      // Create order items
      const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        subtotal: item.subtotal,
        special_instructions: item.special_instructions
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // Update product stock
      for (const item of items) {
        const { error: updateError } = await supabase
          .from('products')
          .update({ stock: supabase.sql`stock - ${item.quantity}` })
          .eq('id', item.product_id);

        if (updateError) throw updateError;
      }

      // Get complete order data
      const { data: completeOrder, error: fetchError } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            *,
            products:product_id (
              id,
              name,
              price,
              image_url
            )
          )
        `)
        .eq('id', order.id)
        .single();

      if (fetchError) throw fetchError;

      res.status(201).json({
        message: 'Order created successfully',
        order: completeOrder
      });
    } catch (error) {
      console.error('Order creation error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Get User Orders
  getUserOrders: async (req, res) => {
    try {
      const userId = req.user.id;
      const { status, limit = 10, page = 1 } = req.query;

      let query = supabase
        .from('orders')
        .select(`
          *,
          order_items (
            *,
            products:product_id (
              id,
              name,
              price,
              image_url
            )
          )
        `, { count: 'exact' })
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1);

      if (status) {
        query = query.eq('status', status);
      }

      const { data: orders, error, count } = await query;

      if (error) throw error;

      res.json({
        orders: orders || [],
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count || 0
        }
      });
    } catch (error) {
      console.error('Get user orders error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Get All Orders (Admin/Staff only)
  getAllOrders: async (req, res) => {
    try {
      const { status, limit = 10, page = 1 } = req.query;

      let query = supabase
        .from('orders')
        .select(`
          *,
          users:user_id (
            id,
            username,
            full_name
          ),
          order_items (
            *,
            products:product_id (
              id,
              name,
              price
            )
          )
        `, { count: 'exact' })
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1);

      if (status) {
        query = query.eq('status', status);
      }

      const { data: orders, error, count } = await query;

      if (error) throw error;

      res.json({
        orders: orders || [],
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count || 0
        }
      });
    } catch (error) {
      console.error('Get all orders error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Update Order Status (Admin/Staff only)
  updateOrderStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({ error: 'Status is required' });
      }

      const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      const updateData = { 
        status,
        completed_at: status === 'completed' ? new Date().toISOString() : null
      };

      const { data: order, error } = await supabase
        .from('orders')
        .update(updateData)
        .eq('id', id)
        .select(`
          *,
          users:user_id (
            id,
            username,
            full_name
          ),
          order_items (
            *,
            products:product_id (
              id,
              name,
              price
            )
          )
        `)
        .single();

      if (error) throw error;

      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      res.json({
        message: 'Order status updated successfully',
        order
      });
    } catch (error) {
      console.error('Update order status error:', error);
      res.status(500).json({ error: error.message });
    }
  }
};

// Pastikan module diexport dengan benar
module.exports = orderController;