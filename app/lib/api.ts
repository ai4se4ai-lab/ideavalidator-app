import { ContentItem, N8NResponse } from '@/types';

const N8N_WEBHOOK_URL = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL;

/**
 * Scrapes content from the N8N webhook
 * Returns Reddit articles and newsletter highlights
 */
export async function scrapeContent(): Promise<N8NResponse> {
  // If no webhook URL is configured, return mock data for development
  if (!N8N_WEBHOOK_URL) {
    console.warn('N8N_WEBHOOK_URL not configured, using mock data');
    return getMockData();
  }

  try {
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'scrape',
        timestamp: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    // Transform the response to match our expected format
    return transformN8NResponse(data);
  } catch (error) {
    console.error('Error fetching from N8N webhook:', error);
    
    // Return mock data as fallback in development
    if (process.env.NODE_ENV === 'development') {
      console.warn('Using mock data due to fetch error');
      return getMockData();
    }
    
    return {
      success: false,
      data: { reddit: [], newsletter: [] },
      error: error instanceof Error ? error.message : 'Failed to fetch content',
    };
  }
}

/**
 * Transform raw N8N response to our app format
 */
function transformN8NResponse(rawData: unknown): N8NResponse {
  try {
    // Handle different possible response formats from N8N
    const data = rawData as Record<string, unknown>;
    
    // If the response already matches our format
    if (data.reddit && data.newsletter) {
      return {
        success: true,
        data: {
          reddit: (data.reddit as ContentItem[]).map(normalizeContentItem),
          newsletter: (data.newsletter as ContentItem[]).map(normalizeContentItem),
        },
      };
    }
    
    // If it's wrapped in a data property
    if (data.data && typeof data.data === 'object') {
      const innerData = data.data as Record<string, unknown>;
      return {
        success: true,
        data: {
          reddit: ((innerData.reddit as ContentItem[]) || []).map(normalizeContentItem),
          newsletter: ((innerData.newsletter as ContentItem[]) || []).map(normalizeContentItem),
        },
      };
    }
    
    // If it's an array of items
    if (Array.isArray(data)) {
      const items = data.map(normalizeContentItem);
      return {
        success: true,
        data: {
          reddit: items.filter(item => item.type === 'reddit'),
          newsletter: items.filter(item => item.type === 'newsletter'),
        },
      };
    }
    
    throw new Error('Unexpected response format');
  } catch (error) {
    console.error('Error transforming N8N response:', error);
    return {
      success: false,
      data: { reddit: [], newsletter: [] },
      error: 'Failed to parse response data',
    };
  }
}

/**
 * Normalize a content item to ensure all required fields
 */
function normalizeContentItem(item: Partial<ContentItem>): ContentItem {
  return {
    id: item.id || crypto.randomUUID(),
    type: item.type || 'reddit',
    title: item.title || 'Untitled',
    content: item.content || '',
    source: item.source || 'Unknown',
    url: item.url,
    timestamp: item.timestamp || new Date().toISOString(),
    author: item.author,
    subreddit: item.subreddit,
    upvotes: item.upvotes,
  };
}

/**
 * Mock data for development when N8N webhook is not configured
 */
function getMockData(): N8NResponse {
  const mockReddit: ContentItem[] = [
    {
      id: 'reddit-1',
      type: 'reddit',
      title: 'The Future of AI-Assisted Development: What We Learned Building Our SaaS',
      content: 'After 6 months of building our AI-powered code review tool, here are the key insights we gained. The most surprising finding was that developers actually prefer suggestions that explain the "why" behind changes rather than just showing the fix. We integrated Claude into our workflow and saw a 40% reduction in PR review time.',
      source: 'Reddit',
      subreddit: 'SaaS',
      author: 'techfounder2024',
      upvotes: 342,
      url: 'https://reddit.com/r/SaaS/example1',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'reddit-2',
      type: 'reddit',
      title: 'How I grew my newsletter to 50k subscribers without paid ads',
      content: 'It took 18 months, but I finally hit 50k subscribers on my tech newsletter. The secret? Consistent cross-posting on Twitter threads, LinkedIn articles, and providing genuine value. I spent 0$ on ads - all organic growth through building in public and engaging with my audience daily.',
      source: 'Reddit',
      subreddit: 'Entrepreneur',
      author: 'growthHacker99',
      upvotes: 1205,
      url: 'https://reddit.com/r/Entrepreneur/example2',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'reddit-3',
      type: 'reddit',
      title: 'Why we pivoted from B2C to B2B and 10x our revenue',
      content: 'Our consumer app was getting traction but the unit economics never worked. After talking to 100 users, we realized businesses had the same problem but were willing to pay 50x more for a solution. The pivot was scary but within 3 months we went from $2k MRR to $20k MRR.',
      source: 'Reddit',
      subreddit: 'startups',
      author: 'pivotmaster',
      upvotes: 567,
      url: 'https://reddit.com/r/startups/example3',
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'reddit-4',
      type: 'reddit',
      title: 'The psychological tricks that doubled our conversion rate',
      content: 'We implemented subtle changes based on behavioral psychology: social proof near the CTA, loss aversion in pricing copy, and the decoy effect in our tier structure. Combined with reducing form fields from 7 to 3, our conversion rate went from 2.1% to 4.8%.',
      source: 'Reddit',
      subreddit: 'marketing',
      author: 'conversionWizard',
      upvotes: 892,
      url: 'https://reddit.com/r/marketing/example4',
      timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    },
  ];

  const mockNewsletter: ContentItem[] = [
    {
      id: 'newsletter-1',
      type: 'newsletter',
      title: 'The Untapped Power of Micro-Communities',
      content: 'While everyone chases viral content, smart founders are building tight-knit communities of 500-1000 highly engaged users. These micro-communities drive 80% of word-of-mouth referrals and provide invaluable product feedback. The key is creating genuine belonging, not just another Slack channel.',
      source: 'Lenny\'s Newsletter',
      author: 'Lenny Rachitsky',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'newsletter-2',
      type: 'newsletter',
      title: 'Why the Best Products Feel Invisible',
      content: 'The most successful products share one trait: they become invisible through use. Users stop thinking about the tool and focus entirely on their task. This requires obsessive attention to removing friction, anticipating needs, and building trust through consistent reliability.',
      source: 'The Generalist',
      author: 'Mario Gabriele',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'newsletter-3',
      type: 'newsletter',
      title: 'Content Strategy in the Age of AI: What Actually Works',
      content: 'AI can generate infinite content, but audiences crave authenticity more than ever. The winning strategy combines AI efficiency for research and outlines with human creativity for unique perspectives and emotional connection. Focus on saying something only YOU can say.',
      source: 'Growth Memo',
      author: 'Kevin Indig',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'newsletter-4',
      type: 'newsletter',
      title: 'The 10x Engineer is a Myth, But 10x Teams Exist',
      content: 'After studying 50 high-performing engineering teams, patterns emerged: psychological safety, clear ownership, minimal meetings, and celebrating learning from failures. The magic isn\'t in individual brilliance but in creating environments where normal engineers do extraordinary work together.',
      source: 'Pragmatic Engineer',
      author: 'Gergely Orosz',
      timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
    },
  ];

  return {
    success: true,
    data: {
      reddit: mockReddit,
      newsletter: mockNewsletter,
    },
  };
}

