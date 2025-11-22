const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const supabase = require('../config/supabase');

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'fallback-secret-key', { expiresIn: '24h' });
};

const authController = {
  // Register User
  register: async (req, res) => {
    try {
      const { username, email, password, full_name, phone, role = 'customer' } = req.body;

      console.log('Registration attempt:', { username, email, role });

      // Check if user already exists - check username first, then email
      const { data: existingUserByUsername } = await supabase
        .from('users')
        .select('id')
        .eq('username', username)
        .single();

      if (existingUserByUsername) {
        return res.status(400).json({ error: 'Username already exists' });
      }

      const { data: existingUserByEmail } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .single();

      if (existingUserByEmail) {
        return res.status(400).json({ error: 'Email already exists' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insert user
      const { data: user, error } = await supabase
        .from('users')
        .insert([
          {
            username,
            email,
            password_hash: hashedPassword,
            full_name,
            phone,
            role
          }
        ])
        .select()
        .single();

      if (error) {
        console.error('Supabase insert error:', error);
        return res.status(500).json({ error: error.message });
      }

      // Generate token
      const token = generateToken(user.id);

      res.status(201).json({
        message: 'User registered successfully',
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          full_name: user.full_name
        },
        token
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Login User
  login: async (req, res) => {
    try {
      const { username, password } = req.body;

      console.log('Login attempt:', { username });

      if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
      }

      // Find user by username OR email - try username first, then email
      let user = null;
      let error = null;

      // Try to find by username
      const { data: userByUsername, error: errorUsername } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .single();

      if (userByUsername) {
        user = userByUsername;
      } else if (errorUsername && errorUsername.code === 'PGRST116') {
        // User not found by username, try email
        const { data: userByEmail, error: errorEmail } = await supabase
          .from('users')
          .select('*')
          .eq('email', username)
          .single();

        if (userByEmail) {
          user = userByEmail;
        } else if (errorEmail && errorEmail.code === 'PGRST116') {
          // User not found by email either
          console.log('User not found:', username);
          return res.status(401).json({ error: 'Invalid credentials' });
        } else if (errorEmail) {
          console.error('Error searching by email:', errorEmail);
          error = errorEmail;
        }
      } else if (errorUsername) {
        console.error('Error searching by username:', errorUsername);
        error = errorUsername;
      }

      // If there was an error and no user found
      if (error && !user) {
        console.error('Database error:', error);
        return res.status(500).json({ error: 'Database error occurred' });
      }

      // If user still not found
      if (!user) {
        console.log('User not found:', username);
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      console.log('User found:', { id: user.id, username: user.username, email: user.email });

      // Check if password_hash exists
      if (!user.password_hash) {
        console.error('User has no password hash:', user.id);
        return res.status(500).json({ error: 'User password not set properly' });
      }

      // Check password
      const isValidPassword = await bcrypt.compare(password, user.password_hash);
      console.log('Password validation:', { 
        isValid: isValidPassword,
        hasPasswordHash: !!user.password_hash,
        passwordLength: password.length
      });

      if (!isValidPassword) {
        console.log('Invalid password for user:', user.username);
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Generate token
      const token = generateToken(user.id);

      res.json({
        message: 'Login successful',
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          full_name: user.full_name
        },
        token
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Get Current User Profile
  getProfile: async (req, res) => {
    try {
      const { data: user, error } = await supabase
        .from('users')
        .select('id, username, email, role, full_name, phone, created_at')
        .eq('id', req.user.id)
        .single();

      if (error) throw error;

      res.json({ user });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = authController;