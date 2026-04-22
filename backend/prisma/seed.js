// prisma/seed.js
// Seeds the PostgreSQL database with 50+ realistic laptops (India pricing, INR)
// and pre-built QA entries for the chatbot.
// Run: npm run db:seed

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// ─── Helpers ───────────────────────────────────────────────────────────────

function cpuScore(processor) {
  const p = processor.toLowerCase();
  if (/m2|m3/.test(p)) return 0.97;
  if (/i9|ryzen\s*9/.test(p)) return 0.95;
  if (/i7-13/.test(p)) return 0.92;
  if (/i7-12/.test(p)) return 0.88;
  if (/i7-11/.test(p)) return 0.82;
  if (/i7-10/.test(p)) return 0.76;
  if (/ryzen\s*7\s*6/.test(p)) return 0.87;
  if (/ryzen\s*7\s*5/.test(p)) return 0.82;
  if (/ryzen\s*7\s*4/.test(p)) return 0.74;
  if (/i5-13/.test(p)) return 0.80;
  if (/i5-12/.test(p)) return 0.76;
  if (/i5-11/.test(p)) return 0.70;
  if (/i5-10/.test(p)) return 0.64;
  if (/ryzen\s*5\s*6/.test(p)) return 0.75;
  if (/ryzen\s*5\s*5/.test(p)) return 0.70;
  if (/ryzen\s*5\s*4/.test(p)) return 0.62;
  if (/i3-13/.test(p)) return 0.55;
  if (/i3-12/.test(p)) return 0.50;
  if (/i3-11/.test(p)) return 0.44;
  if (/i3-10/.test(p)) return 0.38;
  if (/ryzen\s*3/.test(p)) return 0.38;
  if (/celeron/.test(p)) return 0.18;
  return 0.30;
}

function gpuScore(gpu) {
  const g = gpu.toLowerCase();
  if (/rtx\s*4090/.test(g)) return 1.00;
  if (/rtx\s*4080/.test(g)) return 0.97;
  if (/rtx\s*4070/.test(g)) return 0.94;
  if (/rtx\s*4060/.test(g)) return 0.90;
  if (/rtx\s*4050/.test(g)) return 0.86;
  if (/rtx\s*3080/.test(g)) return 0.92;
  if (/rtx\s*3070/.test(g)) return 0.88;
  if (/rtx\s*3060/.test(g)) return 0.82;
  if (/rtx\s*3050\s*ti/.test(g)) return 0.72;
  if (/rtx\s*3050/.test(g)) return 0.68;
  if (/gtx\s*1660/.test(g)) return 0.60;
  if (/gtx\s*1650/.test(g)) return 0.52;
  if (/mx550/.test(g)) return 0.40;
  if (/mx450/.test(g)) return 0.35;
  if (/mx350/.test(g)) return 0.30;
  if (/rx\s*6700/.test(g)) return 0.85;
  if (/rx\s*6600/.test(g)) return 0.78;
  if (/rx\s*6500/.test(g)) return 0.60;
  if (/vega\s*8/.test(g)) return 0.28;
  if (/m2\s*8|m2\s*10/.test(g)) return 0.70;
  if (/iris\s*xe/.test(g)) return 0.25;
  if (/intel\s*uhd/.test(g)) return 0.15;
  if (/radeon\s*graphics/.test(g)) return 0.20;
  return 0.20;
}

function batteryScore(hours) {
  return Math.min(hours / 20, 1.0);
}

function purposes(laptop) {
  const tags = [];
  const gpu = laptop.gpu.toLowerCase();
  const hasDedicated = /rtx|gtx|rx\s*6/.test(gpu);

  if (hasDedicated) tags.push('gaming');
  if (laptop.ram >= 16 && /i5|i7|ryzen\s*5|ryzen\s*7/.test(laptop.processor.toLowerCase())) tags.push('editing');
  if (/i5|i7|i9|ryzen\s*5|ryzen\s*7|m2/.test(laptop.processor.toLowerCase())) tags.push('coding');
  if (laptop.battery >= 8) tags.push('student');
  if (laptop.weight <= 1.8 && laptop.battery >= 7) tags.push('business');
  if (tags.length === 0) tags.push('student');

  return [...new Set(tags)].join(',');
}

