const request = require('supertest');
const app = require('../src/app');
require('./setup');

describe('Bookings & Business Rules API (/api/bookings & /api/events/:id/book)', () => {
  let adminToken;
  let userToken;
  let otherUserToken;
  let futureEventId;

  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  beforeEach(async () => {
    const adminRes = await request(app).post('/api/auth/register').send({
      name: 'Admin User',
      email: 'admin@booking.com',
      password: 'password123',
      role: 'admin',
    });
    adminToken = adminRes.body.token;

    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Regular User',
      email: 'user@booking.com',
      password: 'password123',
    });
    userToken = userRes.body.token;

    const otherRes = await request(app).post('/api/auth/register').send({
      name: 'Other User',
      email: 'other@booking.com',
      password: 'password123',
    });
    otherUserToken = otherRes.body.token;

    const eventRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'EVT-101',
        name: 'Rock Night',
        venue: 'City Arena',
        category: 'concert',
        dateTime: futureDate,
        ticketPrice: 500,
        seatsAvailable: 10,
      });
    futureEventId = eventRes.body._id;
  });

  test('rejects duplicate event codes on create and update', async () => {
    const dupCreate = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'EVT-101',
        name: 'Duplicate Event',
        venue: 'Hall B',
        category: 'conference',
        dateTime: futureDate,
        ticketPrice: 300,
        seatsAvailable: 20,
      });
    expect(dupCreate.status).toBe(409);

    const secondEvent = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'EVT-102',
        name: 'Second Event',
        venue: 'Hall C',
        category: 'sports',
        dateTime: futureDate,
        ticketPrice: 400,
        seatsAvailable: 15,
      });

    const dupUpdate = await request(app)
      .put(`/api/events/${secondEvent.body._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ eventCode: 'EVT-101' });
    expect(dupUpdate.status).toBe(409);
  });

  test('allows admin to add seats and blocks non-admin users from admin actions', async () => {
    const forbidden = await request(app)
      .post(`/api/events/${futureEventId}/add-seats`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 20 });
    expect(forbidden.status).toBe(403);

    const added = await request(app)
      .post(`/api/events/${futureEventId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 15 });
    expect(added.status).toBe(200);
    expect(added.body.seatsAvailable).toBe(25);
  });

  test('books tickets, deducts seats, calculates totalPrice, and lists under /api/bookings/me', async () => {
    const bookRes = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });

    expect(bookRes.status).toBe(201);
    expect(bookRes.body.tickets).toBe(3);
    expect(bookRes.body.totalPrice).toBe(1500);
    expect(bookRes.body.status).toBe('confirmed');

    const myBookings = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(myBookings.status).toBe(200);
    expect(myBookings.body.length).toBe(1);

    const eventsRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);
    expect(eventsRes.body[0].seatsAvailable).toBe(7);
  });

  test('rejects invalid ticket counts (0, negative, decimal, or exceeding seats) without changing seats', async () => {
    for (const invalidTickets of [0, -2, 1.5, 11]) {
      const res = await request(app)
        .post(`/api/events/${futureEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: invalidTickets });
      expect(res.status).toBe(400);
    }

    const eventsRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);
    expect(eventsRes.body[0].seatsAvailable).toBe(10);
  });

  test('rejects booking for past events', async () => {
    const pastEvent = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'PAST-01',
        name: 'Old Show',
        venue: 'Old Hall',
        category: 'theatre',
        dateTime: pastDate,
        ticketPrice: 200,
        seatsAvailable: 5,
      });

    const res = await request(app)
      .post(`/api/events/${pastEvent.body._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });

    expect(res.status).toBe(400);
  });

  test('allows owner to cancel before event starts, restores seats, and blocks double or unauthorized cancellation', async () => {
    const bookRes = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 4 });
    const bookingId = bookRes.body._id;

    // Unauthorized user cannot cancel
    const unauthCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${otherUserToken}`);
    expect(unauthCancel.status).toBe(403);

    // Owner cancels successfully
    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status).toBe('cancelled');

    // Seats restored to 10
    const eventsRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);
    expect(eventsRes.body[0].seatsAvailable).toBe(10);

    // Double cancellation rejected
    const secondCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(secondCancel.status).toBe(400);
  });
});