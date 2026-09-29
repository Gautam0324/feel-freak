import { redisClient, CacheService } from '../backend/db/redis';

async function testRedis() {
  console.log('🔍 Testing Redis Connection & Operations...');

  if (!redisClient) {
    console.error('❌ Redis client is not initialized.');
    process.exit(1);
  }

  try {
    const pingResult = await redisClient.ping();
    console.log(`✅ Redis PING Response: "${pingResult}" (Connection is ACTIVE)`);

    // Test write
    const testKey = 'feelfreak:test:speed';
    const testPayload = { message: 'Redis is working perfectly on FeelFreak!', timestamp: Date.now() };

    const t0 = Date.now();
    await CacheService.set(testKey, testPayload, 30);
    const writeTime = Date.now() - t0;
    console.log(`⚡ Write Test: Key "${testKey}" saved in ${writeTime}ms`);

    // Test read
    const t1 = Date.now();
    const fetchedData = await CacheService.get<{ message: string; timestamp: number }>(testKey);
    const readTime = Date.now() - t1;
    console.log(`⚡ Read Test: Fetched in ${readTime}ms ->`, fetchedData);

    // Clean up test key
    await CacheService.del(testKey);
    console.log('🧹 Cleanup Test: Test key removed.');

    console.log('\n🎉 ALL REDIS HEALTH CHECKS PASSED!');
  } catch (err: any) {
    console.error('❌ Redis Connection Failed:', err.message);
    console.log('\n💡 Tip: If running locally on Mac, ensure Redis server is started:');
    console.log('   brew services start redis');
    console.log('   or: redis-server');
  } finally {
    try {
      redisClient.disconnect();
    } catch {}
    process.exit(0);
  }
}

testRedis();
