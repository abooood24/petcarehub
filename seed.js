// Loads sample bookings into data.db through the same validation as the app.
const { createApp } = require('./server');
const day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const samples = [
  ['Omar', 'omar@example.com', 'Max', 'Dog', 'Grooming', day(2), 'Long-haired, needs a full trim'],
  ['Mona', 'mona@example.com', 'Luna', 'Cat', 'Vet Checkup', day(3), 'Annual vaccination'],
  ['Youssef', 'youssef@example.com', 'Coco', 'Bird', 'Boarding', day(5), 'Three nights'],
  ['Laila', 'laila@example.com', 'Rocky', 'Dog', 'Training', day(7), '']
];
const server = createApp().listen(0, async () => {
  for (const [name, email, pet, petType, service, date, notes] of samples) {
    const res = await fetch(`http://localhost:${server.address().port}/api/bookings`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, pet, petType, service, date, notes })
    });
    console.log(pet, res.status);
  }
  server.close();
});
