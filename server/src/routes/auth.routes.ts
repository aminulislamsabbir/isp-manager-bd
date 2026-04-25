import { Router } from 'express';
import prisma from '../prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';
import * as admin from 'firebase-admin';

const router = Router();

// ==========================================
// EXISTING ROUTES
// ==========================================

// Register or get profile after Firebase login
router.get('/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { uid, phone, email } = req.user!;
    
    let user = await prisma.user.findUnique({
      where: { firebaseUid: uid },
      include: { ispSettings: true }
    });

    // Check by phone if no UID match, but only if phone exists
    if (!user && phone) {
      user = await prisma.user.findUnique({
        where: { phone },
        include: { ispSettings: true }
      });

      if (user) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { firebaseUid: uid },
          include: { ispSettings: true }
        });
      }
    }
    
    // Email লগইন users may not have a phone number in the token.
    if (!user && email) {
      user = await prisma.user.findUnique({
        where: { email },
        include: { ispSettings: true }
      });

      if (user) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { firebaseUid: uid },
          include: { ispSettings: true }
        });
      }
    }

    res.json(user);
  } catch (error) {
    console.error('Error in /me:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/register', requireAuth, async (req: AuthRequest, res) => {
  const { fullName, ispName, phone: bodyPhone } = req.body;
  const { uid } = req.user!;
  
  // Fetch email from Firebase user record
  let email = null;
  let userPhone = bodyPhone || null;
  try {
    const fbUser = await admin.auth().getUser(uid);
    email = fbUser.email || null;
    if (!userPhone && fbUser.phoneNumber) {
       userPhone = fbUser.phoneNumber;
    }
  } catch (e) {
    console.error(e);
  }

  try {
    const user = await prisma.user.upsert({
      where: { firebaseUid: uid },
      update: {
        fullName,
        ispName,
        phone: userPhone,
        email: email
      },
      create: {
        firebaseUid: uid,
        phone: userPhone,
        email: email,
        fullName,
        ispName,
      }
    });

    res.json(user);
  } catch (error) {
    console.error('Error in /register:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
