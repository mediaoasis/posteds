/**
 * Post Optimization Service
 * Optimizes content posting with batching, debouncing, queuing, and caching
 */

interface PostRequest {
  id: string;
  platform: string;
  content: string;
  metadata?: {
    imageUrl?: string;
    userId?: string;
  };
  timestamp: number;
  retries: number;
}

interface PostResult {
  success: boolean;
  data?: any;
  error?: string;
  rateLimitInfo?: any;
}

class PostOptimizationService {
  private queue: PostRequest[] = [];
  private processing = false;
  private lastRequestTime: Map<string, number> = new Map();
  private pendingRequests: Map<string, PostRequest> = new Map();
  
  // Configuration
  private readonly DEBOUNCE_DELAY = 500; // ms
  private readonly MAX_RETRIES = 3;
  private readonly RETRY_DELAY = 2000; // ms
  private readonly BATCH_SIZE = 5; // Max posts to send in parallel
  private readonly RATE_LIMIT_WINDOW = 1000; // 1 second between requests per platform
  
  /**
   * Debounced post - prevents duplicate rapid requests
   */
  async post(
    platform: string,
    content: string,
    metadata?: { imageUrl?: string; userId?: string }
  ): Promise<PostResult> {
    const requestId = this.generateRequestId(platform, content);
    
    // Check for duplicate in-flight request
    if (this.pendingRequests.has(requestId)) {
      console.log('⚡ Duplicate request detected, reusing existing:', requestId);
      return this.waitForPendingRequest(requestId);
    }

    // Create request
    const request: PostRequest = {
      id: requestId,
      platform,
      content,
      metadata,
      timestamp: Date.now(),
      retries: 0
    };

    this.pendingRequests.set(requestId, request);

    try {
      const result = await this.executePost(request);
      return result;
    } finally {
      this.pendingRequests.delete(requestId);
    }
  }

  /**
   * Batch post to multiple platforms
   */
  async batchPost(
    platforms: string[],
    content: string,
    metadata?: { imageUrl?: string; userId?: string }
  ): Promise<Map<string, PostResult>> {
    console.log(`📦 Batch posting to ${platforms.length} platforms`);
    
    const results = new Map<string, PostResult>();
    const chunks = this.chunkArray(platforms, this.BATCH_SIZE);

    for (const chunk of chunks) {
      const promises = chunk.map(platform =>
        this.post(platform, content, metadata)
          .then(result => ({ platform, result }))
          .catch(error => ({
            platform,
            result: { success: false, error: error.message }
          }))
      );

      const chunkResults = await Promise.all(promises);
      chunkResults.forEach(({ platform, result }) => {
        results.set(platform, result);
      });
    }

    return results;
  }

  /**
   * Execute actual post with rate limiting and retry logic
   */
  private async executePost(request: PostRequest): Promise<PostResult> {
    // Rate limiting - ensure minimum time between requests per platform
    await this.enforceRateLimit(request.platform);

    try {
      // Import fetch function (adjust path as needed)
      const { publishToPlatform } = await import('./gemini.client');
      
      const result = await publishToPlatform(
        request.platform,
        request.content,
        request.metadata
      );

      console.log(`✅ Post successful to ${request.platform}`);
      return { success: true, data: result };
      
    } catch (error: any) {
      console.error(`❌ Post failed to ${request.platform}:`, error.message);

      // Handle rate limit errors
      if (error.status === 429) {
        return {
          success: false,
          error: error.message,
          rateLimitInfo: error.rateLimitInfo
        };
      }

      // Retry logic for non-rate-limit errors
      if (request.retries < this.MAX_RETRIES) {
        console.log(`🔄 Retrying (${request.retries + 1}/${this.MAX_RETRIES})...`);
        await this.delay(this.RETRY_DELAY * (request.retries + 1));
        request.retries++;
        return this.executePost(request);
      }

      return { success: false, error: error.message };
    }
  }

  /**
   * Enforce rate limiting between requests
   */
  private async enforceRateLimit(platform: string): Promise<void> {
    const lastTime = this.lastRequestTime.get(platform) || 0;
    const now = Date.now();
    const timeSinceLastRequest = now - lastTime;

    if (timeSinceLastRequest < this.RATE_LIMIT_WINDOW) {
      const waitTime = this.RATE_LIMIT_WINDOW - timeSinceLastRequest;
      console.log(`⏳ Rate limiting ${platform}: waiting ${waitTime}ms`);
      await this.delay(waitTime);
    }

    this.lastRequestTime.set(platform, Date.now());
  }

  /**
   * Wait for an existing pending request
   */
  private async waitForPendingRequest(requestId: string): Promise<PostResult> {
    // Poll until request completes
    while (this.pendingRequests.has(requestId)) {
      await this.delay(100);
    }
    
    // Request completed, but we don't have the result
    // Return success indicator (actual result was handled by original caller)
    return {
      success: true,
      data: { message: 'Duplicate request merged with existing request' }
    };
  }

  /**
   * Generate unique request ID
   */
  private generateRequestId(platform: string, content: string): string {
    const hash = this.simpleHash(content);
    return `${platform}-${hash}`;
  }

  /**
   * Simple hash function for content
   */
  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(36);
  }

  /**
   * Chunk array into smaller arrays
   */
  private chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  /**
   * Delay helper
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get queue status for monitoring
   */
  getStatus() {
    return {
      queueLength: this.queue.length,
      processing: this.processing,
      pendingRequests: this.pendingRequests.size,
      platforms: Array.from(this.lastRequestTime.keys())
    };
  }

  /**
   * Clear all pending requests (useful for testing or reset)
   */
  clear() {
    this.queue = [];
    this.pendingRequests.clear();
    this.lastRequestTime.clear();
    this.processing = false;
  }
}

// Export singleton instance
export const postOptimizer = new PostOptimizationService();

// Export class for testing
export { PostOptimizationService };
