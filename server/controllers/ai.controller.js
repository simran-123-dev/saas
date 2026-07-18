// Make OpenAI optional - use mock responses if no API key
let OpenAI;
try {
  OpenAI = require('openai');
} catch (error) {
  console.warn('⚠️ OpenAI package not installed. AI features will be in mock mode.');
}

// Initialize OpenAI only if API key exists
let openai = null;
if (process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY) {
  try {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY
    });
    console.log('✅ OpenAI initialized');
  } catch (error) {
    console.warn('⚠️ OpenAI initialization failed. AI features will be in mock mode.');
  }
} else {
  console.warn('⚠️ No AI API key found. AI features will be in mock mode.');
}

// Mock response generator
const generateMockResponse = (type, data) => {
  const mockResponses = {
    insights: `
      📊 Business Insights Summary:
      
      1. Key Metrics:
      - Monthly Revenue: $${data.revenue || 0}
      - Total Users: ${data.users || 0}
      - Active Subscriptions: ${data.subscriptions || 0}
      - Churn Rate: ${data.churnRate || 0}%
      
      2. Areas of Concern:
      - User acquisition rate needs improvement
      - Churn rate is higher than industry average
      
      3. Growth Opportunities:
      - Implement referral program
      - Add more premium features
      - Improve onboarding process
      
      4. Recommendations:
      - Launch email marketing campaign
      - Offer annual subscription discount
      - Add customer success team
      - Implement feedback system
    `,
    revenue: `
      📈 Revenue Prediction for Next 3 Months:
      
      Month 1: $${Math.round((data.revenue || 10000) * 1.05)}
      Month 2: $${Math.round((data.revenue || 10000) * 1.12)}
      Month 3: $${Math.round((data.revenue || 10000) * 1.20)}
      
      Confidence Level: 75%
      
      Key Factors:
      - Seasonal growth expected
      - New feature launch in Month 2
      - Marketing campaign starting Month 1
    `,
    churn: `
      🔄 Churn Risk Analysis:
      
      Churn Probability: 25%
      
      Risk Factors:
      - Login frequency: Low
      - Feature usage: Below average
      - Support tickets: Multiple
      
      Recommended Actions:
      1. Send re-engagement email
      2. Offer feature tutorial
      3. Schedule check-in call
      4. Provide discount for renewal
    `,
    chat: `
      🤖 AI Assistant Response:
      
      Thank you for your question! I'm here to help you with the SaaS platform.
      
      Based on your query, here are some suggestions:
      1. Check our documentation for detailed guides
      2. Contact support for immediate assistance
      3. Join our community forum
      4. Schedule a demo with our team
      
      Is there anything specific you'd like to know more about?
    `,
    email: `
      📧 Email Template:
      
      Subject: Welcome to Our Platform! 🎉
      
      Dear [Recipient Name],
      
      Welcome to our SaaS platform! We're excited to have you on board.
      
      Here's what you can expect:
      - Access to all premium features
      - 24/7 customer support
      - Regular updates and improvements
      - Exclusive community access
      
      To get started:
      1. Complete your profile
      2. Explore the dashboard
      3. Try our featured tools
      4. Join our community
      
      If you have any questions, don't hesitate to reach out.
      
      Best regards,
      The Team
    `,
    report: `
      📊 Business Report Summary:
      
      Executive Summary:
      The company has shown steady growth over the past quarter with a 15% increase in revenue.
      
      Key Findings:
      1. Revenue: Up 15% from previous quarter
      2. Users: 25% growth in active users
      3. Engagement: 40% increase in daily active users
      4. Retention: 85% retention rate
      
      Recommendations:
      1. Increase marketing budget
      2. Launch new features
      3. Improve user onboarding
      4. Expand to new markets
      
      Conclusion:
      The company is in a strong position for continued growth with proper execution of recommended strategies.
    `
  };

  return mockResponses[type] || mockResponses.chat;
};

// Generate business insights
const generateInsights = async (req, res) => {
  try {
    const { revenue, users, subscriptions, churnRate } = req.body;

    // If OpenAI is not available, return mock response
    if (!openai) {
      return res.json({
        success: true,
        data: { 
          insights: generateMockResponse('insights', { revenue, users, subscriptions, churnRate }),
          isMock: true
        }
      });
    }

    const prompt = `
      Analyze this SaaS business data and provide insights:
      - Monthly Revenue: $${revenue}
      - Total Users: ${users}
      - Active Subscriptions: ${subscriptions}
      - Churn Rate: ${churnRate}%
      
      Provide:
      1. Key metrics summary (2-3 sentences)
      2. Areas of concern
      3. Growth opportunities
      4. Recommendations (3-4 specific actions)
    `;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are a SaaS business analyst providing actionable insights." },
        { role: "user", content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 500
    });

    res.json({
      success: true,
      data: { insights: completion.choices[0].message.content }
    });
  } catch (error) {
    console.error('Generate insights error:', error);
    // Return mock response on error
    res.json({
      success: true,
      data: { 
        insights: generateMockResponse('insights', req.body),
        isMock: true
      }
    });
  }
};

