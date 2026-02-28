// FarmCure Backend API Implementation
// Node.js + Express + MongoDB

const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const multer = require('multer');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/farmcure', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => console.log('Connected to MongoDB'));

// ============================================
// DATABASE SCHEMAS
// ============================================

// User Schema
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['farmer', 'importer', 'admin'], default: 'farmer' },
    location: {
        city: String,
        state: String,
        country: { type: String, default: 'India' },
        coordinates: {
            lat: Number,
            lng: Number
        }
    },
    farmSize: Number,
    crops: [String],
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationToken: String,
    resetPasswordToken: String,
    resetPasswordExpires: Date,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Crop Schema
const cropSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    cropType: { type: String, required: true },
    variety: { type: String, required: true },
    quantity: { type: Number, required: true }, // in kg
    age: { type: Number, required: true }, // in days
    readyInDays: { type: Number, required: true },
    color: String,
    sweetness: String,
    description: String,
    photos: [String], // URLs to uploaded images
    quality: {
        grade: { type: String, enum: ['A+', 'A', 'B+', 'B', 'C'], default: 'B' },
        certifications: [String],
        organicCertified: { type: Boolean, default: false }
    },
    pricing: {
        expectedPrice: Number,
        minimumPrice: Number,
        currency: { type: String, default: 'INR' }
    },
    status: { 
        type: String, 
        enum: ['pending_verification', 'verified', 'listed', 'in_negotiation', 'sold', 'shipped'], 
        default: 'pending_verification' 
    },
    visibility: {
        isPublic: { type: Boolean, default: true },
        allowImporterContact: { type: Boolean, default: true }
    },
    location: {
        city: String,
        state: String,
        country: String
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Market Price Schema
const marketPriceSchema = new mongoose.Schema({
    cropType: { type: String, required: true },
    location: {
        city: String,
        state: String,
        country: { type: String, required: true }
    },
    price: { type: Number, required: true },
    unit: { type: String, default: 'kg' },
    currency: { type: String, default: 'INR' },
    source: String,
    changePercentage: Number,
    date: { type: Date, default: Date.now }
});

// Export Order Schema
const exportOrderSchema = new mongoose.Schema({
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    importerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    cropId: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop', required: true },
    quantity: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'packaging', 'documentation', 'in_transit', 'customs', 'delivered', 'cancelled'],
        default: 'pending'
    },
    journey: {
        packaging: {
            startDate: Date,
            completionDate: Date,
            packagingType: String,
            status: String
        },
        documentation: {
            phytosanitaryCertificate: String,
            customsDocuments: [String],
            exportLicense: String,
            status: String
        },
        transportation: {
            transportMode: { type: String, enum: ['air', 'sea', 'land'] },
            pickupDate: Date,
            estimatedDelivery: Date,
            trackingNumber: String,
            currentLocation: String,
            status: String
        }
    },
    farmVisitRequest: {
        requested: { type: Boolean, default: false },
        scheduledDate: Date,
        type: { type: String, enum: ['virtual', 'physical'] },
        status: String
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// News Schema
const newsSchema = new mongoose.Schema({
    title: { type: String, required: true },
    summary: String,
    content: String,
    category: { type: String, enum: ['subsidy', 'weather', 'market', 'technology', 'policy'] },
    location: {
        city: String,
        state: String,
        country: String
    },
    source: String,
    url: String,
    publishedDate: { type: Date, default: Date.now },
    relevanceScore: Number
});

// Models
const User = mongoose.model('User', userSchema);
const Crop = mongoose.model('Crop', cropSchema);
const MarketPrice = mongoose.model('MarketPrice', marketPriceSchema);
const ExportOrder = mongoose.model('ExportOrder', exportOrderSchema);
const News = mongoose.model('News', newsSchema);

// ============================================
// EMAIL CONFIGURATION
// ============================================

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

// Email Templates
const emailTemplates = {
    verification: (name, token) => ({
        subject: 'Verify Your FarmCure Account',
        html: `
            <div style="font-family: Arial; max-width: 600px; margin: 0 auto;">
                <h1 style="color: #00ff88;">Welcome to FarmCure, ${name}!</h1>
                <p>Please verify your email address by clicking the button below:</p>
                <a href="${process.env.FRONTEND_URL}/verify-email?token=${token}" 
                   style="display: inline-block; background: #00ff88; color: #000; padding: 15px 30px; 
                          text-decoration: none; border-radius: 5px; margin: 20px 0;">
                    Verify Email
                </a>
                <p>If the button doesn't work, copy and paste this link:</p>
                <p>${process.env.FRONTEND_URL}/verify-email?token=${token}</p>
            </div>
        `
    }),
    welcome: (name) => ({
        subject: 'Welcome to FarmCure - Start Exploring!',
        html: `
            <div style="font-family: Arial; max-width: 600px; margin: 0 auto;">
                <h1 style="color: #00ff88;">Welcome to FarmCure, ${name}!</h1>
                <p>Your email has been verified successfully. You can now access all features:</p>
                <ul>
                    <li>View real-time market prices</li>
                    <li>Upload and manage your crops</li>
                    <li>Connect with international importers</li>
                    <li>Track export journeys</li>
                    <li>Get agricultural news for your location</li>
                </ul>
                <a href="${process.env.FRONTEND_URL}/dashboard" 
                   style="display: inline-block; background: #00ff88; color: #000; padding: 15px 30px; 
                          text-decoration: none; border-radius: 5px; margin: 20px 0;">
                    Go to Dashboard
                </a>
            </div>
        `
    })
};

// ============================================
// MIDDLEWARE
// ============================================

// Authentication Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token' });
        req.user = user;
        next();
    });
};

