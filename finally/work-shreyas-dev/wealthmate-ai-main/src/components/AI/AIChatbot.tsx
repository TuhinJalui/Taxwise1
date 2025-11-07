import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  MessageCircle, 
  Send, 
  Bot, 
  User, 
  Mic, 
  MicOff, 
  X, 
  Minimize2,
  Maximize2,
  Lightbulb,
  Calculator,
  TrendingUp,
  CreditCard
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase, AIChat } from '@/lib/supabase';

interface AIChatbotProps {
  isOpen: boolean;
  onClose: () => void;
  context?: string;
}

interface ChatMessage {
  id: string;
  type: 'user' | 'ai';
  message: string;
  timestamp: Date;
  context?: string;
}

const AIChatbot = ({ isOpen, onClose, context }: AIChatbotProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const quickActions = [
    {
      id: 'direct-tax',
      label: 'Direct Tax',
      icon: Calculator,
      prompt: 'What is the difference between direct tax and indirect tax?'
    },
    {
      id: 'income-tax-slab',
      label: 'Income Tax Slab',
      icon: TrendingUp,
      prompt: 'What is income tax slab?'
    },
    {
      id: 'tax-examples',
      label: 'Tax Examples',
      icon: Lightbulb,
      prompt: 'Give two examples of direct taxes and indirect taxes in India.'
    },
    {
      id: 'tds-concept',
      label: 'TDS Concept',
      icon: CreditCard,
      prompt: 'Explain the concept of tax deducted at source (TDS).'
    }
  ];

  useEffect(() => {
    if (isOpen) {
      loadChatHistory();
    }
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadChatHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('ai_chats')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(50);

      if (error) throw error;

      const chatMessages: ChatMessage[] = data.map(chat => ({
        id: chat.id,
        type: 'user',
        message: chat.message,
        timestamp: new Date(chat.created_at),
        context: chat.context
      }));

      // Add AI responses
      const aiMessages: ChatMessage[] = data.map(chat => ({
        id: chat.id + '_ai',
        type: 'ai',
        message: chat.response,
        timestamp: new Date(chat.created_at),
        context: chat.context
      }));

      // Interleave user and AI messages
      const allMessages: ChatMessage[] = [];
      for (let i = 0; i < chatMessages.length; i++) {
        allMessages.push(chatMessages[i]);
        allMessages.push(aiMessages[i]);
      }

      setMessages(allMessages);
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const sendMessage = async (message: string) => {
    if (!message.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      message: message.trim(),
      timestamp: new Date(),
      context
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      // Simulate AI response (replace with actual AI API call)
      const aiResponse = await generateAIResponse(message, context);
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        message: aiResponse,
        timestamp: new Date(),
        context
      };

      setMessages(prev => [...prev, aiMessage]);

      // Save to database
      await supabase
        .from('ai_chats')
        .insert({
          message: message.trim(),
          response: aiResponse,
          context: context || 'general'
        });

    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateAIResponse = async (message: string, context?: string): Promise<string> => {
    // Simulate AI response based on context and message
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('direct tax') || lowerMessage.includes('indirect tax') || lowerMessage.includes('difference')) {
      return `**Direct Tax vs Indirect Tax:**

**Direct Tax:**
- Paid directly by individuals/organizations to the government
- Based on income, profits, or wealth
- Examples: Income Tax, Corporate Tax, Wealth Tax

**Indirect Tax:**
- Paid indirectly through goods and services
- Collected by intermediaries (businesses) and paid to government
- Examples: GST, Customs Duty, Excise Duty

The key difference is that direct taxes are paid directly to the government, while indirect taxes are paid through consumption.`;
    }
    
    if (lowerMessage.includes('income tax slab') || lowerMessage.includes('tax slab')) {
      return `**Income Tax Slabs for FY 2023-24 (Old Regime):**

**For Individuals (< 60 years):**
- Up to ₹2.5 lakhs: **0%** (No tax)
- ₹2.5-5 lakhs: **5%**
- ₹5-10 lakhs: **20%**
- Above ₹10 lakhs: **30%**

**New Regime (Optional):**
- Up to ₹3 lakhs: **0%** (No tax)
- ₹3-6 lakhs: **5%**
- ₹6-9 lakhs: **10%**
- ₹9-12 lakhs: **15%**
- ₹12-15 lakhs: **20%**
- Above ₹15 lakhs: **30%**

Would you like help choosing between old and new regime?`;
    }
    
    if (lowerMessage.includes('examples') && (lowerMessage.includes('direct') || lowerMessage.includes('indirect'))) {
      return `**Examples of Direct and Indirect Taxes in India:**

**Direct Taxes:**
1. **Income Tax** - Tax on individual income
2. **Corporate Tax** - Tax on company profits
3. **Capital Gains Tax** - Tax on investment gains
4. **Property Tax** - Tax on real estate ownership

**Indirect Taxes:**
1. **GST (Goods & Services Tax)** - Tax on consumption
2. **Customs Duty** - Tax on imported goods
3. **Excise Duty** - Tax on manufacturing
4. **Service Tax** - Tax on services (now part of GST)

Direct taxes are progressive (based on ability to pay), while indirect taxes are regressive (same rate for all).`;
    }
    
    if (lowerMessage.includes('tds') || lowerMessage.includes('tax deducted at source')) {
      return `**Tax Deducted at Source (TDS):**

**What is TDS?**
TDS is tax deducted from income/cpayments at the time of payment itself, before the money reaches the recipient.

**How TDS Works:**
1. Payer deducts tax from payment
2. Deposits tax with government
3. Issues TDS certificate to recipient
4. Recipient claims credit while filing returns

**Common TDS Rates:**
- Salary: As per income tax slab
- Interest (Bank): 10% (if > ₹40,000)
- Rent: 10% (if > ₹2.4 lakhs annually)
- Professional fees: 10%

TDS ensures regular tax collection and prevents tax evasion.`;
    }
    
    if (lowerMessage.includes('tax') || lowerMessage.includes('optimization')) {
      return `Based on your financial profile, here are some tax optimization strategies:

1. **Section 80C**: You can save up to ₹1.5 lakhs by investing in ELSS, PPF, or EPF
2. **Section 80D**: Health insurance premiums can save you up to ₹25,000-₹1 lakh
3. **HRA**: If you're paying rent, ensure you're claiming House Rent Allowance
4. **NPS**: Additional ₹50,000 deduction under Section 80CCD(1B)

Would you like me to help you calculate your potential tax savings?`;
    }
    
    return `I'm here to help you with your financial questions! I can assist with:

- Tax optimization strategies
- Credit score improvement
- Investment planning
- Budget management
- Financial goal setting
- Document analysis

What specific area would you like to discuss?`;
  };

  const handleQuickAction = (prompt: string) => {
    setInputMessage(prompt);
  };

  const toggleListening = () => {
    if (isListening) {
      // Stop listening
      setIsListening(false);
    } else {
      // Start listening (simulate voice input)
      setIsListening(true);
      toast({
        title: "Voice Input",
        description: "Voice input is not yet implemented. Please type your message.",
      });
      setTimeout(() => setIsListening(false), 2000);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed bottom-4 right-4 z-50 transition-all duration-300 ${
      isMinimized ? 'w-80 h-16' : 'w-96 h-[500px]'
    }`}>
      <Card className="w-full h-full flex flex-col shadow-2xl border-2">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-primary/5">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Bot className="h-4 w-4" />
            TaxWise AI Assistant
          </CardTitle>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMinimized(!isMinimized)}
              className="h-6 w-6 p-0"
            >
              {isMinimized ? <Maximize2 className="h-3 w-3" /> : <Minimize2 className="h-3 w-3" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-6 w-6 p-0"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </CardHeader>

        {!isMinimized && (
          <>
            <CardContent className="flex-1 overflow-hidden p-0">
              <div className="h-full flex flex-col">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.length === 0 ? (
                    <div className="text-center py-8">
                      <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="font-medium mb-2">Welcome to TaxWise AI!</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        I'm here to help you with your financial questions and optimization.
                      </p>
                      
                      <div className="space-y-2">
                        <p className="text-xs text-muted-foreground">Quick actions:</p>
                        <div className="grid grid-cols-2 gap-2">
                          {quickActions.map(action => {
                            const Icon = action.icon;
                            return (
                              <Button
                                key={action.id}
                                variant="outline"
                                size="sm"
                                onClick={() => handleQuickAction(action.prompt)}
                                className="h-auto p-2 text-left justify-start"
                              >
                                <Icon className="h-3 w-3 mr-2" />
                                <span className="text-xs">{action.label}</span>
                              </Button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    messages.map(message => (
                      <div
                        key={message.id}
                        className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`flex gap-3 max-w-[80%] ${message.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            message.type === 'user' 
                              ? 'bg-primary text-primary-foreground' 
                              : 'bg-muted text-muted-foreground'
                          }`}>
                            {message.type === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                          </div>
                          <div className={`rounded-lg p-3 ${
                            message.type === 'user'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted'
                          }`}>
                            <p className="text-sm">{message.message}</p>
                            <p className={`text-xs mt-1 ${
                              message.type === 'user' 
                                ? 'text-primary-foreground/70' 
                                : 'text-muted-foreground'
                            }`}>
                              {formatTime(message.timestamp)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                  
                  {isLoading && (
                    <div className="flex gap-3 justify-start">
                      <div className="w-8 h-8 rounded-full bg-muted text-muted-foreground flex items-center justify-center">
                        <Bot className="h-4 w-4" />
                      </div>
                      <div className="bg-muted rounded-lg p-3">
                        <div className="flex items-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                          <span className="text-sm">AI is thinking...</span>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="border-t p-4">
                  <div className="flex gap-2">
                    <Input
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      placeholder="Ask me anything about your finances..."
                      onKeyPress={(e) => e.key === 'Enter' && sendMessage(inputMessage)}
                      className="flex-1"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={toggleListening}
                      className={`h-10 w-10 p-0 ${isListening ? 'text-primary' : ''}`}
                    >
                      {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => sendMessage(inputMessage)}
                      disabled={!inputMessage.trim() || isLoading}
                      className="h-10 w-10 p-0"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </>
        )}
      </Card>
    </div>
  );
};

export default AIChatbot;
