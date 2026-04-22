import { Router } from 'express';
import prisma from '../prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// Register or get profile after Firebase login
router.get('/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { uid, phone } = req.user!;
    
    let user = await prisma.user.findUnique({
      where: { firebaseUid: uid },
      include: { ispSettings: true }
    });

    if (!user) {
      // If user doesn't exist by UID, check by phone
      user = await prisma.user.findUnique({
        where: { phone },
        include: { ispSettings: true }
      });

      if (user) {
        // Update UID if found by phone but UID changed (rare)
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
  const { fullName, ispName } = req.body;
  const { uid, phone } = req.user!;

  try {
    const user = await prisma.user.upsert({
      where: { phone },
      update: {
        firebaseUid: uid,
        fullName,
        ispName,
      },
      create: {
        firebaseUid: uid,
        phone,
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
