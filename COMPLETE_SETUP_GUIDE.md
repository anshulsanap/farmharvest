# 🌾 FarmHarvest Exports - Complete Setup Guide
## Get Your Website Actually Working in 30 Minutes!

---

## 📋 What We're Building

A fully functional agricultural platform where:
- ✅ Farmers can ACTUALLY register (emails sent automatically)
- ✅ Crop uploads saved to REAL database
- ✅ Market prices update in real-time
- ✅ Multiple users can access simultaneously
- ✅ Data persists permanently

---

## 🚀 STEP-BY-STEP SETUP

### Step 1: Install Required Software (10 minutes)

#### A. Install Node.js
1. Go to: https://nodejs.org/
2. Download the **LTS version** (recommended)
3. Run the installer (accept all defaults)
4. Verify installation:
   - Open Command Prompt (Windows) or Terminal (Mac/Linux)
   - Type: `node --version`
   - You should see something like: `v18.17.0`

#### B. Install MongoDB (Choose ONE option)

**OPTION A - MongoDB Atlas (Cloud - EASIEST, RECOMMENDED)**
1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Sign up for FREE account
3. Create a FREE cluster:
   - Click "Build a Database"
   - Choose **FREE** tier (M0)
   - Select region closest to you
   - Click "Create"
4. Create a database user:
   - Click "Database Access" in left menu
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Username: `farmharvest`
   - Password: `farmharvest123` (or create your own)
   - User Privileges: "Atlas Admin"
   - Click "Add User"
5. Allow access from anywhere:
   - Click "Network Access" in left menu
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere"
   - Click "Confirm"
6. Get your connection string:
   - Click "Database" in left menu
   - Click "Connect" on your cluster
   - Click "Connect your application"
   - Copy the connection string (looks like):
     ```
     mongodb+srv://farmharvest:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
     ```
   - Replace `<password>` with your actual password (farmharvest123)
   - Save this string - you'll need it soon!

**OPTION B - Local MongoDB (If you prefer local setup)**
- **Windows**: Download from https://www.mongodb.com/try/download/community
- **Mac**: `brew install mongodb-community`
- **Linux**: `sudo apt-get install mongodb`

---

### Step 2: Set Up Gmail for Sending Emails (5 minutes)

1. **Enable 2-Factor Authentication on your Gmail**:
   - Go to: https://myaccount.google.com/security
   - Click "2-Step Verification"
   - Follow the setup process

2. **Create App Password**:
   - Go to: https://myaccount.google.com/apppasswords
   - Select app: "Mail"
   - Select device: "Other (Custom name)"
   - Type: "FarmHarvest"
   - Click "Generate"
   - **COPY the 16-character password** (looks like: `abcd efgh ijkl mnop`)
   - Save this - you'll need it!

---

### Step 3: Download and Set Up Project Files (5 minutes)

1. **Create a project folder**:
   ```bash
   # Windows
   mkdir C:\FarmHarvest
   cd C:\FarmHarvest

   # Mac/Linux
   mkdir ~/FarmHarvest
   cd ~/FarmHarvest
   ```

