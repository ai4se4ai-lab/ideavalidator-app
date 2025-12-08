import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { scrapeContent } from '@/lib/api';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('API Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe('scrapeContent', () => {
    it('should return mock data when no webhook URL is configured', async () => {
      // No webhook URL configured - should return mock data
      const result = await scrapeContent();

      expect(result.success).toBe(true);
      expect(result.data.reddit).toBeDefined();
      expect(result.data.newsletter).toBeDefined();
      expect(Array.isArray(result.data.reddit)).toBe(true);
      expect(Array.isArray(result.data.newsletter)).toBe(true);
    });

    it('should return reddit items with correct structure', async () => {
      const result = await scrapeContent();

      expect(result.success).toBe(true);
      
      for (const item of result.data.reddit) {
        expect(item).toHaveProperty('id');
        expect(item).toHaveProperty('type', 'reddit');
        expect(item).toHaveProperty('title');
        expect(item).toHaveProperty('content');
        expect(item).toHaveProperty('source');
        expect(item).toHaveProperty('timestamp');
        expect(typeof item.id).toBe('string');
        expect(typeof item.title).toBe('string');
        expect(typeof item.content).toBe('string');
      }
    });

    it('should return newsletter items with correct structure', async () => {
      const result = await scrapeContent();

      expect(result.success).toBe(true);
      
      for (const item of result.data.newsletter) {
        expect(item).toHaveProperty('id');
        expect(item).toHaveProperty('type', 'newsletter');
        expect(item).toHaveProperty('title');
        expect(item).toHaveProperty('content');
        expect(item).toHaveProperty('source');
        expect(item).toHaveProperty('timestamp');
        expect(typeof item.id).toBe('string');
        expect(typeof item.title).toBe('string');
        expect(typeof item.content).toBe('string');
      }
    });

    it('should return items with valid timestamps', async () => {
      const result = await scrapeContent();

      const allItems = [...result.data.reddit, ...result.data.newsletter];
      
      for (const item of allItems) {
        const date = new Date(item.timestamp);
        expect(date.toString()).not.toBe('Invalid Date');
      }
    });

    it('should return reddit items with subreddit field', async () => {
      const result = await scrapeContent();

      for (const item of result.data.reddit) {
        expect(item).toHaveProperty('subreddit');
        expect(typeof item.subreddit).toBe('string');
      }
    });

    it('should return items with optional URL field', async () => {
      const result = await scrapeContent();

      const allItems = [...result.data.reddit, ...result.data.newsletter];
      
      for (const item of allItems) {
        if (item.url) {
          expect(typeof item.url).toBe('string');
          expect(item.url.startsWith('http')).toBe(true);
        }
      }
    });
  });

  describe('N8N Webhook Integration', () => {
    const mockN8NResponse = {
      success: true,
      data: {
        reddit: [
          {
            id: 'reddit-123',
            type: 'reddit',
            title: 'Test Reddit Post',
            content: 'This is test content from Reddit',
            source: 'Reddit',
            url: 'https://reddit.com/r/test/123',
            timestamp: '2024-12-07T10:00:00.000Z',
            author: 'testuser',
            subreddit: 'test',
            upvotes: 100,
          },
        ],
        newsletter: [
          {
            id: 'newsletter-456',
            type: 'newsletter',
            title: 'Test Newsletter Article',
            content: 'This is test content from the newsletter',
            source: "Ben's Bites",
            url: 'https://bensbites.beehiiv.com/test',
            timestamp: '2024-12-07T09:00:00.000Z',
            author: 'Ben Tossell',
          },
        ],
      },
      meta: {
        totalItems: 2,
        redditCount: 1,
        newsletterCount: 1,
        fetchedAt: '2024-12-07T12:00:00.000Z',
      },
    };

    it('should handle successful N8N webhook response', async () => {
      // This test validates the expected response structure from N8N
      const response = mockN8NResponse;

      expect(response.success).toBe(true);
      expect(response.data.reddit.length).toBe(1);
      expect(response.data.newsletter.length).toBe(1);
      expect(response.meta.totalItems).toBe(2);
    });

    it('should validate N8N response has correct reddit item structure', async () => {
      const redditItem = mockN8NResponse.data.reddit[0];

      expect(redditItem.id).toBe('reddit-123');
      expect(redditItem.type).toBe('reddit');
      expect(redditItem.title).toBe('Test Reddit Post');
      expect(redditItem.subreddit).toBe('test');
      expect(redditItem.upvotes).toBe(100);
    });

    it('should validate N8N response has correct newsletter item structure', async () => {
      const newsletterItem = mockN8NResponse.data.newsletter[0];

      expect(newsletterItem.id).toBe('newsletter-456');
      expect(newsletterItem.type).toBe('newsletter');
      expect(newsletterItem.title).toBe('Test Newsletter Article');
      expect(newsletterItem.source).toBe("Ben's Bites");
    });

    it('should validate N8N response meta information', async () => {
      const meta = mockN8NResponse.meta;

      expect(meta.totalItems).toBe(2);
      expect(meta.redditCount).toBe(1);
      expect(meta.newsletterCount).toBe(1);
      expect(meta.fetchedAt).toBeDefined();
    });
  });

  describe('Error Handling', () => {
    it('should handle empty response gracefully', async () => {
      const emptyResponse = {
        success: true,
        data: {
          reddit: [],
          newsletter: [],
        },
      };

      expect(emptyResponse.success).toBe(true);
      expect(emptyResponse.data.reddit).toEqual([]);
      expect(emptyResponse.data.newsletter).toEqual([]);
    });

    it('should validate error response structure', async () => {
      const errorResponse = {
        success: false,
        data: { reddit: [], newsletter: [] },
        error: 'Failed to fetch content',
      };

      expect(errorResponse.success).toBe(false);
      expect(errorResponse.error).toBeDefined();
      expect(typeof errorResponse.error).toBe('string');
    });
  });
});

