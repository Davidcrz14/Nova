import OpenAI from 'openai';

export interface AICommand {
  id: string;
  query: string;
  command: string;
  explanation: string;
  confidence: number;
  timestamp: Date;
}

export class AIAssistantManager {
  private client: OpenAI;
  private isEnabled = true;

  constructor() {
    this.client = new OpenAI({
      baseURL: "https://integrate.api.nvidia.com/v1",
      apiKey: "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"
    });
  }

  /**
   * Genera un comando basado en la descripción del usuario
   */
  public async generateCommand(query: string, context?: {
    currentDir?: string;
    shell?: string;
    platform?: string;
  }): Promise<AICommand> {
    if (!this.isEnabled) {
      throw new Error('AI Assistant is disabled');
    }

    try {
      const systemPrompt = this.buildSystemPrompt(context);
      const userPrompt = this.buildUserPrompt(query, context);

      const completion = await this.client.chat.completions.create({
        model: "openai/gpt-oss-20b",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.3,
        top_p: 0.9,
        max_tokens: 1024,
        stream: false
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from AI service');
      }

      return this.parseAIResponse(query, response);
    } catch (error) {
      console.error('Error generating AI command:', error);
      throw new Error(`AI service error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Genera múltiples sugerencias de comandos
   */
  public async generateCommandSuggestions(query: string, count: number = 3, context?: {
    currentDir?: string;
    shell?: string;
    platform?: string;
  }): Promise<AICommand[]> {
    const suggestions: AICommand[] = [];

    for (let i = 0; i < count; i++) {
      try {
        const suggestion = await this.generateCommand(query, context);
        suggestion.id = `suggestion-${i + 1}-${Date.now()}`;
        suggestions.push(suggestion);
      } catch (error) {
        console.warn(`Failed to generate suggestion ${i + 1}:`, error);
      }
    }

    return suggestions;
  }

  /**
   * Construye el prompt del sistema
   */
  private buildSystemPrompt(context?: any): string {
    const shell = context?.shell || 'pwsh.exe';
    const platform = context?.platform || 'Windows';

    return `You are an expert command-line assistant for ${platform} using ${shell}.

Your task is to convert natural language descriptions into precise, executable commands.

IMPORTANT RULES:
1. Only generate commands that are safe and commonly used
2. Prefer PowerShell commands when using pwsh.exe
3. Include brief explanations of what the command does
4. Provide confidence level (0-100)
5. Format your response as JSON with these fields:
   - "command": the exact command to execute
   - "explanation": brief explanation in Spanish
   - "confidence": confidence level (0-100)

EXAMPLES:
- "listar archivos" → "Get-ChildItem" or "dir"
- "crear carpeta" → "New-Item -ItemType Directory -Name"
- "buscar archivos" → "Get-ChildItem -Recurse -Filter"
- "mostrar procesos" → "Get-Process"

Current context:
- Shell: ${shell}
- Platform: ${platform}
- Current directory: ${context?.currentDir || 'Unknown'}

Respond only with valid JSON.`;
  }

  /**
   * Construye el prompt del usuario
   */
  private buildUserPrompt(query: string, context?: any): string {
    return `Generate a command for: "${query}"

Context:
- Current directory: ${context?.currentDir || 'C:\\Users'}
- I want to: ${query}

Provide the response as JSON with command, explanation, and confidence fields.`;
  }

  /**
   * Parsea la respuesta de la IA
   */
  private parseAIResponse(query: string, response: string): AICommand {
    try {
      // Limpiar la respuesta si tiene texto adicional
      let jsonStr = response.trim();

      // Extraer JSON si está envuelto en markdown
      const jsonMatch = jsonStr.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1];
      }

      const parsed = JSON.parse(jsonStr);

      return {
        id: `ai-${Date.now()}`,
        query,
        command: parsed.command || '',
        explanation: parsed.explanation || 'Comando generado por IA',
        confidence: Math.min(100, Math.max(0, parsed.confidence || 75)),
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Error parsing AI response:', error);

      // Fallback: intentar extraer comando de la respuesta
      const lines = response.split('\n');
      const commandLine = lines.find(line =>
        line.includes('Get-') ||
        line.includes('New-') ||
        line.includes('Set-') ||
        line.includes('dir') ||
        line.includes('cd') ||
        line.includes('echo')
      );

      return {
        id: `ai-fallback-${Date.now()}`,
        query,
        command: commandLine?.trim() || 'echo "No se pudo generar comando"',
        explanation: 'Comando extraído de respuesta de IA',
        confidence: 50,
        timestamp: new Date()
      };
    }
  }

  /**
   * Valida si un comando es seguro para ejecutar
   */
  public isCommandSafe(command: string): boolean {
    const dangerousPatterns = [
      /rm\s+-rf\s+\//, // rm -rf /
      /del\s+\/[sq]/i, // del /s /q
      /format\s+[a-z]:/i, // format c:
      /shutdown/i,
      /restart/i,
      /reboot/i,
      /halt/i,
      />.*nul/i, // redirect to null (potentially dangerous)
      /\|\s*del\b/i, // pipe to del
    ];

    return !dangerousPatterns.some(pattern => pattern.test(command));
  }

  /**
   * Habilita o deshabilita el asistente de IA
   */
  public setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  /**
   * Verifica si el asistente está habilitado
   */
  public getEnabled(): boolean {
    return this.isEnabled;
  }
}