// ─── Laptop Dataset ────────────────────────────────────────────────────────

const RAW_LAPTOPS = [
  { name: 'HP 15s Celeron', brand: 'HP', price: 25000, ram: 8, storage: 256, processor: 'Intel Celeron N4500', gpu: 'Intel UHD Graphics', battery: 10, weight: 1.46 },
  { name: 'Lenovo IdeaPad 1 15', brand: 'Lenovo', price: 27500, ram: 8, storage: 256, processor: 'AMD Ryzen 3 5300U', gpu: 'AMD Radeon Graphics', battery: 9, weight: 1.70 },
  { name: 'Acer Aspire 5 Slim', brand: 'Acer', price: 29000, ram: 8, storage: 256, processor: 'Intel Core i3-1115G4', gpu: 'Intel UHD Graphics', battery: 8, weight: 1.90 },
  { name: 'HP 15s Ryzen 3', brand: 'HP', price: 30500, ram: 8, storage: 256, processor: 'AMD Ryzen 3 5300U', gpu: 'AMD Radeon Graphics', battery: 9, weight: 1.75 },
  { name: 'ASUS VivoBook 14 i3', brand: 'ASUS', price: 33000, ram: 8, storage: 256, processor: 'Intel Core i3-1115G4', gpu: 'Intel UHD Graphics', battery: 9, weight: 1.40 },
  { name: 'Dell Inspiron 15 3511 i3', brand: 'Dell', price: 34500, ram: 8, storage: 256, processor: 'Intel Core i3-1115G4', gpu: 'Intel UHD Graphics', battery: 7, weight: 1.83 },
  { name: 'Lenovo IdeaPad Slim 3 i3', brand: 'Lenovo', price: 36000, ram: 8, storage: 512, processor: 'Intel Core i3-1215U', gpu: 'Intel UHD Graphics', battery: 7, weight: 1.63 },
  { name: 'Acer TravelMate P2', brand: 'Acer', price: 37000, ram: 8, storage: 256, processor: 'Intel Core i3-1215U', gpu: 'Intel UHD Graphics', battery: 10, weight: 1.60 },
  { name: 'ASUS ExpertBook B1 i3', brand: 'ASUS', price: 38500, ram: 8, storage: 256, processor: 'Intel Core i3-1215U', gpu: 'Intel Iris Xe Graphics', battery: 11, weight: 1.44 },
  { name: 'HP 15s i3 12th Gen', brand: 'HP', price: 39000, ram: 8, storage: 512, processor: 'Intel Core i3-1215U', gpu: 'Intel UHD Graphics', battery: 8, weight: 1.69 },
  { name: 'ASUS VivoBook 15 Ryzen 5', brand: 'ASUS', price: 43000, ram: 8, storage: 512, processor: 'AMD Ryzen 5 5500U', gpu: 'AMD Radeon Graphics', battery: 8, weight: 1.80 },
  { name: 'Dell Vostro 3400 i5', brand: 'Dell', price: 44000, ram: 8, storage: 512, processor: 'Intel Core i5-1135G7', gpu: 'Intel Iris Xe Graphics', battery: 6, weight: 1.80 },
  { name: 'Lenovo IdeaPad 3 Ryzen 5', brand: 'Lenovo', price: 45500, ram: 8, storage: 512, processor: 'AMD Ryzen 5 5500U', gpu: 'AMD Radeon Graphics', battery: 8, weight: 1.65 },
  { name: 'HP Pavilion 15 i5', brand: 'HP', price: 48000, ram: 16, storage: 512, processor: 'Intel Core i5-1235U', gpu: 'Intel Iris Xe Graphics', battery: 7, weight: 1.75 },
  { name: 'Acer Aspire 5 i5', brand: 'Acer', price: 49000, ram: 8, storage: 512, processor: 'Intel Core i5-1235U', gpu: 'Intel Iris Xe Graphics', battery: 8, weight: 1.85 },
  { name: 'Dell Inspiron 15 i5', brand: 'Dell', price: 51000, ram: 16, storage: 512, processor: 'Intel Core i5-1135G7', gpu: 'NVIDIA GeForce MX350 2GB', battery: 6, weight: 1.83 },
  { name: 'HP 15s i5 12th Gen', brand: 'HP', price: 52000, ram: 16, storage: 512, processor: 'Intel Core i5-1235U', gpu: 'Intel Iris Xe Graphics', battery: 8, weight: 1.69 },
  { name: 'ASUS VivoBook 16X i5', brand: 'ASUS', price: 54000, ram: 16, storage: 512, processor: 'Intel Core i5-12500H', gpu: 'NVIDIA GeForce MX550 2GB', battery: 7, weight: 1.88 },
  { name: 'MSI GF63 Thin GTX 1650', brand: 'MSI', price: 55000, ram: 8, storage: 512, processor: 'Intel Core i5-11400H', gpu: 'NVIDIA GeForce GTX 1650 4GB', battery: 6, weight: 1.86 },
  { name: 'Dell Inspiron 14 5410 i5', brand: 'Dell', price: 57000, ram: 8, storage: 512, processor: 'Intel Core i5-1155G7', gpu: 'NVIDIA GeForce MX450 2GB', battery: 7, weight: 1.56 },
  { name: 'Acer Aspire 7 RTX 3050', brand: 'Acer', price: 57000, ram: 8, storage: 512, processor: 'AMD Ryzen 5 5500U', gpu: 'NVIDIA GeForce RTX 3050 4GB', battery: 5, weight: 2.10 },
  { name: 'HP Victus 15 GTX 1650', brand: 'HP', price: 60000, ram: 8, storage: 512, processor: 'AMD Ryzen 5 5600H', gpu: 'NVIDIA GeForce GTX 1650 4GB', battery: 6, weight: 2.29 },
  { name: 'Acer Nitro 5 RTX 3050', brand: 'Acer', price: 62000, ram: 8, storage: 512, processor: 'AMD Ryzen 5 5600H', gpu: 'NVIDIA GeForce RTX 3050 4GB', battery: 5, weight: 2.20 },
  { name: 'Lenovo IdeaPad Gaming 3 RTX 3050', brand: 'Lenovo', price: 64000, ram: 16, storage: 512, processor: 'AMD Ryzen 5 6600H', gpu: 'NVIDIA GeForce RTX 3050 4GB', battery: 5, weight: 2.20 },
  { name: 'ASUS TUF Gaming F15 RTX 3050', brand: 'ASUS', price: 67000, ram: 16, storage: 512, processor: 'Intel Core i5-11400H', gpu: 'NVIDIA GeForce RTX 3050 4GB', battery: 5, weight: 2.30 },
  { name: 'HP Victus 15 RTX 3050', brand: 'HP', price: 68000, ram: 16, storage: 512, processor: 'Intel Core i5-12500H', gpu: 'NVIDIA GeForce RTX 3050 4GB', battery: 6, weight: 2.29 },
  { name: 'Dell G14 Ryzen RTX 4050', brand: 'Dell', price: 70000, ram: 16, storage: 512, processor: 'AMD Ryzen 5 7535HS', gpu: 'NVIDIA GeForce RTX 4050 6GB', battery: 5, weight: 1.99 },
  { name: 'Lenovo IdeaPad Gaming 3i RTX 3050', brand: 'Lenovo', price: 72000, ram: 16, storage: 512, processor: 'Intel Core i5-12450H', gpu: 'NVIDIA GeForce RTX 3050 4GB', battery: 5, weight: 2.20 },
  { name: 'Lenovo IdeaPad Slim 5 Ryzen 7', brand: 'Lenovo', price: 60000, ram: 16, storage: 512, processor: 'AMD Ryzen 7 5700U', gpu: 'AMD Radeon Graphics', battery: 10, weight: 1.66 },
  { name: 'Acer Swift 3 Ryzen 7', brand: 'Acer', price: 63000, ram: 16, storage: 512, processor: 'AMD Ryzen 7 5700U', gpu: 'AMD Radeon Graphics', battery: 12, weight: 1.45 },
  { name: 'HP ProBook 450 G9 i5', brand: 'HP', price: 67000, ram: 16, storage: 512, processor: 'Intel Core i5-1235U', gpu: 'Intel Iris Xe Graphics', battery: 10, weight: 1.79 },
  { name: 'ASUS ZenBook 14 i5', brand: 'ASUS', price: 73000, ram: 16, storage: 512, processor: 'Intel Core i5-1240P', gpu: 'Intel Iris Xe Graphics', battery: 12, weight: 1.39 },
  { name: 'Lenovo ThinkPad E14 Ryzen 5', brand: 'Lenovo', price: 75000, ram: 16, storage: 512, processor: 'AMD Ryzen 5 5625U', gpu: 'AMD Radeon Graphics', battery: 9, weight: 1.77 },
  { name: 'Dell G15 5511 RTX 3050 Ti', brand: 'Dell', price: 76000, ram: 16, storage: 512, processor: 'Intel Core i5-11400H', gpu: 'NVIDIA GeForce RTX 3050 Ti 4GB', battery: 5, weight: 2.50 },
  { name: 'Lenovo Legion 5 RTX 3060', brand: 'Lenovo', price: 80000, ram: 16, storage: 512, processor: 'AMD Ryzen 5 6600H', gpu: 'NVIDIA GeForce RTX 3060 6GB', battery: 5, weight: 2.40 },
  { name: 'Dell Inspiron 5515 Ryzen 7', brand: 'Dell', price: 68000, ram: 16, storage: 512, processor: 'AMD Ryzen 7 5700U', gpu: 'AMD Radeon RX Vega 8', battery: 8, weight: 1.85 },
  { name: 'HP ENVY x360 Ryzen 7', brand: 'HP', price: 82000, ram: 16, storage: 512, processor: 'AMD Ryzen 7 5700U', gpu: 'AMD Radeon RX Vega 8', battery: 10, weight: 1.99 },
  { name: 'HP Victus 16 RTX 3060', brand: 'HP', price: 82000, ram: 16, storage: 512, processor: 'Intel Core i5-12500H', gpu: 'NVIDIA GeForce RTX 3060 6GB', battery: 5, weight: 2.48 },
  { name: 'MSI Katana GF66 RTX 3060', brand: 'MSI', price: 85000, ram: 16, storage: 1000, processor: 'Intel Core i7-12650H', gpu: 'NVIDIA GeForce RTX 3060 6GB', battery: 4, weight: 2.25 },
  { name: 'ASUS TUF Dash F15 RTX 3070', brand: 'ASUS', price: 90000, ram: 16, storage: 1000, processor: 'Intel Core i7-11370H', gpu: 'NVIDIA GeForce RTX 3070 8GB', battery: 5, weight: 2.00 },
  { name: 'Acer Predator Helios 300 RTX 3060', brand: 'Acer', price: 94000, ram: 16, storage: 512, processor: 'Intel Core i7-12700H', gpu: 'NVIDIA GeForce RTX 3060 6GB', battery: 4, weight: 2.50 },
  { name: 'Lenovo ThinkBook 14s Yoga i5', brand: 'Lenovo', price: 80000, ram: 16, storage: 512, processor: 'Intel Core i5-1335U', gpu: 'Intel Iris Xe Graphics', battery: 12, weight: 1.50 },
  { name: 'Dell Latitude 5430 i5', brand: 'Dell', price: 88000, ram: 16, storage: 512, processor: 'Intel Core i5-1245U', gpu: 'Intel Iris Xe Graphics', battery: 12, weight: 1.39 },
  { name: 'HP EliteBook 840 G9 i7', brand: 'HP', price: 97000, ram: 16, storage: 512, processor: 'Intel Core i7-1265U', gpu: 'Intel Iris Xe Graphics', battery: 14, weight: 1.40 },
  { name: 'Lenovo Yoga 7i i5', brand: 'Lenovo', price: 78000, ram: 16, storage: 512, processor: 'Intel Core i5-1340P', gpu: 'Intel Iris Xe Graphics', battery: 13, weight: 1.63 },
  { name: 'ASUS ZenBook Pro 14 i7', brand: 'ASUS', price: 98000, ram: 16, storage: 512, processor: 'Intel Core i7-12700H', gpu: 'NVIDIA GeForce RTX 3050 4GB', battery: 8, weight: 1.65 },
  { name: 'Dell XPS 13 9315 i7', brand: 'Dell', price: 108000, ram: 16, storage: 512, processor: 'Intel Core i7-1250U', gpu: 'Intel Iris Xe Graphics', battery: 12, weight: 1.20 },
  { name: 'Apple MacBook Air M2 8GB', brand: 'Apple', price: 112000, ram: 8, storage: 256, processor: 'Apple M2', gpu: 'Apple M2 8-core GPU', battery: 18, weight: 1.24 },
  { name: 'ASUS ROG Strix G15 RTX 3070 Ti', brand: 'ASUS', price: 115000, ram: 16, storage: 1000, processor: 'AMD Ryzen 9 6900HX', gpu: 'NVIDIA GeForce RTX 3070 Ti 8GB', battery: 4, weight: 2.30 },
  { name: 'Lenovo Legion 5 Pro RTX 3070 Ti', brand: 'Lenovo', price: 115000, ram: 16, storage: 1000, processor: 'AMD Ryzen 7 6800H', gpu: 'NVIDIA GeForce RTX 3070 Ti 8GB', battery: 4, weight: 2.40 },
  { name: 'HP Omen 16 RTX 3070 Ti', brand: 'HP', price: 106000, ram: 16, storage: 1000, processor: 'AMD Ryzen 7 6800H', gpu: 'NVIDIA GeForce RTX 3070 Ti 8GB', battery: 5, weight: 2.33 },
  { name: 'Dell Inspiron 16 Plus RTX 3060', brand: 'Dell', price: 92000, ram: 16, storage: 512, processor: 'Intel Core i7-12700H', gpu: 'NVIDIA GeForce RTX 3060 6GB', battery: 6, weight: 2.10 },
  { name: 'ASUS ROG Zephyrus G14 RX 6700S', brand: 'ASUS', price: 112000, ram: 16, storage: 1000, processor: 'AMD Ryzen 9 6900HS', gpu: 'AMD Radeon RX 6700S 8GB', battery: 8, weight: 1.65 },
  { name: 'ASUS ProArt Studiobook RTX 3070', brand: 'ASUS', price: 118000, ram: 32, storage: 1000, processor: 'Intel Core i7-12700H', gpu: 'NVIDIA GeForce RTX 3070 8GB', battery: 7, weight: 1.80 },
];

