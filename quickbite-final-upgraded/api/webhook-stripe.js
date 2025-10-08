const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || '');
const { db, admin } = require('./firebaseAdmin');

module.exports = async (req, res) => {
  const payload = req.body;
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  let event = null;
  try {
    if (webhookSecret) {
      event = stripe.webhooks.constructEvent(req.rawBody || payload, sig, webhookSecret);
    } else {
      event = payload;
    }
  } catch (err) {
    console.error('Webhook signature verification failed.', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed' || event.type === 'payment_intent.succeeded') {
    const session = event.data.object || event;
    try {
      if (db) {
        const orderRef = db.collection('orders').doc(session.id || session.payment_intent || String(Date.now()));
        await orderRef.set({ paid: true, session, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
      }
    } catch (err) {
      console.error('Error saving order to Firestore', err);
    }
  }

  res.json({ received: true });
};
