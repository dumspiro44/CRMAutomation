import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/password-input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { loginSchema, registerUserSchema } from "@shared/schema";
import { z } from "zod";
import Footer from "@/components/footer";
import HelpDialog from "@/components/help-dialog";
import logoImage from "@assets/582d39e3-202c-43b1-8c57-e1d14c326078_1763370494082.jfif";

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerUserSchema>;

interface LoginPageProps {
  onLogin: (username: string, password: string, email: string | undefined, isRegistering: boolean) => Promise<void>;
  isLoading: boolean;
}

export default function LoginPage({ onLogin, isLoading }: LoginPageProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [, setLocation] = useLocation();

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(isRegistering ? registerUserSchema : loginSchema),
    defaultValues: {
      username: "",
      password: "",
      email: "",
    },
  });

  // Reset form when switching between login and register
  useEffect(() => {
    form.reset({
      username: "",
      password: "",
      email: "",
    });
  }, [isRegistering]);

  async function onSubmit(data: RegisterFormData) {
    const email = isRegistering ? data.email : undefined;
    await onLogin(data.username, data.password, email, isRegistering);
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="absolute top-4 right-4">
        <HelpDialog />
      </div>
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-2">
              <div className="w-16 h-16 rounded-md overflow-hidden">
                <img 
                  src={logoImage} 
                  alt="Work Hours CRM Logo" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <CardTitle className="text-2xl font-semibold">
              {isRegistering ? "Create Account" : "Welcome Back"}
            </CardTitle>
            <CardDescription>
              {isRegistering 
                ? "Register a new account to start tracking hours" 
                : "Sign in to your work hours tracking account"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter your username" 
                          data-testid="input-username"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {isRegistering && (
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input 
                            type="email"
                            placeholder="Enter your email" 
                            data-testid="input-email"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <PasswordInput 
                          placeholder="Enter your password" 
                          data-testid="input-password"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {!isRegistering && (
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      className="px-0 text-sm h-auto"
                      onClick={() => setLocation("/forgot-password")}
                      data-testid="link-forgot-password"
                    >
                      Forgot password?
                    </Button>
                  </div>
                )}
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isLoading}
                  data-testid="button-submit"
                >
                  {isLoading ? "Please wait..." : (isRegistering ? "Register" : "Sign In")}
                </Button>
              </form>
            </Form>
            <div className="mt-6 text-center">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsRegistering(!isRegistering)}
                disabled={isLoading}
                data-testid="button-toggle-mode"
              >
                {isRegistering 
                  ? "Already have an account? Sign in" 
                  : "Don't have an account? Register"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
}
