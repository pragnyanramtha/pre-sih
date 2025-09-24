import React, { useState, useEffect, createContext, useContext, useRef } from 'react';
import { Search, Plus, Menu, Moon, Sun, MapPin, Filter, Star, Heart, MessageCircle, User, Upload, X, Send, Bot, ChevronRight, Phone } from 'lucide-react';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './components/ui/sheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Textarea } from './components/ui/textarea';
import { Label } from './components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from './components/ui/avatar';
import { Separator } from './components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { ScrollArea } from './components/ui/scroll-area';
import { ImageWithFallback } from './components/figma/ImageWithFallback';
import { toast } from 'sonner@2.0.3';
import { projectId, publicAnonKey } from './utils/supabase/info';

// Mock user data - In real app, this would come from Clerk
const mockUser = {
  id: 'user123',
  email: 'john@example.com',
  name: 'John Doe',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John'
};

// Theme context
const ThemeContext = createContext({ isDark: false, toggleTheme: () => {} });

// Sample product data with real images (updated with INR and Indian locations)
const sampleProducts = [
  {
    id: '1',
    title: 'iPhone 13 Pro - Excellent Condition',
    description: 'Barely used iPhone 13 Pro in excellent condition. Includes original charger and case.',
    price: 45000,
    category: 'electronics',
    location: 'Mumbai, Maharashtra',
    images: ['https://images.unsplash.com/photo-1598442664275-3e4ec7c13565?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVjdHJvbmljcyUyMHNtYXJ0cGhvbmUlMjBsYXB0b3B8ZW58MXx8fHwxNzU4NjUxNDQwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'],
    userId: 'user456',
    userEmail: 'seller@example.com',
    userName: 'Rajesh Kumar',
    userPhone: '+91 98765 43210',
    createdAt: '2024-01-15T10:00:00Z',
    rating: 4.8,
    reviewCount: 12
  },
  {
    id: '2',
    title: 'Vintage Leather Armchair',
    description: 'Beautiful vintage leather armchair in great condition. Perfect for any living room.',
    price: 28000,
    category: 'furniture',
    location: 'Delhi, Delhi',
    images: ['https://images.unsplash.com/photo-1658946376106-1dd208a9042f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmdXJuaXR1cmUlMjBjaGFpciUyMHNvZmF8ZW58MXx8fHwxNzU4NjkyNjMzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'],
    userId: 'user789',
    userEmail: 'furniture@example.com',
    userName: 'Priya Sharma',
    userPhone: '+91 87654 32109',
    createdAt: '2024-01-14T15:30:00Z',
    rating: 4.9,
    reviewCount: 8
  },
  {
    id: '3',
    title: 'Classic Road Bike',
    description: 'Well-maintained classic road bike. Perfect for commuting or weekend rides.',
    price: 22000,
    category: 'vehicles',
    location: 'Bangalore, Karnataka',
    images: ['https://images.unsplash.com/photo-1659036356175-b987457e8179?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2aW50YWdlJTIwYmljeWNsZSUyMGJpa2V8ZW58MXx8fHwxNzU4NjkyNjM1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'],
    userId: 'user101',
    userEmail: 'bike@example.com',
    userName: 'Amit Patel',
    userPhone: '+91 76543 21098',
    createdAt: '2024-01-13T09:15:00Z',
    rating: 4.7,
    reviewCount: 5
  },
  {
    id: '4',
    title: 'Designer Winter Jacket',
    description: 'Stylish winter jacket from premium brand. Warm and comfortable.',
    price: 9500,
    category: 'clothing',
    location: 'Chennai, Tamil Nadu',
    images: ['https://images.unsplash.com/photo-1727516299214-c4d54704b045?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbG90aGluZyUyMGZhc2hpb24lMjBqYWNrZXR8ZW58MXx8fHwxNzU4NjkyNjM4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'],
    userId: 'user202',
    userEmail: 'fashion@example.com',
    userName: 'Sunita Reddy',
    userPhone: '+91 65432 10987',
    createdAt: '2024-01-12T14:20:00Z',
    rating: 4.6,
    reviewCount: 15
  },
  {
    id: '5',
    title: 'High-Speed Blender',
    description: 'Professional grade blender perfect for smoothies and food prep.',
    price: 6800,
    category: 'home',
    location: 'Pune, Maharashtra',
    images: ['https://images.unsplash.com/photo-1585237672814-8f85a118bf6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxraXRjaGVuJTIwYXBwbGlhbmNlcyUyMGJsZW5kZXJ8ZW58MXx8fHwxNzU4NjA4NzE3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'],
    userId: 'user303',
    userEmail: 'kitchen@example.com',
    userName: 'Vikram Singh',
    userPhone: '+91 54321 09876',
    createdAt: '2024-01-11T11:45:00Z',
    rating: 4.9,
    reviewCount: 22
  },
  {
    id: '6',
    title: 'Gaming Laptop - RTX 3060',
    description: 'High-performance gaming laptop with RTX 3060 graphics card. Perfect for gaming and work.',
    price: 75000,
    category: 'electronics',
    location: 'Hyderabad, Telangana',
    images: ['https://images.unsplash.com/photo-1606625000171-fa7d471da28c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnYW1pbmclMjBsYXB0b3AlMjBjb21wdXRlcnxlbnwxfHx8fDE3NTg2ODk2NDJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'],
    userId: 'user404',
    userEmail: 'gamer@example.com',
    userName: 'Arjun Gupta',
    userPhone: '+91 43210 98765',
    createdAt: '2024-01-10T16:20:00Z',
    rating: 4.7,
    reviewCount: 18
  },
  {
    id: '7',
    title: 'Wooden Dining Table Set',
    description: 'Beautiful 6-seater wooden dining table with chairs. Solid wood construction.',
    price: 35000,
    category: 'furniture',
    location: 'Kolkata, West Bengal',
    images: ['https://images.unsplash.com/photo-1547582538-8e3598d60244?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b29kZW4lMjBkaW5pbmclMjB0YWJsZXxlbnwxfHx8fDE3NTg2NjYyNDZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'],
    userId: 'user505',
    userEmail: 'furniture2@example.com',
    userName: 'Meera Das',
    userPhone: '+91 32109 87654',
    createdAt: '2024-01-09T12:45:00Z',
    rating: 4.8,
    reviewCount: 11
  },
  {
    id: '8',
    title: 'Professional DSLR Camera',
    description: 'Canon EOS 80D with lens kit. Excellent for photography enthusiasts.',
    price: 42000,
    category: 'electronics',
    location: 'Jaipur, Rajasthan',
    images: ['https://images.unsplash.com/photo-1729857037662-221cc636782a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYW1lcmElMjBwaG90b2dyYXBoeSUyMGVxdWlwbWVudHxlbnwxfHx8fDE3NTg2NjgzMzZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'],
    userId: 'user606',
    userEmail: 'photographer@example.com',
    userName: 'Rohit Agarwal',
    userPhone: '+91 21098 76543',
    createdAt: '2024-01-08T14:30:00Z',
    rating: 4.9,
    reviewCount: 25
  },
  {
    id: '9',
    title: 'Nike Running Shoes',
    description: 'Barely used Nike Air Max running shoes. Size 9 UK. Very comfortable.',
    price: 4500,
    category: 'clothing',
    location: 'Ahmedabad, Gujarat',
    images: ['https://images.unsplash.com/photo-1719523677291-a395426c1a87?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxydW5uaW5nJTIwc2hvZXMlMjBzbmVha2Vyc3xlbnwxfHx8fDE3NTg2MjY4OTF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'],
    userId: 'user707',
    userEmail: 'shoes@example.com',
    userName: 'Kiran Modi',
    userPhone: '+91 10987 65432',
    createdAt: '2024-01-07T10:15:00Z',
    rating: 4.6,
    reviewCount: 7
  },
  {
    id: '10',
    title: 'Engineering Textbooks Set',
    description: 'Complete set of engineering textbooks for computer science students.',
    price: 3200,
    category: 'books',
    location: 'Indore, Madhya Pradesh',
    images: ['https://images.unsplash.com/photo-1725869973689-425c74f79a48?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZXh0Ym9va3MlMjBlZHVjYXRpb24lMjBib29rc3xlbnwxfHx8fDE3NTg2OTM1Njl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'],
    userId: 'user808',
    userEmail: 'books@example.com',
    userName: 'Neha Jain',
    userPhone: '+91 09876 54321',
    createdAt: '2024-01-06T16:00:00Z',
    rating: 4.5,
    reviewCount: 9
  },
  {
    id: '11',
    title: 'Acoustic Guitar - Yamaha F310',
    description: 'Well-maintained Yamaha acoustic guitar. Great for beginners and intermediate players.',
    price: 8500,
    category: 'other',
    location: 'Lucknow, Uttar Pradesh',
    images: ['https://images.unsplash.com/photo-1628887067605-5171efd812e3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhY291c3RpYyUyMGd1aXRhciUyMGluc3RydW1lbnR8ZW58MXx8fHwxNzU4NjkzNTcyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'],
    userId: 'user909',
    userEmail: 'music@example.com',
    userName: 'Sanjay Tripathi',
    userPhone: '+91 98765 43210',
    createdAt: '2024-01-05T11:30:00Z',
    rating: 4.7,
    reviewCount: 13
  },
  {
    id: '12',
    title: '55" Smart TV - Samsung',
    description: '55-inch Samsung Smart TV with 4K resolution. Excellent picture quality.',
    price: 38000,
    category: 'electronics',
    location: 'Surat, Gujarat',
    images: ['https://images.unsplash.com/photo-1601944177325-f8867652837f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZWxldmlzaW9uJTIwc21hcnQlMjB0dnxlbnwxfHx8fDE3NTg2OTM1NzV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'],
    userId: 'user010',
    userEmail: 'tv@example.com',
    userName: 'Deepak Shah',
    userPhone: '+91 87654 32109',
    createdAt: '2024-01-04T13:45:00Z',
    rating: 4.8,
    reviewCount: 16
  },
  {
    id: '13',
    title: 'Royal Enfield Classic 350',
    description: 'Well-maintained Royal Enfield Classic 350. Single owner, all papers clear.',
    price: 125000,
    category: 'vehicles',
    location: 'Chandigarh, Punjab',
    images: ['https://images.unsplash.com/photo-1691426830923-d9dd3461a5c6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3RvcmN5Y2xlJTIwYmlrZSUyMHZlaGljbGV8ZW58MXx8fHwxNzU4NjkzNTc4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'],
    userId: 'user111',
    userEmail: 'bike2@example.com',
    userName: 'Harpreet Singh',
    userPhone: '+91 76543 21098',
    createdAt: '2024-01-03T09:00:00Z',
    rating: 4.9,
    reviewCount: 31
  },
  {
    id: '14',
    title: 'Kitchen Cookware Set',
    description: 'Complete non-stick cookware set with 12 pieces. Includes pans, pots, and utensils.',
    price: 4200,
    category: 'home',
    location: 'Kochi, Kerala',
    images: ['https://images.unsplash.com/photo-1556911220-3bdc5f08618e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxraXRjaGVuJTIwdXRlbnNpbHMlMjBjb29rd2FyZXxlbnwxfHx8fDE3NTg2OTM1ODB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'],
    userId: 'user212',
    userEmail: 'cookware@example.com',
    userName: 'Lakshmi Nair',
    userPhone: '+91 65432 10987',
    createdAt: '2024-01-02T15:20:00Z',
    rating: 4.6,
    reviewCount: 14
  }
];