// File Upload Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({ 
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'));
        }
    }
});

// ============================================
// AUTHENTICATION ROUTES
// ============================================

// Register User
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, phone, password, location, farmSize, crops, role } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Generate verification token
        const verificationToken = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: '24h' });

        // Create user
        const user = new User({
            name,
            email,
            phone,
            password: hashedPassword,
            role: role || 'farmer',
            location,
            farmSize,
            crops,
            emailVerificationToken: verificationToken
        });

        await user.save();

        // Send verification email
        const emailContent = emailTemplates.verification(name, verificationToken);
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: emailContent.subject,
            html: emailContent.html
        });

        res.status(201).json({ 
            message: 'Registration successful. Please check your email for verification.',
            userId: user._id
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Verify Email
app.get('/api/auth/verify-email/:token', async (req, res) => {
    try {
        const { token } = req.params;

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findOne({ email: decoded.email, emailVerificationToken: token });

        if (!user) {
            return res.status(400).json({ error: 'Invalid verification token' });
        }

        user.isEmailVerified = true;
        user.emailVerificationToken = null;
        await user.save();

        // Send welcome email
        const welcomeEmail = emailTemplates.welcome(user.name);
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: welcomeEmail.subject,
            html: welcomeEmail.html
        });

        res.json({ message: 'Email verified successfully' });

    } catch (error) {
        console.error('Verification error:', error);
        res.status(400).json({ error: 'Email verification failed' });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        if (!user.isEmailVerified) {
            return res.status(403).json({ error: 'Please verify your email first' });
        }

        const token = jwt.sign(
            { userId: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                location: user.location,
                farmSize: user.farmSize,
                crops: user.crops
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// ============================================
// CROP MANAGEMENT ROUTES
// ============================================

// Upload Crop
app.post('/api/crops', authenticateToken, upload.array('photos', 10), async (req, res) => {
    try {
        const cropData = JSON.parse(req.body.cropData);
        const photos = req.files.map(file => `/uploads/${file.filename}`);

        const crop = new Crop({
            userId: req.user.userId,
            ...cropData,
            photos
        });

        await crop.save();

        res.status(201).json({ 
            message: 'Crop uploaded successfully',
            crop
        });

    } catch (error) {
        console.error('Crop upload error:', error);
        res.status(500).json({ error: 'Failed to upload crop' });
    }
});

// Get User's Crops
app.get('/api/crops/user', authenticateToken, async (req, res) => {
    try {
        const crops = await Crop.find({ userId: req.user.userId })
            .sort({ createdAt: -1 });

        res.json({ crops });

    } catch (error) {
        console.error('Error fetching crops:', error);
        res.status(500).json({ error: 'Failed to fetch crops' });
    }
});

// Get All Public Crops (for importers)
app.get('/api/crops/public', async (req, res) => {
    try {
        const { cropType, state, minQuality, maxPrice } = req.query;
        
        let query = { 
            status: 'listed',
            'visibility.isPublic': true
        };

        if (cropType) query.cropType = cropType;
        if (state) query['location.state'] = state;
        if (minQuality) query['quality.grade'] = { $in: ['A+', 'A'] };
        if (maxPrice) query['pricing.expectedPrice'] = { $lte: maxPrice };

        const crops = await Crop.find(query)
            .populate('userId', 'name location')
            .sort({ createdAt: -1 });

        res.json({ crops });

    } catch (error) {
        console.error('Error fetching public crops:', error);
        res.status(500).json({ error: 'Failed to fetch crops' });
    }
});

// Update Crop
app.put('/api/crops/:cropId', authenticateToken, async (req, res) => {
    try {
        const { cropId } = req.params;
        const updates = req.body;

        const crop = await Crop.findOneAndUpdate(
            { _id: cropId, userId: req.user.userId },
            { ...updates, updatedAt: Date.now() },
            { new: true }
        );

        if (!crop) {
            return res.status(404).json({ error: 'Crop not found' });
        }

        res.json({ message: 'Crop updated successfully', crop });

    } catch (error) {
        console.error('Crop update error:', error);
        res.status(500).json({ error: 'Failed to update crop' });
    }
});

// ============================================
// MARKET PRICE ROUTES
// ============================================

// Get Local Market Prices
app.get('/api/market/local/:state', async (req, res) => {
    try {
        const { state } = req.params;
        
        // Get latest prices for each crop type
        const prices = await MarketPrice.aggregate([
            { 
                $match: { 
                    'location.state': state,
                    'location.country': 'India',
                    date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
                }
            },
            { 
                $sort: { date: -1 } 
            },
            {
                $group: {
                    _id: '$cropType',
                    latestPrice: { $first: '$$ROOT' }
                }
            }
        ]);

        res.json({ 
            location: state,
            prices: prices.map(p => p.latestPrice),
            lastUpdated: new Date()
        });

    } catch (error) {
        console.error('Error fetching local prices:', error);
        res.status(500).json({ error: 'Failed to fetch market prices' });
    }
});

// Get International Market Prices
app.get('/api/market/international/:country', async (req, res) => {
    try {
        const { country } = req.params;
        
        const prices = await MarketPrice.aggregate([
            { 
                $match: { 
                    'location.country': country,
                    date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
                }
            },
            { 
                $sort: { date: -1 } 
            },
            {
                $group: {
                    _id: '$cropType',
                    latestPrice: { $first: '$$ROOT' }
                }
            }
        ]);

        res.json({ 
            country,
            prices: prices.map(p => p.latestPrice),
            lastUpdated: new Date()
        });

    } catch (error) {
        console.error('Error fetching international prices:', error);
        res.status(500).json({ error: 'Failed to fetch market prices' });
    }
});

// Update Market Prices (Admin/Cron Job)
app.post('/api/market/update', async (req, res) => {
    try {
        // This would typically be called by a cron job
        // Integration with real market data APIs would go here
        
        const marketData = req.body.prices;
        
        const bulkOps = marketData.map(price => ({
            insertOne: { document: new MarketPrice(price) }
        }));

        await MarketPrice.bulkWrite(bulkOps);

        res.json({ message: 'Market prices updated successfully' });

    } catch (error) {
        console.error('Error updating prices:', error);
        res.status(500).json({ error: 'Failed to update prices' });
    }
});

// ============================================
// NEWS ROUTES
// ============================================

// Get Agricultural News
app.get('/api/news/:state', async (req, res) => {
    try {
        const { state } = req.params;
        const { category, limit = 10 } = req.query;

        let query = {
            $or: [
                { 'location.state': state },
                { 'location.country': 'India' }
            ]
        };

        if (category) query.category = category;

        const news = await News.find(query)
            .sort({ publishedDate: -1 })
            .limit(parseInt(limit));

        res.json({ news });

    } catch (error) {
        console.error('Error fetching news:', error);
        res.status(500).json({ error: 'Failed to fetch news' });
    }
});

// Fetch External News (Cron Job - News API Integration)
app.post('/api/news/fetch', async (req, res) => {
    try {
        // Integration with news APIs like NewsAPI, Google News, etc.
        const response = await axios.get('https://newsapi.org/v2/everything', {
            params: {
                q: 'agriculture India',
                apiKey: process.env.NEWS_API_KEY,
                language: 'en',
                sortBy: 'publishedAt'
            }
        });

        const articles = response.data.articles.map(article => ({
            title: article.title,
            summary: article.description,
            content: article.content,
            source: article.source.name,
            url: article.url,
            publishedDate: article.publishedAt,
            location: { country: 'India' }
        }));

        await News.insertMany(articles);

        res.json({ message: 'News fetched successfully', count: articles.length });

    } catch (error) {
        console.error('Error fetching news:', error);
        res.status(500).json({ error: 'Failed to fetch news' });
    }
});

// ============================================
// EXPORT ORDER ROUTES
// ============================================

// Create Export Order
app.post('/api/export/order', authenticateToken, async (req, res) => {
    try {
        const { cropId, quantity, importerId } = req.body;

        const crop = await Crop.findById(cropId);
        if (!crop) {
            return res.status(404).json({ error: 'Crop not found' });
        }

        if (crop.quantity < quantity) {
            return res.status(400).json({ error: 'Insufficient quantity available' });
        }

        const order = new ExportOrder({
            farmerId: crop.userId,
            importerId: importerId || req.user.userId,
            cropId,
            quantity,
            totalPrice: crop.pricing.expectedPrice * quantity,
            currency: 'USD'
        });

        await order.save();

        // Update crop quantity
        crop.quantity -= quantity;
        crop.status = 'in_negotiation';
        await crop.save();

        res.status(201).json({ 
            message: 'Export order created successfully',
            order
        });

    } catch (error) {
        console.error('Order creation error:', error);
        res.status(500).json({ error: 'Failed to create order' });
    }
});

// Get Export Orders
app.get('/api/export/orders', authenticateToken, async (req, res) => {
    try {
        const query = req.user.role === 'farmer' 
            ? { farmerId: req.user.userId }
            : { importerId: req.user.userId };

        const orders = await ExportOrder.find(query)
            .populate('cropId')
            .populate('farmerId', 'name location')
            .populate('importerId', 'name location')
            .sort({ createdAt: -1 });

        res.json({ orders });

    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// Update Order Status
app.put('/api/export/order/:orderId/status', authenticateToken, async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status, journeyUpdate } = req.body;

        const updateData = { 
            status, 
            updatedAt: Date.now() 
        };

        if (journeyUpdate) {
            Object.assign(updateData, { journey: journeyUpdate });
        }

        const order = await ExportOrder.findByIdAndUpdate(
            orderId,
            updateData,
            { new: true }
        );

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        res.json({ message: 'Order updated successfully', order });

    } catch (error) {
        console.error('Order update error:', error);
        res.status(500).json({ error: 'Failed to update order' });
    }
});

// Request Farm Visit
app.post('/api/export/order/:orderId/visit-request', authenticateToken, async (req, res) => {
    try {
        const { orderId } = req.params;
        const { visitType, proposedDate } = req.body;

        const order = await ExportOrder.findById(orderId);
        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        order.farmVisitRequest = {
            requested: true,
            scheduledDate: proposedDate,
            type: visitType,
            status: 'pending'
        };

        await order.save();

        // Notify farmer
        const farmer = await User.findById(order.farmerId);
        // Send email notification to farmer

        res.json({ message: 'Farm visit request sent successfully' });

    } catch (error) {
        console.error('Visit request error:', error);
        res.status(500).json({ error: 'Failed to request farm visit' });
    }
});

// ============================================
// ANALYTICS & STATISTICS ROUTES
// ============================================

// Get Crop Distribution by State
app.get('/api/analytics/crop-distribution', async (req, res) => {
    try {
        const distribution = await Crop.aggregate([
            {
                $match: { status: 'listed' }
            },
            {
                $group: {
                    _id: {
                        state: '$location.state',
                        cropType: '$cropType'
                    },
                    totalQuantity: { $sum: '$quantity' },
                    count: { $sum: 1 }
                }
            },
            {
                $group: {
                    _id: '$_id.state',
                    crops: {
                        $push: {
                            type: '$_id.cropType',
                            quantity: '$totalQuantity',
                            count: '$count'
                        }
                    }
                }
            }
        ]);

        res.json({ distribution });

    } catch (error) {
        console.error('Analytics error:', error);
        res.status(500).json({ error: 'Failed to fetch analytics' });
    }
});

// Get Export/Import Statistics
app.get('/api/analytics/trade-stats', async (req, res) => {
    try {
        const stats = await ExportOrder.aggregate([
            {
                $lookup: {
                    from: 'crops',
                    localField: 'cropId',
                    foreignField: '_id',
                    as: 'crop'
                }
            },
            {
                $unwind: '$crop'
            },
            {
                $group: {
                    _id: '$crop.location.state',
                    totalExports: { $sum: '$quantity' },
                    totalValue: { $sum: '$totalPrice' },
                    orderCount: { $sum: 1 }
                }
            }
        ]);

        res.json({ stats });

    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ error: 'Failed to fetch statistics' });
    }
});

// ============================================
// THIRD-PARTY API INTEGRATIONS
// ============================================

// Weather API Integration
app.get('/api/weather/:location', async (req, res) => {
    try {
        const { location } = req.params;
        
        const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
            params: {
                q: location,
                appid: process.env.WEATHER_API_KEY,
                units: 'metric'
            }
        });

        res.json({ weather: response.data });

    } catch (error) {
        console.error('Weather API error:', error);
        res.status(500).json({ error: 'Failed to fetch weather data' });
    }
});

// Currency Conversion API
app.get('/api/currency/convert', async (req, res) => {
    try {
        const { from, to, amount } = req.query;
        
        const response = await axios.get('https://api.exchangerate-api.com/v4/latest/' + from);
        const rate = response.data.rates[to];
        const convertedAmount = amount * rate;

        res.json({ 
            from, 
            to, 
            rate, 
            original: amount, 
            converted: convertedAmount 
        });

    } catch (error) {
        console.error('Currency API error:', error);
        res.status(500).json({ error: 'Failed to convert currency' });
    }
});

// ============================================
// ERROR HANDLING
// ============================================

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        error: 'Something went wrong!',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
    console.log(`FarmCure Backend Server running on port ${PORT}`);
});

module.exports = app;
