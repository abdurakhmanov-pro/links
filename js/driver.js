import { supabase, requireSession, showMessage } from './app.js';

const ordersEl = document.getElementById('orders');
const driverStatusEl = document.getElementById('driverStatus');

let driverId = null;
let online = false;

function renderOrder(order) {
  const node = document.createElement('article');
  node.className = 'card';
  node.innerHTML = `
    <strong>${order.pickup} → ${order.dropoff}</strong>
    <p>${order.distance_km} km | ${order.fare_amount} UZS</p>
    <div class="row">
      <button class="btn btn-neon accept">Qabul qilish</button>
      <button class="btn btn-outline way">Yo'lda</button>
      <button class="btn btn-primary done">Tugatish</button>
    </div>
  `;

  node.querySelector('.accept').addEventListener('click', () => updateRide(order.id, 'accepted'));
  node.querySelector('.way').addEventListener('click', () => updateRide(order.id, 'on_the_way'));
  node.querySelector('.done').addEventListener('click', () => updateRide(order.id, 'completed'));

  ordersEl.prepend(node);
}

async function updateRide(rideId, status) {
  const { error } = await supabase.from('rides').update({ status, driver_id: driverId }).eq('id', rideId);
  if (error) return showMessage(driverStatusEl, error.message, true);
  showMessage(driverStatusEl, `Ride #${rideId} statusi: ${status}`);
}

async function loadPendingRides() {
  const { data, error } = await supabase.from('rides').select('*').eq('status', 'searching').order('created_at', { ascending: false }).limit(20);
  if (error) return showMessage(driverStatusEl, error.message, true);
  ordersEl.innerHTML = '';
  data.forEach(renderOrder);
}

function subscribeNewRides() {
  supabase.channel('driver-searching-rides')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'rides', filter: 'status=eq.searching' }, payload => {
      renderOrder(payload.new);
      showMessage(driverStatusEl, 'Yangi buyurtma keldi!');
    })
    .subscribe();
}

async function setDriverOnline(flag) {
  online = flag;
  if (online) {
    showMessage(driverStatusEl, 'Siz faol holatdasiz. Buyurtmalar real-time keladi.');
    await loadPendingRides();
    subscribeNewRides();
  } else {
    showMessage(driverStatusEl, 'Siz offline holatdasiz.');
    ordersEl.innerHTML = '';
  }
}

document.getElementById('goOnline').addEventListener('click', () => setDriverOnline(true));
document.getElementById('goOffline').addEventListener('click', () => setDriverOnline(false));

const session = await requireSession('driver');
if (session) driverId = session.user.id;
