import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import { Types } from 'mongoose';
import { ContentRepository } from 'src/content/repositories/content.repository';
import { PropertyRepository } from 'src/property/repositories/property.repository';
import { SocialAccountRepository } from 'src/social-account/repositories/social-account.repository';
import { ContentStatus } from 'src/content/schemas/content.schema';

export interface ContentIdea {
  title: string;
  brief: string;
  format: string;
  platform: string;
  priority: string;
  tags: string[];
  suggestedCaption?: string;
  suggestedHashtags?: string[];
  bestPostingTime?: string;
  reasoning: string;
}

@Injectable()
export class IdeaGeneratorService {
  private client: Anthropic;

  constructor(
    private readonly configService: ConfigService,
    private readonly propertyRepository: PropertyRepository,
    private readonly socialAccountRepository: SocialAccountRepository,
    private readonly contentRepository: ContentRepository,
  ) {
    const apiKey = this.configService.get('ANTHROPIC_API_KEY');
    if (apiKey) {
      this.client = new Anthropic({ apiKey });
    }
  }

  async generateIdeas({
    propertyId,
    socialAccountId,
    context,
    platform,
    preferredFormat,
  }: {
    propertyId: Types.ObjectId;
    socialAccountId?: string;
    context?: string;
    platform?: string;
    preferredFormat?: string;
  }): Promise<ContentIdea[]> {
    if (!this.client) {
      throw new Error('AI not configured. Set ANTHROPIC_API_KEY.');
    }

    // Gather property context
    const property = await this.propertyRepository.findOne({
      filter: { _id: propertyId },
    });

    // Get brand config if social account specified
    let brandContext = '';
    if (socialAccountId) {
      const account = await this.socialAccountRepository.findOne({
        filter: { _id: socialAccountId, propertyId },
      });
      if (account) {
        brandContext = `
--- BRAND IDENTITY ---
Account: ${account.label || account.accountName}
${account.description ? `About: ${account.description}` : ''}
${account.tone ? `Tone: ${account.tone}` : ''}
${account.theme ? `Visual theme: ${account.theme}` : ''}
${account.targetAudience ? `Target audience: ${account.targetAudience}` : ''}
${account.brandVoice ? `Brand voice: ${account.brandVoice}` : ''}
${account.defaultHashtags?.length ? `Brand hashtags: ${account.defaultHashtags.join(' ')}` : ''}
---`;
      }
    }

    // Get recent content to avoid repetition
    const recentContent = await this.contentRepository.findAll({
      filter: { propertyId, status: { $in: [ContentStatus.PUBLISHED, ContentStatus.SCHEDULED] } },
      sort: { createdAt: -1 },
      limit: 10,
    });

    const recentTopics = recentContent
      .map((c) => `- ${c.title} (${(c as any).format || c.mediaType || 'post'})`)
      .join('\n');

    // Get content frequency gaps
    const contentCounts = await this.contentRepository.aggregate({
      pipeline: [
        { $match: { propertyId, pipelineStage: { $exists: true } } },
        { $group: { _id: '$format', count: { $sum: 1 } } },
      ],
    });

    const formatDistribution = contentCounts
      .map((c: any) => `${c._id}: ${c.count}`)
      .join(', ');

    const systemPrompt = `You are a hospitality marketing strategist for Indian hotels and restaurants. You generate creative, actionable content ideas that drive engagement and bookings.

You understand:
- Indian hospitality market (Uttarakhand/Dehradun focus)
- Instagram, email, and WhatsApp marketing
- Seasonal trends (monsoon retreats, winter escapes, festival specials)
- Food photography and storytelling
- Local culture and tourism patterns
- Content format best practices (reels for reach, carousels for saves, stories for engagement)
${brandContext}

IMPORTANT: Respond ONLY with a valid JSON array. No markdown, no explanation.

Each idea should be:
{
  "title": "Short internal title (max 60 chars)",
  "brief": "2-3 sentence content brief describing what to create",
  "format": "reel|carousel|story|single_post|thread|poll|email",
  "platform": "instagram|email|whatsapp",
  "priority": "low|medium|high|urgent",
  "tags": ["tag1", "tag2"],
  "suggestedCaption": "Optional draft caption",
  "suggestedHashtags": ["hashtag1", "hashtag2"],
  "bestPostingTime": "e.g. 7:00 PM IST - peak engagement",
  "reasoning": "Why this content will perform well right now"
}`;

    const userPrompt = `Generate 5-8 content ideas for:

Property: ${property?.name || 'Hotel'}
Type: Hotel & Restaurant
Location: ${property ? `${property.city}, ${property.state}` : 'Dehradun, Uttarakhand'}

${context ? `Additional context: ${context}` : ''}
${platform ? `Focus platform: ${platform}` : ''}
${preferredFormat ? `Preferred format: ${preferredFormat}` : ''}

Recent content (avoid repeating):
${recentTopics || 'No recent content'}

Format distribution: ${formatDistribution || 'No data yet'}

Consider:
1. What's trending in hospitality right now
2. Seasonal relevance (current month)
3. Content gaps (formats not recently used)
4. Mix of promotional, educational, and engagement content
5. User-generated content opportunities
6. Behind-the-scenes / team stories`;

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const text =
      response.content[0].type === 'text' ? response.content[0].text : '';

    try {
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch {
      // fallback
    }

    return [];
  }
}