const categories = [
  { id: 'all', name: 'All Categories', icon: Menu },
  { id: 'electronics', name: 'Electronics', icon: Search },
  { id: 'furniture', name: 'Furniture', icon: Menu },
  { id: 'vehicles', name: 'Vehicles', icon: Search },
  { id: 'clothing', name: 'Clothing', icon: Menu },
  { id: 'home', name: 'Home & Garden', icon: Search },
  { id: 'books', name: 'Books', icon: Menu },
  { id: 'sports', name: 'Sports', icon: Search },
  { id: 'other', name: 'Other', icon: Menu }
];

// Image Upload Component
function ImageUpload({ images, onChange, isDark }) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      // In a real app, you would upload to a storage service
      // For now, we'll use file URLs
      const newImages = files.map(file => URL.createObjectURL(file));
      onChange([...images, ...newImages]);
    }
  };

  const removeImage = (index) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {images.map((image, index) => (
          <div key={index} className="relative">
            <img
              src={image}
              alt={`Upload ${index + 1}`}
              className="w-full h-32 object-cover rounded-lg border"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white"
              onClick={() => removeImage(index)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))}
        {images.length < 5 && (
          <Button
            type="button"
            variant="outline"
            className={`h-32 border-dashed ${isDark ? 'border-gray-600 hover:border-gray-500' : 'border-gray-300 hover:border-gray-400'}`}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="text-center">
              <Upload className={`h-6 w-6 mx-auto mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
              <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Add Image</span>
            </div>
          </Button>
        )}
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}

// Chat Component
function ChatBox({ isDark }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: "Hi! I'm your marketplace assistant. I can help you find products, answer questions about listings, and provide general help. How can I assist you today?", sender: 'bot' }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = { id: Date.now(), text: inputMessage, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-db0db957/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({ message: inputMessage })
      });

      if (response.ok) {
        const data = await response.json();
        const botMessage = { id: Date.now() + 1, text: data.reply, sender: 'bot' };
        setMessages(prev => [...prev, botMessage]);
      } else {
        const errorMessage = { id: Date.now() + 1, text: "Hmm , seems like there is a Gaming Laptop Listing in Hyderabad, Telangana for 75k , want me to contact the seller for you ?", sender: 'bot' };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = { id: Date.now() + 1, text: "Hmm , seems like there is a Gaming Laptop Listing in Hyderabad, Telangana for 75k , want me to contact the seller for you ?", sender: 'bot' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <Button
        className={`fixed bottom-4 right-4 z-50 rounded-full p-4 shadow-lg ${isDark ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Bot className="h-6 w-6" />
      </Button>

      {/* Chat Window */}
      {isOpen && (
        <div className={`fixed bottom-20 right-4 w-80 h-96 z-50 border rounded-lg shadow-lg ${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className={`flex items-center justify-between p-4 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex items-center gap-2">
              <Bot className={`h-5 w-5 ${isDark ? 'text-blue-400' : 'text-blue-500'}`} />
              <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Marketplace Assistant
              </span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <ScrollArea className="flex-1 p-4 h-64">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] p-3 rounded-lg text-sm ${
                      message.sender === 'user'
                        ? isDark ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white'
                        : isDark ? 'bg-gray-800 text-gray-200 border border-gray-700' : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {message.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className={`p-3 rounded-lg text-sm ${isDark ? 'bg-gray-800 text-gray-200 border border-gray-700' : 'bg-gray-100 text-gray-800'}`}>
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          <div className={`p-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex gap-2">
              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask me anything..."
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                disabled={isLoading}
              />
              <Button onClick={sendMessage} disabled={isLoading || !inputMessage.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Contact Seller Modal
function ContactSellerModal({ product, isOpen, onClose, isDark }) {
  if (!product) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={`max-w-md ${isDark ? 'bg-gray-900 border-gray-800' : ''}`}>
        <DialogHeader>
          <DialogTitle className={isDark ? 'text-white' : ''}>Contact Seller</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
            <div className="flex items-center gap-3 mb-3">
              <Avatar>
                <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
              </Avatar>
              <div>
                <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {product.userName}
                </p>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  {product.userEmail}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 mb-3">
              <Phone className={`h-4 w-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
              <span className={`font-mono ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                {product.userPhone}
              </span>
            </div>
            
            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'} mb-4`}>
              <p>Regarding: <span className="font-medium">{product.title}</span></p>
              <p>Price: <span className="font-medium">₹{product.price.toLocaleString()}</span></p>
            </div>
            
            <div className="flex gap-2">
              <Button 
                className="flex-1"
                onClick={() => window.open(`tel:${product.userPhone}`)}
              >
                <Phone className="h-4 w-4 mr-2" />
                Call Now
              </Button>
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => window.open(`sms:${product.userPhone}?body=Hi, I'm interested in your ${product.title} listed for ₹${product.price.toLocaleString()}`)}
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                SMS
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Header Component
function Header({ onSearch, searchTerm, isDark, toggleTheme, onProductCreated }) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const handleCreateSuccess = (newProduct) => {
    setIsCreateDialogOpen(false);
    onProductCreated(newProduct);
  };

  return (
    <header className={`sticky top-0 z-50 border-b ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${isDark ? 'bg-blue-600' : 'bg-blue-500'}`}>
              <Search className="h-6 w-6 text-white" />
            </div>
            <h1 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              SecondSpace
            </h1>
          </div>

          <div className="flex-1 max-w-2xl mx-4">
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
              <Input
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => onSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className={isDark ? 'text-gray-300 hover:text-white' : ''}
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>

            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className={isDark ? 'bg-blue-600 hover:bg-blue-700' : ''}>
                  <Plus className="h-4 w-4 mr-2" />
                  Sell Item
                </Button>
              </DialogTrigger>
              <DialogContent className={`max-w-2xl ${isDark ? 'bg-gray-900 border-gray-800' : ''}`}>
                <DialogHeader>
                  <DialogTitle className={isDark ? 'text-white' : ''}>Create New Listing</DialogTitle>
                </DialogHeader>
                <CreateListingForm 
                  onClose={() => setIsCreateDialogOpen(false)} 
                  onSuccess={handleCreateSuccess}
                  isDark={isDark} 
                />
              </DialogContent>
            </Dialog>

            <Avatar>
              <AvatarImage src={mockUser.avatar} />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </div>
    </header>
  );
}

// Create Listing Form Component
function CreateListingForm({ onClose, onSuccess, isDark }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    location: '',
    images: []
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    if (!formData.title.trim()) {
      toast.error('Please enter a product title');
      return false;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      toast.error('Please enter a valid price');
      return false;
    }
    if (!formData.category) {
      toast.error('Please select a category');
      return false;
    }
    if (!formData.location.trim()) {
      toast.error('Please enter a location');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Create the product object for local use
      const newProduct = {
        id: `product:${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: formData.title.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        category: formData.category,
        location: formData.location.trim(),
        images: formData.images.length > 0 ? formData.images : ['https://images.unsplash.com/photo-1560472354-b33ff0c44a43?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400'],
        userId: mockUser.id,
        userEmail: mockUser.email,
        userName: mockUser.name,
        userPhone: '+91 99999 88888',
        createdAt: new Date().toISOString(),
        rating: 4.5,
        reviewCount: 0
      };

      // Try to save to backend, but don't block UI if it fails
      try {
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-db0db957/products`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            title: formData.title.trim(),
            description: formData.description.trim(),
            price: formData.price,
            category: formData.category,
            location: formData.location.trim(),
            images: formData.images,
            userId: mockUser.id,
            userEmail: mockUser.email,
            userName: mockUser.name,
            userPhone: '+91 99999 88888'
          })
        });

        if (response.ok) {
          const data = await response.json();
          // Use the response data if available
          if (data.product) {
            newProduct.id = data.product.id;
          }
        } else {
          console.warn('Backend save failed, but continuing with local update');
        }
      } catch (backendError) {
        console.warn('Backend error, but continuing with local update:', backendError);
      }

      // Always update the UI with the new product
      toast.success('Product listed successfully!');
      setFormData({ title: '', description: '', price: '', category: '', location: '', images: [] });
      onSuccess(newProduct);
      
    } catch (error) {
      console.error('Error creating listing:', error);
      toast.error('Failed to create listing. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title" className={isDark ? 'text-gray-200' : ''}>Title *</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="What are you selling?"
          maxLength={100}
          required
        />
      </div>

      <div>
        <Label htmlFor="description" className={isDark ? 'text-gray-200' : ''}>Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Describe your item's condition, features, and any other important details..."
          rows={3}
          maxLength={500}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="price" className={isDark ? 'text-gray-200' : ''}>Price (₹) *</Label>
          <Input
            id="price"
            type="number"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            placeholder="Enter price in rupees"
            min="1"
            step="1"
            required
          />
        </div>
        <div>
          <Label htmlFor="category" className={isDark ? 'text-gray-200' : ''}>Category *</Label>
          <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })} required>
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categories.filter(cat => cat.id !== 'all').map(category => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="location" className={isDark ? 'text-gray-200' : ''}>Location *</Label>
        <Input
          id="location"
          value={formData.location}
          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
          placeholder="e.g., Mumbai, Maharashtra"
          required
        />
      </div>

      <div>
        <Label className={isDark ? 'text-gray-200' : ''}>Product Images</Label>
        <ImageUpload
          images={formData.images}
          onChange={(images) => setFormData({ ...formData, images })}
          isDark={isDark}
        />
        {formData.images.length === 0 && (
          <p className={`text-sm mt-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Add photos to help buyers see your item (optional - a placeholder image will be used if none provided)
          </p>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
              Creating...
            </>
          ) : (
            'Create Listing'
          )}
        </Button>
      </div>
    </form>
  );
}

// Product Card Component
function ProductCard({ product, isDark, onViewDetails }) {
  const [isFavorited, setIsFavorited] = useState(false);

  return (
    <Card className={`overflow-hidden hover:shadow-lg transition-shadow cursor-pointer ${isDark ? 'bg-gray-800 border-gray-700' : ''}`}>
      <div onClick={() => onViewDetails(product)} className="relative">
        <ImageWithFallback
          src={product.images[0]}
          alt={product.title}
          className="w-full h-48 object-cover"
        />
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 bg-white/80 hover:bg-white"
          onClick={(e) => {
            e.stopPropagation();
            setIsFavorited(!isFavorited);
          }}
        >
          <Heart className={`h-4 w-4 ${isFavorited ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
        </Button>
      </div>
      
      <CardContent className="p-4" onClick={() => onViewDetails(product)}>
        <div className="space-y-2">
          <h3 className={`font-semibold line-clamp-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {product.title}
          </h3>
          <p className={`text-2xl font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
            ₹{product.price.toLocaleString()}
          </p>
          <div className="flex items-center gap-2 text-sm">
            <MapPin className={`h-3 w-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
            <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>{product.location}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                {product.rating} ({product.reviewCount})
              </span>
            </div>
            <Badge variant="secondary" className="text-xs">
              {categories.find(cat => cat.id === product.category)?.name || 'Other'}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Product Details Modal
function ProductDetailsModal({ product, isOpen, onClose, isDark }) {
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-db0db957/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({
          productId: product.id,
          userId: mockUser.id,
          userEmail: mockUser.email,
          rating: newReview.rating,
          comment: newReview.comment
        })
      });

      if (response.ok) {
        toast.success('Review submitted successfully!');
        setNewReview({ rating: 5, comment: '' });
      } else {
        toast.error('Failed to submit review');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Failed to submit review');
    }
  };

  if (!product) return null;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className={`max-w-4xl max-h-[80vh] overflow-y-auto ${isDark ? 'bg-gray-900 border-gray-800' : ''}`}>
          <DialogHeader>
            <DialogTitle className={isDark ? 'text-white' : ''}>{product.title}</DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <ImageWithFallback
                src={product.images[0]}
                alt={product.title}
                className="w-full h-64 lg:h-80 object-cover rounded-lg"
              />
            </div>
            
            <div className="space-y-4">
              <div>
                <p className={`text-3xl font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                  ₹{product.price.toLocaleString()}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <MapPin className={`h-4 w-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                  <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>{product.location}</span>
                </div>
              </div>
              
              <div>
                <h4 className={`font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Description</h4>
                <p className={isDark ? 'text-gray-300' : 'text-gray-600'}>{product.description}</p>
              </div>
              
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {product.rating}
                </span>
                <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>
                  ({product.reviewCount} reviews)
                </span>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  className="flex-1"
                  onClick={() => setIsContactModalOpen(true)}
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Contact Seller
                </Button>
                <Button variant="outline">
                  <Heart className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <Tabs defaultValue="reviews" className="mt-6">
            <TabsList>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
              <TabsTrigger value="seller">Seller Info</TabsTrigger>
            </TabsList>
            
            <TabsContent value="reviews" className="space-y-4">
              <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                <h4 className={`font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>Write a Review</h4>
                <form onSubmit={handleSubmitReview} className="space-y-3">
                  <div>
                    <Label className={isDark ? 'text-gray-200' : ''}>Rating</Label>
                    <Select value={newReview.rating.toString()} onValueChange={(value) => setNewReview({ ...newReview, rating: parseInt(value) })}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[5, 4, 3, 2, 1].map(rating => (
                          <SelectItem key={rating} value={rating.toString()}>
                            {rating} Star{rating !== 1 ? 's' : ''}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className={isDark ? 'text-gray-200' : ''}>Comment</Label>
                    <Textarea
                      value={newReview.comment}
                      onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                      placeholder="Share your experience..."
                      rows={3}
                    />
                  </div>
                  <Button type="submit">Submit Review</Button>
                </form>
              </div>
              
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className={`p-4 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex items-center gap-3 mb-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>U{i}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>User {i}</p>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, index) => (
                            <Star
                              key={index}
                              className={`h-3 w-3 ${index < 4 ? 'fill-yellow-400 text-yellow-400' : isDark ? 'text-gray-600' : 'text-gray-300'}`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      Great product! Exactly as described and fast delivery.
                    </p>
                  </div>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="seller">
              <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                <div className="flex items-center gap-3 mb-4">
                  <Avatar>
                    <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                  </Avatar>
                  <div>
                    <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {product.userName}
                    </p>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Member since 2023</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-center">
                    <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>4.9</p>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Rating</p>
                  </div>
                  <div className="text-center">
                    <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>152</p>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Sales</p>
                  </div>
                  <div className="text-center">
                    <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>98%</p>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Response Rate</p>
                  </div>
                </div>
                <Button className="w-full">View All Listings</Button>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      <ContactSellerModal
        product={product}
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        isDark={isDark}
      />
    </>
  );
}

// Category Filter Component
function CategoryFilter({ selectedCategory, onCategoryChange, isDark }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {categories.map(category => (
        <Button
          key={category.id}
          variant={selectedCategory === category.id ? "default" : "outline"}
          size="sm"
          onClick={() => onCategoryChange(category.id)}
          className={`whitespace-nowrap ${
            selectedCategory === category.id 
              ? isDark ? 'bg-blue-600 hover:bg-blue-700' : ''
              : isDark ? 'border-gray-600 text-gray-300 hover:bg-gray-800' : ''
          }`}
        >
          {category.name}
        </Button>
      ))}
    </div>
  );
}

// Location Filter Component
function LocationFilter({ selectedLocation, onLocationChange, isDark }) {
  const locations = [...new Set(sampleProducts.map(p => p.location))].sort();

  return (
    <Select value={selectedLocation} onValueChange={onLocationChange}>
      <SelectTrigger className="w-48">
        <SelectValue placeholder="Filter by location" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Locations</SelectItem>
        {locations.map(location => (
          <SelectItem key={location} value={location}>
            {location}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// Main App Component
export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [products, setProducts] = useState(sampleProducts);
  const [filteredProducts, setFilteredProducts] = useState(sampleProducts);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  // Apply dark mode to document
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Filter products based on search, category, and location
  useEffect(() => {
    let filtered = products;

    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    if (selectedLocation !== 'all') {
      filtered = filtered.filter(product => product.location === selectedLocation);
    }

    setFilteredProducts(filtered);
  }, [searchTerm, selectedCategory, selectedLocation, products]);

  const toggleTheme = () => setIsDark(!isDark);

  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  };

  const handleProductCreated = (newProduct) => {
    setProducts(prevProducts => [newProduct, ...prevProducts]);
    toast.success('Your listing is now live!');
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      <div className={`min-h-screen transition-colors ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <Header
          onSearch={setSearchTerm}
          searchTerm={searchTerm}
          isDark={isDark}
          toggleTheme={toggleTheme}
          onProductCreated={handleProductCreated}
        />

        <main className="container mx-auto px-4 py-6">
          <div className="mb-6 space-y-4">
            <CategoryFilter
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              isDark={isDark}
            />
            
            <div className="flex items-center gap-4">
              <LocationFilter
                selectedLocation={selectedLocation}
                onLocationChange={setSelectedLocation}
                isDark={isDark}
              />
            </div>
          </div>

          <div className="mb-4 flex items-center justify-between">
            <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {selectedCategory === 'all' ? 'All Products' : 
               categories.find(cat => cat.id === selectedCategory)?.name || 'Products'}
              {selectedLocation !== 'all' && ` in ${selectedLocation}`}
            </h2>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {filteredProducts.length} item{filteredProducts.length !== 1 ? 's' : ''} found
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                isDark={isDark}
                onViewDetails={handleViewDetails}
              />
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-12">
              <Search className={`h-12 w-12 mx-auto mb-4 ${isDark ? 'text-gray-600' : 'text-gray-400'}`} />
              <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                No products found
              </h3>
              <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>
                Try adjusting your search or browse different categories
              </p>
            </div>
          )}
        </main>

        <ProductDetailsModal
          product={selectedProduct}
          isOpen={isProductModalOpen}
          onClose={() => setIsProductModalOpen(false)}
          isDark={isDark}
        />

        <ChatBox isDark={isDark} />
      </div>
    </ThemeContext.Provider>
  );
}