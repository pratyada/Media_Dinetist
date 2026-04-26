import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import { Types } from 'mongoose';
import { PropertyRepository } from 'src/property/repositories/property.repository';
import { SocialAccountRepository } from 'src/social-account/repositories/social-account.repository';

export interface ProcessedIdea {
  title: string;
  brief: string;
  format: string;
  platform: string;
  priority: string;
  tags: string[];
}

@Injectable()
export class BrainDumpProcessorService {
  private client: Anthropic;

  constructor(
    private readonly configService: ConfigService,
    private readonly propertyRepository: PropertyRepository,
    private readonly socialAccountRepository: SocialAccountRepository,
  ) {
    const apiKey = this.configService.get('ANTHROPIC_API_KEY');
    if (apiKey) {
      this.client = new Anthropic({ apiKey });
    }
  }

  async processBrainDump({
    propertyId,
    text,
    socialAccountId,
  }: {
    propertyId: Types.ObjectId;
    text: string;
    socialAccountId?: string;
  }): Promise<ProcessedIdea[]> {
    if (!this.client) {
      throw new Error('AI not configured. Set ANTHROPIC_API_KEY.');
    }

    const property = await this.propertyRepository.findOne({
      filter: { _id: propertyId },
    });

    let brandContext = '';
    if (socialAccountId) {
      const account = await this.socialAccountRepository.findOne({
        filter: { _id: socialAccountId, propertyId },
      });
      if (account) {
        brandContext = `Brand: ${account.label || account.accountName}, Tone: ${account.tone || 'warm'}, Audience: ${account.targetAudience || 'general'}`;
      }
    }

    const systemPrompt = `You are a content strategist for Indian hospitality businesses. You take raw, unstructured "brain dump" text and parse it into structured, actionable content ideas.

Property: ${property?.name || 'Hotel'} (${property ? `${property.city}, ${property.state}` : 'Dehradun'})
${brandContext}

IMPORTANT: Respond ONLY with a valid JSON array. No markdown.

Each idea:
{
  "title": "Short title (max 60 chars)",
  "brief": "Structured 1-2 sentence brief",
  "format": "reel|carousel|story|single_post|thread|poll|email",
  "platform": "instagram|email|whatsapp",
  "priority": "low|medium|high|urgent",
  "tags": ["tag1", "tag2"]
}

Rules:
- If the brain dump contains multiple ideas, split them into separate items
- If it's a single idea, still return an array with one item
- Choose the best format for each idea (reels for trends/BTS, carousels for lists/tips, stories for quick updates)
- Set priority based on time-sensitivity and potential impact
- Add relevant tags for categorization`;

    const userPrompt = `Parse this brain dump into structured content ideas:\n\n"${text}"`;

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const responseText =
      response.content[0].type === 'text' ? response.content[0].text : '';

    try {
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch {
      // fallback
    }

    // Fallback: return the text as a single idea
    return [
      {
        title: text.slice(0, 60),
        brief: text,
        format: 'single_post',
        platform: 'instagram',
        priority: 'medium',
        tags: [],
      },
    ];
  }
}