2. **Save these files** (I'll provide them):
   - `farmharvest-frontend.html` (the website)
   - `farmharvest-backend.js` (the server)
   - `package.json` (dependencies)
   - `.env` (your configuration)

3. **Create the configuration file**:
   
   Create a file named `.env` in your FarmHarvest folder with this content:

   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # Database (Use MongoDB Atlas connection string from Step 1)
   MONGODB_URI=mongodb+srv://farmharvest:farmharvest123@cluster0.xxxxx.mongodb.net/farmharvest?retryWrites=true&w=majority

   # Security (You can keep this or change it)
   JWT_SECRET=farmharvest_secret_key_2024_secure_token

   # Email Configuration (From Step 2)
   EMAIL_USER=your.email@gmail.com
   EMAIL_PASSWORD=abcd efgh ijkl mnop

   # Frontend URL
   FRONTEND_URL=http://localhost:3000

   # Optional API Keys (Can add later)
   NEWS_API_KEY=
   WEATHER_API_KEY=
   ```

   **IMPORTANT**: Replace:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `EMAIL_USER`: Your Gmail address
   - `EMAIL_PASSWORD`: The 16-character app password from Step 2

---

### Step 4: Install Dependencies (2 minutes)

Open Command Prompt/Terminal in your FarmHarvest folder and run:

```bash
npm install
```

This will install all required packages (Express, MongoDB, etc.)

You should see lots of text scrolling and finally:
```
added 150 packages, and audited 151 packages in 30s
```

---

### Step 5: Start the Backend Server (1 minute)

In the same terminal, run:

```bash
node farmharvest-backend.js
```

You should see:
```
✓ Connected to MongoDB
✓ FarmHarvest Backend Server running on port 5000
```

🎉 **Your backend is now running!** Keep this terminal window open.

---

### Step 6: Open the Frontend (1 minute)

**Option A - Simple (Double-click)**:
- Just double-click `farmharvest-frontend.html`
- It will open in your default browser

**Option B - Local Server (Better)**:
Open a NEW terminal window (keep the first one running) and run:

```bash
# If you have Python installed
python -m http.server 3000

# OR if you have Node installed
npx http-server -p 3000
```

Then open your browser to: `http://localhost:3000`

---

### Step 7: Test It's Working! (3 minutes)

1. **Open the website**
2. **Click "Get Started"** (or "सुरू करा" in Marathi)
3. **Fill in the registration form**:
   - Use your REAL email address
   - Fill in all fields
   - Select some crops
4. **Click "Register Now"**
5. **Check your email inbox**:
   - You should receive 2 emails:
     - ✅ Confirmation email
     - ✅ Welcome email with website link

🎊 **IT WORKS!** You now have a fully functional agricultural platform!

---

## 🎯 What You Can Do Now

### For Farmers:
1. ✅ Register with email/phone
2. ✅ Upload crops with photos
3. ✅ View local market prices
4. ✅ Compare international prices (in ₹)
5. ✅ Read agricultural news
6. ✅ View India crop distribution map
7. ✅ Learn about export process
8. ✅ Switch between English/Marathi

### For You (Admin):
1. ✅ All data saved in MongoDB
2. ✅ Can access from any device
3. ✅ Emails sent automatically
4. ✅ Multiple users can register
5. ✅ Data persists permanently

---

## 🔧 Common Issues & Solutions

### Issue 1: "npm: command not found"
**Solution**: Node.js not installed. Go back to Step 1A.

### Issue 2: "Cannot connect to MongoDB"
**Solution**: 
- Check your MongoDB Atlas connection string in `.env`
- Make sure you replaced `<password>` with actual password
- Check Network Access allows "0.0.0.0/0"

### Issue 3: "Emails not sending"
**Solution**:
- Check `EMAIL_USER` is correct Gmail
- Check `EMAIL_PASSWORD` is the 16-character app password (not your regular password)
- Make sure 2-Factor Authentication is enabled on Gmail

### Issue 4: "Port 5000 already in use"
**Solution**:
- Change `PORT=5000` to `PORT=5001` in `.env`
- Restart the backend

### Issue 5: Frontend can't connect to backend
**Solution**:
- Make sure backend is running (you should see "Server running on port 5000")
- Check if you can access: http://localhost:5000/health in your browser

---

## 📱 Make It Accessible from Other Devices

### On Your Local Network (Phone, Other Computers):

1. **Find your computer's IP address**:
   ```bash
   # Windows
   ipconfig
   # Look for "IPv4 Address" (e.g., 192.168.1.100)

   # Mac/Linux
   ifconfig
   # Look for "inet" (e.g., 192.168.1.100)
   ```

2. **Update `.env`**:
   ```env
   FRONTEND_URL=http://192.168.1.100:3000
   ```

3. **Restart backend**:
   - Press `Ctrl+C` in backend terminal
   - Run `node farmharvest-backend.js` again

4. **Access from other devices**:
   - On same WiFi network
   - Open: `http://192.168.1.100:3000`

---

## 🌐 Deploy to Internet (Make It Public)

### Option 1: Heroku (Free Tier)

1. **Install Heroku CLI**: https://devcenter.heroku.com/articles/heroku-cli

2. **Login and deploy**:
   ```bash
   heroku login
   heroku create farmharvest-exports
   
   # Set environment variables
   heroku config:set MONGODB_URI="your_mongodb_connection_string"
   heroku config:set JWT_SECRET="your_secret"
   heroku config:set EMAIL_USER="your@gmail.com"
   heroku config:set EMAIL_PASSWORD="your_app_password"
   
   # Deploy
   git init
   git add .
   git commit -m "Initial commit"
   git push heroku main
   ```

3. **Your site is now live**: `https://farmharvest-exports.herokuapp.com`

### Option 2: Netlify (Frontend) + Heroku (Backend)

**Frontend on Netlify**:
1. Go to: https://www.netlify.com
2. Drag and drop your `farmharvest-frontend.html` file
3. Site is live instantly!

**Backend on Heroku**: Follow Option 1 above

---

## 📊 View Your Data (MongoDB Compass)

1. **Download MongoDB Compass**: https://www.mongodb.com/try/download/compass
2. **Connect using your connection string**
3. **Browse collections**:
   - `users` - All registered farmers
   - `crops` - All uploaded crops
   - `marketprices` - Price data
   - `news` - News articles

---

## 🎨 Customize Your Website

### Change Colors:
Edit `farmharvest-frontend.html`, find CSS variables:
```css
:root {
    --primary-green: #4a7c59;  /* Change this */
    --light-green: #e8f5e9;    /* And this */
}
```

### Change Logo:
Find the logo section and update SVG or replace with image:
```html
<img src="your-logo.png" alt="FarmHarvest">
```

### Add More Crops:
In backend code, find `availableCrops` array and add more:
```javascript
{ en: 'Strawberries', mr: 'स्ट्रॉबेरी' }
```

---

## 📈 Next Steps

1. ✅ **Test thoroughly**: Register multiple users, upload crops
2. ✅ **Share with farmers**: Give them the URL
3. ✅ **Monitor**: Check MongoDB to see data coming in
4. ✅ **Add features**: Customize based on feedback
5. ✅ **Deploy publicly**: Use Heroku/Netlify when ready

---

## 🆘 Need Help?

If you get stuck:
1. Check the terminal for error messages
2. Make sure all services are running (MongoDB, Backend, Frontend)
3. Verify `.env` file has correct values
4. Try restarting everything

**Common Commands**:
```bash
# Stop backend: Press Ctrl+C
# Restart backend: node farmharvest-backend.js
# Check if port is in use: netstat -ano | findstr :5000
# View backend logs: Check terminal where backend is running
```

---

## ✅ Checklist

Before you start, make sure you have:
- [ ] Node.js installed (`node --version` works)
- [ ] MongoDB Atlas account created
- [ ] MongoDB connection string copied
- [ ] Gmail app password generated
- [ ] All files downloaded
- [ ] `.env` file created with correct values

Ready to start? Begin with **Step 1**! 🚀

---

## 🎉 Success Criteria

You'll know it's working when:
- ✅ Backend shows "Server running on port 5000"
- ✅ Frontend opens in browser
- ✅ You can register an account
- ✅ You receive confirmation emails
- ✅ You can see your data in MongoDB Compass
- ✅ Other users can register and use it

**Estimated Total Time**: 30-45 minutes for complete setup

Good luck! 🌾