// Predict revenue
const predictRevenue = async (req, res) => {
  try {
    const { historicalData } = req.body;

    if (!openai) {
      return res.json({
        success: true,
        data: { 
          prediction: generateMockResponse('revenue', { revenue: historicalData?.slice(-1)[0] || 10000 }),
          isMock: true
        }
      });
    }

    const prompt = `
      Based on this historical revenue data: ${JSON.stringify(historicalData)}
      
      Predict the revenue for the next 3 months.
      Provide:
      1. Expected revenue for each month
      2. Confidence level
      3. Key factors affecting the prediction
    `;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are a financial analyst predicting SaaS revenue." },
        { role: "user", content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 400
    });

    res.json({
      success: true,
      data: { prediction: completion.choices[0].message.content }
    });
  } catch (error) {
    console.error('Predict revenue error:', error);
    res.json({
      success: true,
      data: { 
        prediction: generateMockResponse('revenue', { revenue: 10000 }),
        isMock: true
      }
    });
  }
};

// Churn prediction
const predictChurn = async (req, res) => {
  try {
    const { userData } = req.body;

    if (!openai) {
      return res.json({
        success: true,
        data: { 
          churnAnalysis: generateMockResponse('churn'),
          isMock: true
        }
      });
    }

    const prompt = `
      Analyze this user data for churn risk: ${JSON.stringify(userData)}
      
      Determine:
      1. Churn probability (0-100%)
      2. Risk factors
      3. Recommended retention actions
    `;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are a customer retention specialist." },
        { role: "user", content: prompt }
      ],
      temperature: 0.4,
      max_tokens: 400
    });

    res.json({
      success: true,
      data: { churnAnalysis: completion.choices[0].message.content }
    });
  } catch (error) {
    console.error('Predict churn error:', error);
    res.json({
      success: true,
      data: { 
        churnAnalysis: generateMockResponse('churn'),
        isMock: true
      }
    });
  }
};

// Chat assistant
const chatAssistant = async (req, res) => {
  try {
    const { message, context } = req.body;

    if (!openai) {
      return res.json({
        success: true,
        data: { 
          response: generateMockResponse('chat'),
          isMock: true
        }
      });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { 
          role: "system", 
          content: `You are a helpful SaaS assistant for ${context || 'our platform'}. 
                    Provide clear, concise, and helpful responses.` 
        },
        { role: "user", content: message }
      ],
      temperature: 0.7,
      max_tokens: 300
    });

    res.json({
      success: true,
      data: { response: completion.choices[0].message.content }
    });
  } catch (error) {
    console.error('Chat assistant error:', error);
    res.json({
      success: true,
      data: { 
        response: generateMockResponse('chat'),
        isMock: true
      }
    });
  }
};

// Generate email template
const generateEmail = async (req, res) => {
  try {
    const { type, recipient, details } = req.body;

    if (!openai) {
      return res.json({
        success: true,
        data: { 
          email: generateMockResponse('email'),
          isMock: true
        }
      });
    }

    const prompt = `
      Generate a professional email template:
      - Type: ${type} (welcome, subscription_update, payment_confirmation, etc.)
      - Recipient: ${recipient}
      - Details: ${JSON.stringify(details)}
      
      Include:
      1. Subject line
      2. Professional greeting
      3. Clear message body
      4. Call to action
      5. Professional closing
    `;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are a professional email template generator." },
        { role: "user", content: prompt }
      ],
      temperature: 0.6,
      max_tokens: 500
    });

    res.json({
      success: true,
      data: { email: completion.choices[0].message.content }
    });
  } catch (error) {
    console.error('Generate email error:', error);
    res.json({
      success: true,
      data: { 
        email: generateMockResponse('email'),
        isMock: true
      }
    });
  }
};

// Generate report
const generateReport = async (req, res) => {
  try {
    const { type, timeframe, metrics } = req.body;

    if (!openai) {
      return res.json({
        success: true,
        data: { 
          report: generateMockResponse('report'),
          isMock: true
        }
      });
    }

    const prompt = `
      Generate a business report:
      - Type: ${type} (performance, financial, marketing, etc.)
      - Timeframe: ${timeframe}
      - Metrics: ${JSON.stringify(metrics)}
      
      Provide:
      1. Executive summary
      2. Key findings
      3. Data analysis
      4. Recommendations
      5. Conclusion
    `;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are a business analyst generating comprehensive reports." },
        { role: "user", content: prompt }
      ],
      temperature: 0.5,
      max_tokens: 800
    });

    res.json({
      success: true,
      data: { report: completion.choices[0].message.content }
    });
  } catch (error) {
    console.error('Generate report error:', error);
    res.json({
      success: true,
      data: { 
        report: generateMockResponse('report'),
        isMock: true
      }
    });
  }
};

module.exports = {
  generateInsights,
  predictRevenue,
  predictChurn,
  chatAssistant,
  generateEmail,
  generateReport
};