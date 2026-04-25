import { Router } from 'express';
import prisma from '../prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';
import * as admin from 'firebase-admin';

const router = Router();

// ==========================================
// EMAIL OTP LOGIN FLOW
// ==========================================

// Send OTP to Email
router.post('/email/send-otp', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  try {
    // Generate 6 digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 mins

    // Save to DB
    await prisma.otp.create({
      data: { email, code, expiresAt }
    });

    // Send via Resend API
    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      console.warn("No RESEND_API_KEY found, simulating email send. OTP:", code);
      return res.json({ message: 'OTP sent (simulated)' });
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'ISP Manager BD <onboarding@resend.dev>', // Update this in production
        to: email,
        subject: 'Your Login OTP',
        html: `<p>Your ISP Manager BD login OTP is: <strong>${code}</strong>. It expires in 5 minutes.</p>`
      })
    });

    if (!response.ok) {
      throw new Error(`Resend API error: ${await response.text()}`);
    }

    res.json({ message: 'OTP sent successfully' });
  } catch (error) {
    console.error('Error sending email OTP:', error);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

// Verify OTP and generate Custom Token
router.post('/email/verify-otp', async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) return res.status(400).json({ error: 'Email and code required' });

  try {
    // Find latest OTP
    const otp = await prisma.otp.findFirst({
      where: { email, code },
      orderBy: { createdAt: 'desc' }
    });

    if (!otp) return res.status(400).json({ error: 'Invalid OTP' });
    if (otp.expiresAt < new Date()) return res.status(400).json({ error: 'OTP expired' });

    // Mark as used (delete)
    await prisma.otp.delete({ where: { id: otp.id } });

    // Find or create Firebase user using admin SDK
    let userRecord;
    try {
      userRecord = await admin.auth().getUserByEmail(email);
    } catch (e: unknown) {
      const err = e as { code?: string };
      if (err?.code === 'auth/user-not-found') {
        userRecord = await admin.auth().createUser({ email });
      } else {
        throw e;
      }
    }

    // Generate Custom Token
    const customToken = await admin.auth().createCustomToken(userRecord.uid);

    res.json({ token: customToken });
  } catch (error) {
    console.error('Error verifying email OTP:', error);
    res.status(500).json({ error: 'Failed to verify OTP' });
  }
});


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
