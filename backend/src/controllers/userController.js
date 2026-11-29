import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateToken } from '../utils/generateToken.js';

/**
 * POST /api/users/register
 * Registers a new Customer or Seller account.
 */
export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone, storeName, storeDescription, gstNumber } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  if (role === 'seller' && (!storeName || storeName.trim().length < 2)) {
    throw new AppError('Store name is required when registering as a Seller.', 400);
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    phone,
    sellerProfile:
      role === 'seller'
        ? {
            storeName: storeName.trim(),
            storeDescription: storeDescription?.trim() || '',
            gstNumber: gstNumber?.trim() || '',
            isApproved: false,
          }
        : undefined,
  });

  const token = generateToken(user);

  res.status(201).json({
    success: true,
    message:
      role === 'seller'
        ? 'Seller account registered. Store is pending Admin approval.'
        : 'User registered successfully.',
    data: {
      token,
      user: user.toSafeObject(),
    },
  });
});

/**
 * POST /api/users/login
 * Authenticates a user and returns a signed JWT.
 */
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been suspended. Please contact an administrator.', 403);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = generateToken(user);

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: {
      token,
      user: user.toSafeObject(),
    },
  });
});

/**
 * GET /api/users/profile
 * Returns the authenticated user's profile.
 */
export const getUserProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Profile fetched successfully.',
    data: req.user.toSafeObject(),
  });
});

/**
 * PUT /api/users/profile
 * Updates the authenticated user's profile, address, or seller store info.
 */
export const updateUserProfile = asyncHandler(async (req, res) => {
  const { name, phone, address, sellerProfile } = req.body;

  if (name !== undefined) req.user.name = name;
  if (phone !== undefined) req.user.phone = phone;
  if (address) {
    req.user.address = {
      ...req.user.address?.toObject?.(),
      ...address,
    };
  }
  if (sellerProfile && req.user.role === 'seller') {
    req.user.sellerProfile = {
      ...req.user.sellerProfile?.toObject?.(),
      ...sellerProfile,
      // Prevent sellers from self-approving via profile update
      isApproved: req.user.sellerProfile?.isApproved ?? false,
    };
  }

  await req.user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: req.user.toSafeObject(),
  });
});
