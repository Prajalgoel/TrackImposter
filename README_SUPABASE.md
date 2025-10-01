# Campus Polls - Supabase Setup Guide

A realtime polling app built with Expo React Native and Supabase.

## 🚀 Quick Setup

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be fully provisioned (2-3 minutes)
3. Navigate to **SQL Editor** in your Supabase dashboard
4. Copy the entire contents of `supabase.sql` and paste it into the SQL Editor
5. Click **Run** to execute all the SQL commands

### 2. Get Your Credentials

1. Go to **Settings > API** in your Supabase dashboard
2. Copy these two values:
   - **Project URL** (e.g., `https://your-project-id.supabase.co`)
   - **anon public key** (starts with `eyJ...`)

### 3. Configure the App

1. Open `src/lib/supabase.js` in your code editor
2. Replace the placeholder values with your actual credentials:
   ```javascript
   const SUPABASE_URL = 'https://your-project-id.supabase.co'
   const SUPABASE_ANON_KEY = 'eyJ...' // Your actual anon key
   ```

**Alternative (.env approach):**
Create a `.env` file in your project root:
```
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

### 4. Install Dependencies

```bash
npm install @supabase/supabase-js @react-native-async-storage/async-storage nativewind tailwindcss react-native-svg
```

### 5. Run the App

```bash
# Start the development server
npx expo start

# Or for specific platforms
npx expo start --ios
npx expo start --android
```

## 🧪 Testing Realtime Features

1. Open the app on two different devices/emulators
2. Vote on the same poll from both devices
3. Watch the vote counts update in realtime across all devices
4. Try voting twice - you should see "You already voted" message

## 🔒 Security Notes

### Current Demo Setup
- Uses `AsyncStorage` to persist a guest user ID
- Anyone can vote once per poll using their generated guest ID
- **Not suitable for production** - guest IDs can be easily manipulated

### For Production Use

**Authentication:**
```javascript
// Replace guest auth with real authentication
const { data: { user } } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password'
})
```

**Enhanced Security:**
- Enable email confirmation in Supabase Auth settings
- Implement OAuth providers (Google, GitHub, etc.)
- Add rate limiting and CAPTCHA for voting
- Use `auth.uid()` in RLS policies instead of allowing all user IDs

**Additional Recommendations:**
- Never expose your `service_role` key to client-side code
- Consider server-side vote validation using Edge Functions
- Implement audit logging for vote patterns
- Add IP-based rate limiting for abuse prevention
- Set up monitoring for unusual voting patterns

## 📊 Database Schema

The app uses three main tables:

- **polls**: Stores poll titles and metadata
- **poll_options**: Stores voting options with live vote counts
- **user_votes**: Records who voted for what (prevents duplicate votes)

Key features:
- **Unique constraint**: `(poll_id, user_id)` prevents double voting
- **Triggers**: Automatically update vote counts when votes are added/removed
- **RLS Policies**: Control data access and prevent unauthorized updates
- **Realtime**: Live updates when vote counts change

## 🐛 Troubleshooting

**"You already voted" appears immediately:**
- Check if the guest user ID is being generated correctly
- Verify the unique constraint is working in Supabase

**Realtime updates not working:**
- Ensure `poll_options` table is added to the Realtime publication
- Check your network connection and Supabase project status

**Vote counts not updating:**
- Verify triggers are created correctly in Supabase SQL Editor
- Check for any SQL errors in the Supabase logs

**App not connecting to Supabase:**
- Double-check your URL and anon key in `supabase.js`
- Ensure there are no extra spaces or characters in the credentials

## 💰 Scaling Considerations

**Free Tier Limits:**
- 500MB database storage
- 2GB bandwidth per month
- 50MB file storage

**Scaling Tips:**
- Monitor usage in Supabase dashboard
- Consider database cleanup policies for old votes
- Implement pagination for polls if you have many
- Use database functions for complex queries to reduce client-server round trips

## 📝 Development Notes

**File Structure:**
```
src/
├── lib/
│   ├── supabase.js          # Supabase client setup
│   └── guestAuth.js         # Guest user management
├── screens/
│   └── PollsScreen.js       # Main polling interface
└── components/
    ├── PollCard.js          # Individual poll display
    └── ProgressBar.js       # Animated vote percentages
```

**Key Features Implemented:**
- ✅ Realtime vote count updates
- ✅ Optimistic UI with rollback on errors
- ✅ Duplicate vote prevention
- ✅ Guest user system for demo
- ✅ NativeWind styling
- ✅ Animated progress bars

---

**🚨 IMPORTANT:** This is a demo app. For production use, implement proper authentication, rate limiting, and security measures as outlined in the Security Notes section.