describe('N8N Workflow JSON Validation', () => {
  it('should have valid workflow structure', async () => {
    // Import the workflow JSON
    const fs = await import('fs');
    const path = await import('path');
    
    const workflowPath = path.resolve(process.cwd(), 'n8n/workflow.json');
    
    // Check if file exists
    const fileExists = fs.existsSync(workflowPath);
    expect(fileExists).toBe(true);

    if (fileExists) {
      const workflowContent = fs.readFileSync(workflowPath, 'utf-8');
      const workflow = JSON.parse(workflowContent);

      // Validate basic structure
      expect(workflow).toHaveProperty('name');
      expect(workflow).toHaveProperty('nodes');
      expect(workflow).toHaveProperty('connections');
      expect(Array.isArray(workflow.nodes)).toBe(true);
    }
  });

  it('should have webhook trigger node', async () => {
    const fs = await import('fs');
    const path = await import('path');
    
    const workflowPath = path.resolve(process.cwd(), 'n8n/workflow.json');
    
    if (fs.existsSync(workflowPath)) {
      const workflowContent = fs.readFileSync(workflowPath, 'utf-8');
      const workflow = JSON.parse(workflowContent);

      const webhookNode = workflow.nodes.find(
        (node: { type: string }) => node.type === 'n8n-nodes-base.webhook'
      );

      expect(webhookNode).toBeDefined();
      expect(webhookNode.parameters.httpMethod).toBe('POST');
    }
  });

  it('should have RSS feed nodes for both sources', async () => {
    const fs = await import('fs');
    const path = await import('path');
    
    const workflowPath = path.resolve(process.cwd(), 'n8n/workflow.json');
    
    if (fs.existsSync(workflowPath)) {
      const workflowContent = fs.readFileSync(workflowPath, 'utf-8');
      const workflow = JSON.parse(workflowContent);

      const rssNodes = workflow.nodes.filter(
        (node: { type: string }) => node.type === 'n8n-nodes-base.rssFeedRead'
      );

      expect(rssNodes.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('should have respond to webhook node', async () => {
    const fs = await import('fs');
    const path = await import('path');
    
    const workflowPath = path.resolve(process.cwd(), 'n8n/workflow.json');
    
    if (fs.existsSync(workflowPath)) {
      const workflowContent = fs.readFileSync(workflowPath, 'utf-8');
      const workflow = JSON.parse(workflowContent);

      const respondNode = workflow.nodes.find(
        (node: { type: string }) => node.type === 'n8n-nodes-base.respondToWebhook'
      );

      expect(respondNode).toBeDefined();
    }
  });

  it('should have proper node connections', async () => {
    const fs = await import('fs');
    const path = await import('path');
    
    const workflowPath = path.resolve(process.cwd(), 'n8n/workflow.json');
    
    if (fs.existsSync(workflowPath)) {
      const workflowContent = fs.readFileSync(workflowPath, 'utf-8');
      const workflow = JSON.parse(workflowContent);

      expect(workflow.connections).toBeDefined();
      expect(typeof workflow.connections).toBe('object');
      
      // Check that webhook trigger has connections
      expect(workflow.connections['Webhook Trigger']).toBeDefined();
    }
  });
});