// ─── QA Seed Data ─────────────────────────────────────────────────────────

const QA_ENTRIES = [
  // General greetings
  { questionText: 'Hey', type: 'TEXT', answer: 'Hello! Welcome to this chatbot. How can I help you today?', tags: ['hello', 'greeting', 'hey'] },
  { questionText: 'Hi', type: 'TEXT', answer: 'Hello! Welcome to this chatbot. How can I help you today?', tags: ['hi', 'hello', 'welcome', 'greeting'] },
  { questionText: 'Hello', type: 'TEXT', answer: 'Hello there! I am your laptop advisor chatbot. Ask me anything about laptops!', tags: ['hello', 'greeting'] },
  { questionText: 'Good morning', type: 'TEXT', answer: 'Good morning! Hope you have a great day. How can I assist you with laptops today?', tags: ['morning', 'greeting'] },
  { questionText: 'Good evening', type: 'TEXT', answer: 'Good evening! Ready to help you find the perfect laptop. What are you looking for?', tags: ['evening', 'greeting'] },

  // What is RAM / basic concepts
  { questionText: 'What is RAM?', type: 'TEXT', answer: 'RAM (Random Access Memory) is your laptop\'s short-term memory. It temporarily stores data that the processor is actively using. More RAM = smoother multitasking. 8GB is basic, 16GB is recommended for most users, and 32GB is ideal for heavy workloads like video editing or 3D rendering.', tags: ['ram', 'memory', 'what is'] },
  { questionText: 'What is SSD?', type: 'TEXT', answer: 'SSD (Solid State Drive) is a fast storage device with no moving parts. Unlike traditional HDDs, SSDs load your OS and apps much faster. A 512GB SSD is the sweet spot for most users — enough space and great speed.', tags: ['ssd', 'storage', 'what is'] },
  { questionText: 'What is GPU?', type: 'TEXT', answer: 'A GPU (Graphics Processing Unit) handles rendering images, videos, and games. Integrated GPUs (like Intel Iris Xe) are built into the processor and fine for everyday tasks. Dedicated GPUs (like NVIDIA RTX) are needed for gaming, video editing, and AI workloads.', tags: ['gpu', 'graphics', 'what is'] },
  { questionText: 'What is a processor?', type: 'TEXT', answer: 'The processor (CPU) is the brain of your laptop. It handles all computations. Intel Core i5/i7 and AMD Ryzen 5/7 are the most popular choices. Higher generation numbers (e.g. 12th Gen) mean better performance and efficiency.', tags: ['processor', 'cpu', 'what is'] },
  { questionText: 'What is the difference between i5 and i7?', type: 'TEXT', answer: 'Intel Core i7 is faster than i5 with more cores and better multi-threaded performance. For everyday tasks and coding, an i5 is sufficient. For video editing, 3D work, or heavy multitasking, an i7 is worth the extra cost.', tags: ['i5', 'i7', 'processor', 'difference', 'intel'] },

  // Budget recommendations
  { questionText: 'Best laptop under 30000', type: 'TEXT', answer: 'For under ₹30,000 you can get the HP 15s Celeron (₹25k) or Lenovo IdeaPad 1 with Ryzen 3 (₹27.5k). These are good for basic tasks — browsing, documents, streaming. For better performance, try stretching your budget to ₹35,000.', tags: ['budget', 'under 30000', 'cheap', '30k'] },
  { questionText: 'Best laptop under 40000', type: 'TEXT', answer: 'Under ₹40,000, the ASUS VivoBook 14 i3 (₹33k) and Dell Inspiron i3 (₹34.5k) are solid picks. They handle college work, browsing, and light coding well. The Lenovo IdeaPad Slim 3 i3 (₹36k) with 512GB SSD is great value.', tags: ['budget', 'under 40000', '40k', 'student'] },
  { questionText: 'Best laptop under 50000', type: 'TEXT', answer: 'Under ₹50,000, look at the ASUS VivoBook 15 Ryzen 5 (₹43k) or Lenovo IdeaPad 3 Ryzen 5 (₹45.5k). The HP Pavilion 15 i5 (₹48k) with 16GB RAM is excellent for students and professionals. Good balance of price and performance.', tags: ['budget', 'under 50000', '50k', 'mid range'] },
  { questionText: 'Best laptop under 60000', type: 'TEXT', answer: 'Under ₹60,000 the Lenovo IdeaPad Slim 5 Ryzen 7 (₹60k) offers excellent value with 16GB RAM and Ryzen 7. The HP Pavilion 15 i5 and Acer Aspire 5 i5 are also strong contenders with good build quality.', tags: ['budget', 'under 60000', '60k'] },
  { questionText: 'Best laptop under 70000', type: 'TEXT', answer: 'Under ₹70,000 you can get gaming laptops! The Dell G14 with RTX 4050 (₹70k) is great for gaming. For productivity, the Lenovo ThinkPad E14 Ryzen 5 (₹75k) is top-notch. ASUS ZenBook 14 (₹73k) is premium for business users.', tags: ['budget', 'under 70000', '70k', 'gaming', 'mid range'] },

  // Use case based
  { questionText: 'Best gaming laptop', type: 'TEXT', answer: 'Top gaming laptops by budget:\n• ₹55-65k: Acer Nitro 5 RTX 3050, HP Victus 15\n• ₹65-80k: ASUS TUF Gaming F15 RTX 3050, Lenovo IdeaPad Gaming 3\n• ₹80-90k: Lenovo Legion 5 RTX 3060, HP Victus 16\n• ₹1L+: ASUS ROG Strix, Lenovo Legion 5 Pro RTX 3070 Ti', tags: ['gaming', 'best', 'recommendation'] },
  { questionText: 'Best laptop for coding', type: 'TEXT', answer: 'For coding, prioritize: 16GB RAM, fast SSD, and a good processor. Top picks:\n• Budget: ASUS VivoBook 15 Ryzen 5 (₹43k)\n• Mid: Lenovo ThinkPad E14 (₹75k)\n• Premium: Dell XPS 13 (₹1.08L) or MacBook Air M2 (₹1.12L)', tags: ['coding', 'developer', 'programming', 'software'] },
  { questionText: 'Best laptop for students', type: 'TEXT', answer: 'For students, look for long battery life and lightweight design. Best picks:\n• Tight budget: Lenovo IdeaPad 1 Ryzen 3 (₹27.5k)\n• Good value: ASUS VivoBook 14 i3 (₹33k)\n• Best overall: Acer Swift 3 Ryzen 7 (₹63k) — 12hr battery, light weight', tags: ['student', 'college', 'university', 'school'] },
  { questionText: 'Best laptop for video editing', type: 'TEXT', answer: 'For video editing you need a dedicated GPU and at least 16GB RAM. Best picks:\n• Budget: ASUS VivoBook 16X i5 with MX550 (₹54k)\n• Mid: HP Victus 16 RTX 3060 (₹82k)\n• Premium: ASUS ProArt Studiobook RTX 3070 32GB (₹1.18L)', tags: ['video editing', 'editing', 'creator', 'content'] },
  { questionText: 'Best laptop for business', type: 'TEXT', answer: 'For business, prioritize battery life, build quality, and display. Best picks:\n• Good: Lenovo ThinkPad E14 Ryzen 5 (₹75k)\n• Better: HP EliteBook 840 G9 i7 (₹97k)\n• Best: Dell Latitude 5430 or Dell XPS 13 — premium build, great display', tags: ['business', 'office', 'professional', 'work'] },

  // Brand questions
  { questionText: 'Which laptop brand is best?', type: 'OPTIONS', answer: null, options: ['ASUS', 'Dell', 'HP', 'Lenovo', 'Apple', 'Acer'], tags: ['brand', 'best', 'which'] },
  { questionText: 'Is ASUS a good brand?', type: 'YES_NO', answer: 'YES', tags: ['asus', 'brand', 'good'] },
  { questionText: 'Is Apple MacBook worth it?', type: 'TEXT', answer: 'Yes, MacBooks are excellent for their build quality, battery life (15-18 hours), and the Apple M2 chip performance. The MacBook Air M2 at ₹1.12L is great for developers and creatives. However, if you need Windows or gaming, a Windows laptop offers more flexibility at lower cost.', tags: ['apple', 'macbook', 'worth it', 'm2'] },

  // Spec questions
  { questionText: 'How much RAM do I need?', type: 'TEXT', answer: '• 8GB RAM: Basic tasks — browsing, documents, streaming\n• 16GB RAM: Recommended for most users — coding, multitasking, light gaming\n• 32GB RAM: Heavy workloads — video editing, 3D rendering, running VMs', tags: ['ram', 'how much', 'memory', 'need'] },
  { questionText: 'How much storage do I need?', type: 'TEXT', answer: '• 256GB SSD: Bare minimum — only for basic use, runs out fast\n• 512GB SSD: Recommended for most users — good balance\n• 1TB SSD: Ideal if you store lots of media, games, or work files', tags: ['storage', 'ssd', 'how much', 'space'] },
  { questionText: 'Is 8GB RAM enough for gaming?', type: 'YES_NO', answer: 'NO', tags: ['ram', '8gb', 'gaming', 'enough'] },
  { questionText: 'Is 16GB RAM enough?', type: 'YES_NO', answer: 'YES', tags: ['ram', '16gb', 'enough'] },

  // Comparison
  { questionText: 'AMD vs Intel which is better?', type: 'TEXT', answer: 'Both are excellent! AMD Ryzen 5/7 offer better multi-core performance at lower prices — great for battery life. Intel Core i5/i7 (12th/13th Gen) are strong in single-core tasks and pair well with NVIDIA GPUs. For budget laptops, AMD often wins on value. For premium thin-and-light, Intel is very competitive.', tags: ['amd', 'intel', 'ryzen', 'comparison', 'vs'] },
  { questionText: 'NVIDIA vs AMD GPU which is better?', type: 'TEXT', answer: 'NVIDIA RTX GPUs (3050, 3060, 4050, 4060) are the most popular for gaming and AI/ML work thanks to DLSS and CUDA support. AMD Radeon RX GPUs are strong alternatives, often at better value. For gaming on a laptop, NVIDIA RTX is the safer and more compatible choice.', tags: ['nvidia', 'amd', 'gpu', 'comparison', 'rtx', 'vs'] },

  // Troubleshooting / common
  { questionText: 'Why is my laptop slow?', type: 'OPTIONS', answer: null, options: ['Low RAM (less than 8GB)', 'Old HDD instead of SSD', 'Too many startup programs', 'Overheating - needs cleaning', 'Needs a reformat or OS reinstall'], tags: ['slow', 'performance', 'problem', 'issue'] },
  { questionText: 'How to improve laptop battery life?', type: 'TEXT', answer: 'Tips to improve battery life:\n1. Lower screen brightness\n2. Enable battery saver mode\n3. Disable unused Bluetooth/WiFi\n4. Close background apps\n5. Use power-efficient settings\n6. Avoid charging to 100% always — keep between 20–80% for longevity', tags: ['battery', 'life', 'improve', 'tips'] },
];

