import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import NotificationsCenter from "./components/Notifications/NotificationsCenter";
import { Button } from "@/components/ui/button";

const queryClient = new QueryClient();

const App = () => {
  const [user, setUser] = useState<any>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const checkUser = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setUser(session.user);
        }
      } catch (error) {
        console.error('Error checking user:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setUser(session.user);
        } else {
          setUser(null);
        }
        setIsLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading TaxWise AI...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    // Show login/signup page (simplified for demo)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md">
          <h1 className="text-3xl font-bold text-gradient-primary mb-4">Welcome to TaxWise AI</h1>
          <p className="text-muted-foreground mb-8">
            Your intelligent partner for optimizing taxes and managing finances in India.
          </p>
          <Button onClick={() => setUser({ id: 'demo-user', email: 'demo@taxwise.ai' })}>
            Enter as Demo User
          </Button>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <TooltipProvider>
        <div className="min-h-screen bg-background font-sans antialiased">
          <Routes>
            <Route path="/" element={
              <Index 
                onShowNotifications={() => setShowNotifications(true)}
              />
            } />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <NotificationsCenter 
            isOpen={showNotifications} 
            onClose={() => setShowNotifications(false)} 
          />
        </div>
        <Toaster />
        <Sonner />
      </TooltipProvider>
    </BrowserRouter>
  );
};

export default App;
