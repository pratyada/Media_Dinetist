import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';

export interface CaptionResult {
  caption: string;
  hashtags: string[];
  bestPostingTime: string;
  alternativeCaptions: string[];
}

@Injectable()
export class ContentAiService {
  private client: Anthropic;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get('ANTHROPIC_API_KEY');
    if (apiKey) {
      this.client = new Anthropic({ apiKey });
    }
  }

  async generateCaption({
    propertyName,
    propertyType,
    location,
    topic,
    tone,
    postType,
    targetAudience,
    additionalContext,
    accountBrand,
  }: {
    propertyName: string;
    propertyType?: string;
    location?: string;
    topic: string;
    tone?: string;
    postType?: string;
    targetAudience?: string;
    additionalContext?: string;
    accountBrand?: {
      label?: string;
      description?: string;
      tone?: string;
      theme?: string;
      contentTemplate?: string;
      targetAudience?: string;
      defaultHashtags?: string[];
      brandVoice?: string;
    };
  }): Promise<CaptionResult> {
    // Per-account brand config overrides generic values
    const effectiveTone = accountBrand?.tone ?? tone ?? 'Warm and inviting';
    const effectiveAudience = accountBrand?.targetAudience ?? targetAudience;
    const brandContext = accountBrand
      ? `
--- BRAND IDENTITY FOR THIS ACCOUNT ---
${accountBrand.label ? `Account: ${accountBrand.label}` : ''}
${accountBrand.description ? `About: ${accountBrand.description}` : ''}
${accountBrand.theme ? `Visual theme: ${accountBrand.theme}` : ''}
${accountBrand.contentTemplate ? `Caption style: ${accountBrand.contentTemplate}` : ''}
${accountBrand.brandVoice ? `Brand voice: ${accountBrand.brandVoice}` : ''}
${accountBrand.defaultHashtags?.length ? `Always include these hashtags: ${accountBrand.defaultHashtags.join(' ')}` : ''}
---`
      : '';

    const systemPrompt = `You are a social media marketing expert for hotels, restaurants, and hospitality businesses in India. You create engaging Instagram content that drives engagement and bookings.

Your content style:
- Authentic and ${effectiveTone.toLowerCase()}
- Uses storytelling when appropriate
- Includes relevant emojis naturally
- Optimized for Instagram algorithm (encourages saves and shares)
- Incorporates local flavor and cultural context
- Balances promotional and value-driven content
${brandContext}

Always respond in valid JSON format with these fields:
{
  "caption": "The main caption text with emojis",
  "hashtags": ["hashtag1", "hashtag2", ...],
  "bestPostingTime": "Suggested time like '10:00 AM IST' with brief reason",
  "alternativeCaptions": ["Alternative 1", "Alternative 2"]
}`;

    const userPrompt = `Generate an Instagram caption for:

Property: ${propertyName}
${propertyType ? `Type: ${propertyType}` : ''}
${location ? `Location: ${location}` : ''}
Topic: ${topic}
Tone: ${effectiveTone}
${postType ? `Post type: ${postType}` : ''}
${effectiveAudience ? `Target audience: ${effectiveAudience}` : ''}
${additionalContext ? `Additional context: ${additionalContext}` : ''}

Generate a compelling caption with relevant hashtags (mix of popular and niche hospitality hashtags). Include 2 alternative caption options.`;

    if (!this.client) {
      throw new Error('AI captions not configured. Set ANTHROPIC_API_KEY in environment.');
    }

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const text =
      response.content[0].type === 'text' ? response.content[0].text : '';

    try {
      // Extract JSON from the response (handle markdown code blocks)
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch {
      // Fallback if JSON parsing fails
    }

    return {
      caption: text,
      hashtags: [],
      bestPostingTime: '10:00 AM IST',
      alternativeCaptions: [],
    };
  }
}
