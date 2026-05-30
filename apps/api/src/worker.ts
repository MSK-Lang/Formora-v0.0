import { getPendingReengagements, markAsNotified } from './lifecycle';

async function runWorker() {
  console.log('Running Predictive Visual Lifecycle Engine Worker...');
  
  try {
    const pending = await getPendingReengagements();
    console.log(`Found ${pending.length} pending re-engagements.`);

    for (const record of pending as any[]) {
      console.log(`Processing re-engagement for ${record.first_name} ${record.last_name} (${record.treatment_type})`);
      
      const message = `Hi ${record.first_name}, it's been 75 days since your ${record.treatment_type} at ${record.clinic_name}. It might be time for a touch-up! Check your visual progression here: https://formora.ai/portal/progression/${record.id}`;

      console.log('--- MESSAGE START ---');
      console.log(`To: ${record.phone || record.email}`);
      console.log(`Body: ${message}`);
      console.log('--- MESSAGE END ---');

      await markAsNotified(record.id);
      console.log(`Marked record ${record.id} as notified.`);
    }

    console.log('Worker finished successfully.');
  } catch (error) {
    console.error('Worker failed:', error);
  }
}

runWorker().catch(console.error);