// ─── Main ──────────────────────────────────────────────────────────────────

async function main() {
  console.log(''Starting seed...'');

  const laptops = RAW_LAPTOPS.map((l) => ({
    ...l,
    cpuScore: cpuScore(l.processor),
    gpuScore: gpuScore(l.gpu),
    batteryScore: batteryScore(l.battery),
    purposes: purposes(l),
  }));

  let createdLaptops = 0;
  let updatedLaptops = 0;

  for (const laptop of laptops) {
    const existingLaptop = await prisma.laptop.findFirst({
      where: { name: laptop.name },
      select: { id: true },
    });

    if (existingLaptop) {
      await prisma.laptop.update({
        where: { id: existingLaptop.id },
        data: laptop,
      });
      updatedLaptops += 1;
    } else {
      await prisma.laptop.create({ data: laptop });
      createdLaptops += 1;
    }
  }

  console.log(`Seeded laptops: created ${createdLaptops}, updated ${updatedLaptops}`);

  let createdQaEntries = 0;
  let updatedQaEntries = 0;

  for (const entry of QA_ENTRIES) {
    const data = {
      questionText: entry.questionText,
      type: entry.type,
      answer: entry.answer || null,
      options: entry.options ? entry.options : null,
      tags: entry.tags || [],
    };

    const existingEntry = await prisma.qaEntry.findFirst({
      where: { questionText: entry.questionText },
      select: { id: true },
    });

    if (existingEntry) {
      await prisma.qaEntry.update({
        where: { id: existingEntry.id },
        data,
      });
      updatedQaEntries += 1;
    } else {
      await prisma.qaEntry.create({ data });
      createdQaEntries += 1;
    }
  }

  console.log(`Seeded QA entries: created ${createdQaEntries}, updated ${updatedQaEntries}`);

  const laptopCount = await prisma.laptop.count();
  const qaCount = await prisma.qaEntry.count();
  console.log(`DB totals - Laptops: ${laptopCount}, QA entries: ${qaCount}`);
}

main()
  .catch((e) => { console.error('Seed failed:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
