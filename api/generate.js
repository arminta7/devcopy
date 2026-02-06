import Anthropic from '@anthropic-ai/sdk';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { project, audience, pain } = req.body;

    if (!project || !audience || !pain) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        const anthropic = new Anthropic({
            apiKey: process.env.ANTHROPIC_API_KEY
        });

        const prompt = `You are a landing page copywriter specializing in developer tools. Generate 3 variations of landing page copy based on these inputs:

Project: ${project}
Target Audience: ${audience}
Pain Point: ${pain}

For each variation, create:
1. A compelling headline (8-12 words) that directly addresses the pain point
2. A subheadline (15-25 words) that explains the value proposition
3. A call-to-action button text (2-4 words)

Make the copy:
- Specific to the pain point, not generic
- Benefit-focused, not feature-focused
- Clear and concise
- Different in tone/approach for each variation

Return ONLY a valid JSON array with this structure:
[
    {
        "headline": "...",
        "subhead": "...",
        "cta": "..."
    }
]`;

        const message = await anthropic.messages.create({
            model: 'claude-3-5-haiku-20241022',
            max_tokens: 1024,
            messages: [{
                role: 'user',
                content: prompt
            }]
        });

        const responseText = message.content[0].text;

        // Extract JSON from response (in case there's extra text)
        const jsonMatch = responseText.match(/\[[\s\S]*\]/);
        if (!jsonMatch) {
            throw new Error('Invalid response format from AI');
        }

        const variations = JSON.parse(jsonMatch[0]);

        res.status(200).json({ variations });
    } catch (error) {
        console.error('Error generating copy:', error);
        res.status(500).json({ error: 'Failed to generate copy' });
    }
}
