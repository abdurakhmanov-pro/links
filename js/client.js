import { supabase, requireSession, showMessage, formatMoney } from './app.js';

const priceOutput = document.getElementById('priceOutput');
const orderStatus = document.getElementById('orderStatus');
const skeleton = document.getElementById('skeleton');

let currentOrderId = null;

function calculateFare(distanceKm) {
  const base = 8000;
  const perKm = 3200;
  const rushMultiplier = isRushHour() ? 1.35 : 1;
  const weatherRiskFactor = 1.05;
  const demandSurge = Math.min(2.0, 1 + distanceKm / 40);
  const loyaltyDiscount = distanceKm > 20 ? 0.96 : 1;
  return Math.round(base + (distanceKm * perKm * rushMultiplier * weatherRiskFactor * demandSurge * loyaltyDiscount));
}

function isRushHour() {
  const hour = new Date().getHours();
  return (hour >= 7 && hour <= 10) || (hour >= 17 && hour <= 20);
}

document.getElementById('calcBtn').addEventListener('click', () => {
  const distance = Number(document.getElementById('distance').value);
  if (!distance || distance <= 0) return showMessage(priceOutput, 'Masofa noto‘g‘ri kiritildi', true);
  const fare = calculateFare(distance);
  showMessage(priceOutput, `Taxminiy narx: ${formatMoney(fare)}`);
});

document.getElementById('orderForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const session = await requireSession('client');
  if (!session) return;

  const pickup = document.getElementById('pickup').value.trim();
  const dropoff = document.getElementById('dropoff').value.trim();
  const distance = Number(document.getElementById('distance').value);
  const fare = calculateFare(distance);

  skeleton.classList.remove('hidden');
  const { data, error } = await supabase.from('rides').insert({
    client_id: session.user.id,
    pickup,
    dropoff,
    distance_km: distance,
    fare_amount: fare,
    status: 'searching'
  }).select().single();
  skeleton.classList.add('hidden');

  if (error) return showMessage(orderStatus, error.message, true);
  currentOrderId = data.id;
  showMessage(orderStatus, 'Buyurtma yuborildi: Taksi qidirilmoqda...');
  subscribeOrderStatus(currentOrderId);
});

function subscribeOrderStatus(orderId) {
  supabase.channel(`ride-${orderId}`)
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rides', filter: `id=eq.${orderId}` }, (payload) => {
      const status = payload.new.status;
      if (status === 'accepted') showMessage(orderStatus, `Haydovchi qabul qildi. Driver: ${payload.new.driver_id}`);
      else if (status === 'on_the_way') showMessage(orderStatus, 'Haydovchi yo‘lda...');
      else if (status === 'completed') showMessage(orderStatus, 'Safar tugadi. Rahmat!');
      else showMessage(orderStatus, `Status: ${status}`);
    })
    .subscribe();
}

await requireSession('client');
