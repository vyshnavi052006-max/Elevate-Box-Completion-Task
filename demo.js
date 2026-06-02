import { runWebsitePipeline } from '../pipeline.js';

const samples = [
  'I need a warm restaurant website for Bella Italia with menu, about and contact sections',
  'Build a creative portfolio website for Aarav Photography with a gallery and booking contact',
  'Create an online store for Sweet Crust Bakery with products and custom orders'
];

for (const message of samples) {
  const start = Date.now();
  const result = await runWebsitePipeline(message, 'demo-whatsapp-user');
  const seconds = ((Date.now() - start) / 1000).toFixed(2);
  console.log('\n--- Demo Request ---');
  console.log(message);
  console.log(result.reply);
  console.log(`Completed in ${seconds}s`);
}
