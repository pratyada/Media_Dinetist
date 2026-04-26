import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import { Types } from 'mongoose';
import { PropertyRepository } from 'src/property/repositories/property.repository';
import { SocialAccountRepository } from 'src/social-account/repositories/social-account.repository';

export interface DraftResult {
  caption: string;
  hashtags: string[];
  format: string;
  mediaType: string;
  mediaSuggestions: string[];
  bestPostingTime: string;
  alternativeCaptions: string[];
  tags: string[];
}

@Injectable()
export class AutoDrafterService {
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

  async generateDraft({
    propertyId,
    title,
    brief,
    format,
    socialAccountId,
    additionalContext,
  }: {
    propertyId: Types.ObjectId;
    title: string;
    brief: string;
    format?: string;
    socialAccountId?: string;
    additionalContext?: string;
  }): Promise<DraftResult> {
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
        brandContext = `
--- BRAND IDENTITY ---
Account: ${account.label || account.accountName}
${account.description ? `About: ${account.description}` : ''}
${account.tone ? `Tone: ${account.tone}` : ''}
${account.theme ? `Visual theme: ${account.theme}` : ''}
${account.contentTemplate ? `Caption template: ${account.contentTemplate}` : ''}
${account.brandVoice ? `Brand voice: ${account.brandVoice}` : ''}
${account.targetAudience ? `Target audience: ${account.targetAudience}` : ''}
${account.defaultHashtags?.length ? `Always include: ${account.defaultHashtags.join(' ')}` : ''}
---`;
      }
    }

    const systemPrompt = `You are a hospitality content writer creating publish-ready Instagram content for Indian hotels and restaurants. You write captions that are engaging, authentic, and optimized for engagement.
${brandContext}

IMPORTANT: Respond ONLY with valid JSON. No markdown, no explanation.

{
  "caption": "Full publish-ready caption with emojis and line breaks (use \\n)",
  "hashtags": ["hashtag1", "hashtag2", ...up to 20],
  "format": "reel|carousel|story|single_post",
  "mediaType": "image|carousel|reel|story",
  "mediaSuggestions": ["Description of ideal photo/video 1", "Description 2"],
  "bestPostingTime": "e.g. 7:00 PM IST - reason",
  "alternativeCaptions": ["Alt caption 1", "Alt caption 2"],
  "tags": ["content-tag1", "content-tag2"]
}`;

    const userPrompt = `Create a full draft for this content idea:

Property: ${property?.name || 'Hotel'}
Location: ${property ? `${property.city}, ${property.state}` : 'Dehradun, Uttarakhand'}

Title: ${title}
Brief: ${brief}
${format ? `Requested format: ${format}` : ''}
${additionalContext ? `Additional notes: ${additionalContext}` : ''}

Write a compelling, publish-ready caption. Include:
- Hook in the first line (stops the scroll)
- Storytelling or value in the middle
- Call-to-action at the end
- Natural emoji usage
- 15-20 relevant hashtags (mix popular + niche)
- Suggest what photos/videos would work best
- 2 alternative caption versions`;

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1536,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const text =
      response.content[0].type === 'text' ? response.content[0].text : '';

    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch {
      // fallback
    }

    return {
      caption: text,
      hashtags: [],
      format: format || 'single_post',
      mediaType: 'image',
      mediaSuggestions: [],
      bestPostingTime: '7:00 PM IST',
      alternativeCaptions: [],
      tags: [],
    };
  }
}
