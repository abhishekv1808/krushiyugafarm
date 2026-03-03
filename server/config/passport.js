const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');
const jwt = require('jsonwebtoken');

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${process.env.SERVER_URL || 'http://localhost:5000'}/api/auth/google/callback`,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        const name = profile.displayName;
        const googleId = profile.id;

        // Find by googleId first, then by email (for existing users)
        let user = await User.findOne({ googleId });
        if (!user && email) {
          user = await User.findOne({ email });
        }

        if (user) {
          // Update googleId if not set (existing email/password user logging in with Google)
          if (!user.googleId) {
            user.googleId = googleId;
            await user.save();
          }
        } else {
          // New user — create
          user = await User.create({
            googleId,
            email: email || '',
            name: name || '',
            phoneNumber: '',
          });
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    },
  ),
);

// Not used for session — we use JWT cookies instead
passport.serializeUser((user, done) => done(null, user._id));
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

module.exports = passport;
